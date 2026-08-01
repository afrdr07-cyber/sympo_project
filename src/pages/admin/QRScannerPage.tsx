import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import { useAuthContext } from '../../lib/AuthProvider';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { loadAllRegistrations, loadRegistrationByRegistrationId } from '../../lib/registration';
import { addOrUpdateAttendanceEntry } from '../../lib/attendance';
import type { RegistrationRecord, EventCard, AttendanceEntry } from '../../lib/types';

// Using dynamic import of qr-scanner so page still loads without camera support in environments where library isn't present
let QrScannerLib: unknown = null;

export default function QRScannerPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [events, setEvents] = useState<EventCard[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(undefined);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [scanText, setScanText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const { user } = useAuthContext();
  const params = useParams<{ eventId?: string }>();

  type QrScannerConstructor = new (video: HTMLVideoElement, cb: (result: string) => void) => { start: () => void | Promise<void>; stop: () => void };

  useEffect(() => {
    const load = async () => {
      const [evs, regs] = await Promise.all([loadAllEventsFromFirestore(), loadAllRegistrations()]);
      setEvents(evs);
      setRegistrations(regs);
      if (params.eventId) setSelectedEventId(params.eventId);
    };
    load();
  }, [params.eventId]);

  useEffect(() => {
    // dynamically import qr-scanner when component mounts
    import('qr-scanner')
      .then((mod) => {
        QrScannerLib = (mod as any).default ?? mod; // eslint-disable-line @typescript-eslint/no-explicit-any
      })
      .catch(() => {
        // library not available
      });
  }, []);

  useEffect(() => {
    // scanner has complex types from third-party lib
    let scanner: { start: () => void | Promise<void>; stop: () => void } | null = null;
    if (!videoRef.current) return;
    if (!QrScannerLib) return;

    const startCamera = async () => {
      try {
        const Lib = QrScannerLib as unknown as QrScannerConstructor; // runtime-only third-party lib
        scanner = new Lib(videoRef.current as HTMLVideoElement, (result: string) => {
          handleDecoded(result);
        });
        await Promise.resolve(scanner.start());
        setScanning(true);
      } catch {
        setError('Unable to access camera.');
      }
    };

    startCamera();

    return () => {
      if (scanner) scanner.stop();
      setScanning(false);
    };
    // handleDecoded intentionally omitted from deps to avoid re-attaching scanner
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [QrScannerLib]);

  const handleDecoded = async (text: string) => {
    setMessage('');
    setError('');
    // try parse as JSON token
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = null;
    }

    const registrationId = (parsed && typeof parsed['registrationId'] === 'string') ? parsed['registrationId'] : String(text ?? '').trim();
    if (!registrationId) {
      setError('Invalid QR payload');
      return;
    }

    // ensure registration exists
    const reg = await loadRegistrationByRegistrationId(registrationId);
    if (!reg) {
      setError('Registration not found');
      return;
    }

    // check event match
    if (selectedEventId && !reg.selectedEventIds.includes(selectedEventId)) {
      setError('Participant not registered for selected event');
      return;
    }

    const eventId = selectedEventId ?? reg.selectedEventIds[0];
    const date = new Date().toISOString().slice(0, 10);

    const entry: AttendanceEntry = {
      registrationId: reg.registrationId,
      userId: reg.userId,
      participantName: reg.participantName,
      status: 'present',
      timestamp: new Date(),
      verificationMethod: (parsed && typeof parsed['token'] === 'string') ? 'token' : 'qr',
      deviceInfo: navigator.userAgent,
      coordinatorId: user?.uid ?? 'system',
      updatedAt: new Date(),
      eventId: eventId,
      eventDate: date,
    } as unknown as AttendanceEntry;

    try {
      const res = await addOrUpdateAttendanceEntry(eventId, date, entry);
      if (res.status === 'no-change') {
        setMessage('Already checked in.');
      } else {
        setMessage('Attendance recorded.');
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
      setError('Unable to record attendance');
    }
  };

  const handleManual = async () => {
    setMessage('');
    setError('');
    if (!scanText) {
      setError('Enter registration ID or QR payload');
      return;
    }

    await handleDecoded(scanText);
    setScanText('');
  };

  return (
    <section className="py-10">
      <SectionTitle title="QR Scanner" subtitle="Scan participant QR passes to check them in for events." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Select event</span>
            <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} className="w-full rounded-2xl border px-4 py-3">
              <option value="">Auto detect event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </label>

          <div className="mt-4 space-y-3">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Camera scanner</p>
            <div className="rounded-xl border p-3">
              <video ref={videoRef} className="w-full h-60 rounded-md bg-black" autoPlay muted playsInline />
              <div className="mt-2 flex items-center justify-between">
                {!QrScannerLib ? <p className="text-sm text-slate-500">Camera scanning not available. Install QR scanner support.</p> : <p className="text-sm text-slate-500">{scanning ? 'Scanning...' : 'Camera ready'}</p>}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Manual entry</p>
            <Input label="Registration ID or QR payload" value={scanText} onChange={(e) => setScanText(e.target.value)} />
            <div className="flex gap-2">
              <Button onClick={handleManual}>Check-in</Button>
              <Button variant="secondary" onClick={() => setScanText('')}>Clear</Button>
            </div>
          </div>

          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </Card>

        <Card className="lg:col-span-2 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Search participant</p>
          <div className="mt-4">
            <input className="w-full rounded-2xl border px-4 py-3" placeholder="Search by name or registration ID" onChange={(e) => setScanText(e.target.value)} value={scanText} />
            <div className="mt-3">
              {registrations.filter((r) => !scanText || r.participantName.toLowerCase().includes(scanText.toLowerCase()) || r.registrationId.includes(scanText)).slice(0, 20).map((r) => (
                <div key={r.registrationId} className="flex items-center justify-between border-b py-2">
                  <div>
                    <div className="font-semibold">{r.participantName}</div>
                    <div className="text-sm text-slate-500">{r.registrationId} — {r.college}</div>
                  </div>
                  <div>
                    <Button onClick={() => handleDecoded(r.registrationId)}>Check-in</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
