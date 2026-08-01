import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Badge from '../../components/ui/badge';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { loadTemplates, generateAndSaveCertificate, type CertificateRecord, type CertificateTemplate } from '../../lib/certificates';
import { loadWinnerByEvent, loadWinnerCandidatesForEvent, saveWinnerRecord, publishWinnerRecord, unpublishWinnerRecord, buildWinnerPlacements, type WinnerCandidate } from '../../lib/winners';
import type { EventCard, WinnerRecord, WinnerPlacement, WinnerPosition } from '../../lib/types';

const positionLabels: Record<WinnerPosition, string> = {
  first: '1st Place',
  second: '2nd Place',
  third: '3rd Place',
};

const emptySelection: Record<WinnerPosition, string> = {
  first: '',
  second: '',
  third: '',
};

export default function WinnerManagerPage() {
  const navigate = useNavigate();
  const params = useParams<{ eventId?: string }>();
  const [events, setEvents] = useState<EventCard[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(params.eventId ?? '');
  const [selectedEvent, setSelectedEvent] = useState<EventCard | null>(null);
  const [winnerRecord, setWinnerRecord] = useState<WinnerRecord | null>(null);
  const [winnerSelection, setWinnerSelection] = useState<Record<WinnerPosition, string>>(emptySelection);
  const [candidates, setCandidates] = useState<WinnerCandidate[]>([]);
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [templateSelection, setTemplateSelection] = useState<Record<WinnerPosition, string>>(emptySelection);
  const [errors, setErrors] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoRanked, setAutoRanked] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [eventRecords, templateRecords] = await Promise.all([loadAllEventsFromFirestore(), loadTemplates()]);
        setEvents(eventRecords);
        setTemplates(templateRecords);
      } catch {
        setErrors('Unable to load winner management data.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!selectedEventId) {
      setSelectedEvent(null);
      setWinnerRecord(null);
      setWinnerSelection(emptySelection);
      setCandidates([]);
      setTemplateSelection(emptySelection);
      return;
    }

    const loadEventDetails = async () => {
      setLoading(true);
      setErrors('');
      try {
        const event = events.find((item) => item.id === selectedEventId) ?? null;
        setSelectedEvent(event);
        const [winner, candidateList] = await Promise.all([loadWinnerByEvent(selectedEventId), loadWinnerCandidatesForEvent(selectedEventId)]);
        setWinnerRecord(winner);
        setCandidates(candidateList);
        setWinnerSelection({
          first: winner?.first?.userId ?? '',
          second: winner?.second?.userId ?? '',
          third: winner?.third?.userId ?? '',
        });
        setTemplateSelection({
          first: winner?.first?.certificateTemplateId ?? '',
          second: winner?.second?.certificateTemplateId ?? '',
          third: winner?.third?.certificateTemplateId ?? '',
        });
      } catch {
        setErrors('Unable to load event winners.');
      } finally {
        setLoading(false);
        setAutoRanked(false);
      }
    };

    loadEventDetails();
  }, [selectedEventId, events]);

  useEffect(() => {
    if (params.eventId && params.eventId !== selectedEventId) {
      setSelectedEventId(params.eventId);
    }
  }, [params.eventId, selectedEventId]);

  const candidateOptions = useMemo(
    () => candidates.map((candidate) => ({
      userId: candidate.userId,
      label: `${candidate.participantName}${candidate.score !== undefined ? ` (${candidate.score} pts)` : ''}`,
    })),
    [candidates],
  );

  const handleEventChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEventId(event.target.value);
    navigate(`/admin/winners/${event.target.value}`);
  };

  const createPlacement = (userId: string, position: WinnerPosition): WinnerPlacement | undefined => {
    const candidate = candidates.find((item) => item.userId === userId);
    if (!candidate) return undefined;
    return {
      userId: candidate.userId,
      registrationId: candidate.registrationId,
      participantName: candidate.participantName,
      position,
      score: candidate.score,
    };
  };

  const selectedPlacement = (position: WinnerPosition): WinnerPlacement | undefined => {
    return createPlacement(winnerSelection[position], position);
  };

  const handleSaveWinners = async () => {
    if (!selectedEventId) {
      setErrors('Select an event first.');
      return;
    }

    const firstId = winnerSelection.first;
    const secondId = winnerSelection.second;
    const thirdId = winnerSelection.third;
    const chosenIds = [firstId, secondId, thirdId].filter(Boolean);
    if (new Set(chosenIds).size !== chosenIds.length) {
      setErrors('A participant cannot occupy multiple winner positions.');
      return;
    }

    const record: WinnerRecord = {
      eventId: selectedEventId,
      published: winnerRecord?.published ?? false,
      first: selectedPlacement('first'),
      second: selectedPlacement('second'),
      third: selectedPlacement('third'),
    };

    if (!record.first && !record.second && !record.third) {
      setErrors('Pick at least one winner position.');
      return;
    }

    setSaving(true);
    setErrors('');
    try {
      await saveWinnerRecord(record);
      setWinnerRecord(record);
      setMessage('Winner selection saved. Publish when ready.');
    } catch {
      setErrors('Unable to save winner selection.');
    } finally {
      setSaving(false);
    }
  };

  const handleAutoRank = async () => {
    if (!selectedEventId) return;
    setErrors('');
    setSaving(true);
    try {
      const candidateData = await loadWinnerCandidatesForEvent(selectedEventId);
      const placements = buildWinnerPlacements(candidateData);
      const record: WinnerRecord = {
        eventId: selectedEventId,
        published: winnerRecord?.published ?? false,
        first: placements.first,
        second: placements.second,
        third: placements.third,
      };
      await saveWinnerRecord(record);
      setWinnerRecord(record);
      setWinnerSelection({
        first: placements.first?.userId ?? '',
        second: placements.second?.userId ?? '',
        third: placements.third?.userId ?? '',
      });
      setMessage('Auto-ranked winners saved. Review and publish when ready.');
      setAutoRanked(true);
    } catch {
      setErrors('Auto ranking failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!selectedEventId) return;
    setSaving(true);
    setErrors('');
    try {
      await publishWinnerRecord(selectedEventId);
      setWinnerRecord((current) => (current ? { ...current, published: true } : current));
      setMessage('Winner results published to participants.');
    } catch {
      setErrors('Unable to publish winner results.');
    } finally {
      setSaving(false);
    }
  };

  const handleUnpublish = async () => {
    if (!selectedEventId) return;
    setSaving(true);
    setErrors('');
    try {
      await unpublishWinnerRecord(selectedEventId);
      setWinnerRecord((current) => (current ? { ...current, published: false } : current));
      setMessage('Winner results unpublished.');
    } catch {
      setErrors('Unable to unpublish winner results.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateCertificates = async () => {
    if (!winnerRecord) {
      setErrors('Save winners before generating certificates.');
      return;
    }
    if (!selectedEvent) {
      setErrors('Event not available.');
      return;
    }

    const positionEntries: Array<{ placement?: WinnerPlacement; templateId: string; label: string }> = [
      { placement: winnerRecord.first, templateId: templateSelection.first, label: positionLabels.first },
      { placement: winnerRecord.second, templateId: templateSelection.second, label: positionLabels.second },
      { placement: winnerRecord.third, templateId: templateSelection.third, label: positionLabels.third },
    ];

    const updated: WinnerRecord = { ...winnerRecord };
    let generated = 0;

    setSaving(true);
    setErrors('');
    try {
      for (const entry of positionEntries) {
        if (!entry.placement || !entry.templateId) continue;
        const certificate = await generateAndSaveCertificate(entry.templateId, {
          certificateId: '',
          templateId: entry.templateId,
          userId: entry.placement.userId,
          participantName: entry.placement.participantName,
          eventName: selectedEvent.title,
          position: entry.label,
          registrationId: entry.placement.registrationId,
          status: 'issued',
        } as CertificateRecord);

        if (entry.placement.position === 'first') {
          updated.first = { ...entry.placement, certificateId: certificate.certificateId, certificateTemplateId: entry.templateId };
        }
        if (entry.placement.position === 'second') {
          updated.second = { ...entry.placement, certificateId: certificate.certificateId, certificateTemplateId: entry.templateId };
        }
        if (entry.placement.position === 'third') {
          updated.third = { ...entry.placement, certificateId: certificate.certificateId, certificateTemplateId: entry.templateId };
        }
        generated += 1;
      }

      if (generated === 0) {
        setErrors('Select templates and ensure winners are saved before generating certificates.');
        return;
      }

      await saveWinnerRecord(updated);
      setWinnerRecord(updated);
      setMessage(`Generated ${generated} winner certificate${generated === 1 ? '' : 's'}.`);
    } catch (err) {
      console.error(err);
      setErrors('Unable to generate winner certificates.');
    } finally {
      setSaving(false);
    }
  };

  const exportEntries = (): Array<{ Position: string; Participant: string; Score: string; Registration: string; Certificate: string }> => {
    const rows: Array<{ Position: string; Participant: string; Score: string; Registration: string; Certificate: string }> = [];
    if (!winnerRecord) return rows;
    (['first', 'second', 'third'] as WinnerPosition[]).forEach((position) => {
      const placement = winnerRecord[position];
      if (!placement) return;
      rows.push({
        Position: positionLabels[position],
        Participant: placement.participantName,
        Score: placement.score !== undefined ? String(placement.score) : 'N/A',
        Registration: placement.registrationId ?? 'N/A',
        Certificate: placement.certificateId ?? 'Not generated',
      });
    });
    return rows;
  };

  const handleExportCsv = () => {
    const rows = exportEntries();
    if (!rows.length) {
      setErrors('No winner data to export.');
      return;
    }

    const csv = [Object.keys(rows[0]).join(','), ...rows.map((row) => Object.values(row).map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${selectedEvent?.title.replace(/\s+/g, '_') || selectedEventId}_winners.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    const rows = exportEntries();
    if (!rows.length) {
      setErrors('No winner data to export.');
      return;
    }

    const pdfRows = [['Position', 'Participant', 'Score', 'Registration', 'Certificate'], ...rows.map((row) => [row.Position, row.Participant, row.Score, row.Registration, row.Certificate])];
    const { createReportPdf } = await import('../../lib/reports');
    const pdf = await createReportPdf(`${selectedEvent?.title || 'Event'} winners`, pdfRows);
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${selectedEvent?.title.replace(/\s+/g, '_') || selectedEventId}_winners.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = async () => {
    const rows = exportEntries();
    if (!rows.length) {
      setErrors('No winner data to export.');
      return;
    }

    const XLSX = await import('xlsx');
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Winners');
    const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${selectedEvent?.title.replace(/\s+/g, '_') || selectedEventId}_winners.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const availableCandidates = candidates;

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading winner manager…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle title="Winner management" subtitle="Select winners, publish results, and generate premium certificates for every event." />
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/events">
            <Button variant="secondary">Back to events</Button>
          </Link>
          <Link to="/admin/certificates">
            <Button variant="secondary">Certificate templates</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <Card className="space-y-6 p-6">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Event selection</p>
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Select event</span>
              <select
                value={selectedEventId}
                onChange={handleEventChange}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">Select winner event</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>{event.title}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Publication status</p>
            <p className="text-sm text-slate-700 dark:text-slate-200">{winnerRecord?.published ? 'Published for participants' : 'Draft mode — not visible yet.'}</p>
            <div className="flex flex-wrap gap-2 pt-3">
              <Button onClick={handlePublish} disabled={!selectedEventId || saving || Boolean(errors)}>{winnerRecord?.published ? 'Republish' : 'Publish results'}</Button>
              <Button variant="secondary" onClick={handleUnpublish} disabled={!selectedEventId || saving || !winnerRecord?.published}>Unpublish</Button>
            </div>
          </div>

          <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Certificates</p>
            <div className="grid gap-3">
              {(['first', 'second', 'third'] as WinnerPosition[]).map((position) => (
                <label key={position} className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>{positionLabels[position]} template</span>
                  <select
                    value={templateSelection[position]}
                    onChange={(event) => setTemplateSelection((current) => ({ ...current, [position]: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Select template</option>
                    {templates.map((template) => (
                      <option key={template.templateId} value={template.templateId}>{template.title}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <Button onClick={handleGenerateCertificates} disabled={saving || !winnerRecord}>Generate winner certificates</Button>
          </div>

          <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Export</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleExportCsv} disabled={!winnerRecord}>CSV</Button>
              <Button variant="secondary" onClick={handleExportPdf} disabled={!winnerRecord}>PDF</Button>
              <Button variant="ghost" onClick={handleExportExcel} disabled={!winnerRecord}>Excel</Button>
            </div>
          </div>

          {errors ? <p className="text-sm text-rose-600">{errors}</p> : null}
          {message ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p> : null}
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Winner selection</p>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Assign positions</h2>
              </div>
              <Button variant="secondary" onClick={handleAutoRank} disabled={!selectedEventId || saving || availableCandidates.every((candidate) => candidate.score === undefined)}>
                Auto rank
              </Button>
            </div>

            <div className="grid gap-4">
              {(['first', 'second', 'third'] as WinnerPosition[]).map((position) => (
                <label key={position} className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>{positionLabels[position]}</span>
                  <select
                    value={winnerSelection[position]}
                    onChange={(event) => setWinnerSelection((current) => ({ ...current, [position]: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="">Select participant</option>
                    {candidateOptions.map((candidate) => (
                      <option key={candidate.userId} value={candidate.userId}>{candidate.label}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <Button onClick={handleSaveWinners} disabled={saving}>Save winners</Button>
              <Button variant="secondary" onClick={() => setWinnerSelection(emptySelection)}>Clear selection</Button>
            </div>
            {autoRanked ? <p className="text-sm text-slate-600 dark:text-slate-400">Auto ranking completed. Review the selected winners before publishing.</p> : null}
          </Card>

          <Card className="p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Candidate leaderboard</p>
            {availableCandidates.length === 0 ? (
              <p className="text-sm text-slate-500">No participants registered for this event yet.</p>
            ) : (
              <div className="space-y-3 pt-4">
                {availableCandidates.map((candidate, index) => (
                  <div key={candidate.userId} className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{index + 1}. {candidate.participantName}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{candidate.registrationId ?? candidate.userId}</p>
                      </div>
                      <div className="space-x-2 text-right text-sm">
                        <span className="font-semibold text-slate-900 dark:text-white">{candidate.score !== undefined ? `${candidate.score} pts` : 'No score'}</span>
                        <Badge>{candidate.source}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
