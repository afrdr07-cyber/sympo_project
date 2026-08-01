import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import Badge from '../../components/ui/badge';
import { loadAllEventsFromFirestore, saveEvent, deleteEvent, duplicateEvent, uploadEventImage } from '../../lib/events';
import type { EventCard } from '../../lib/types';

const eventFormSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(3, 'Enter an event title'),
  category: z.enum(['technical', 'non-technical', 'quiz', 'competition', 'aptitude', 'written']),
  startsAt: z.string().min(3, 'Add event start time'),
  location: z.string().min(2, 'Add a venue or location'),
  capacity: z.number().min(1, 'Capacity must be at least 1'),
  fee: z.number().min(0, 'Fee must be zero or higher'),
  status: z.enum(['open', 'closed', 'sold-out']),
  description: z.string().optional(),
  venue: z.string().optional(),
  prize: z.string().optional(),
  teamSize: z.object({ min: z.number().min(1), max: z.number().min(1) }).optional(),
  registrationOpen: z.preprocess((value) => String(value) === 'true', z.boolean()).optional(),
  waitingListEnabled: z.preprocess((value) => String(value) === 'true', z.boolean()).optional(),
  archived: z.preprocess((value) => String(value) === 'true', z.boolean()).optional(),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventCard[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventCard | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      id: '',
      title: '',
      category: 'technical',
      startsAt: '',
      location: '',
      capacity: 0,
      fee: 0,
      status: 'open',
      description: '',
      venue: '',
      prize: '',
      teamSize: { min: 1, max: 1 },
      registrationOpen: true,
      waitingListEnabled: false,
      archived: false,
    },
  });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const records = await loadAllEventsFromFirestore();
      setEvents(records);
    } catch {
      setError('Unable to load event catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const openNewEventForm = () => {
    setSelectedEvent(null);
    reset({
      id: `event-${Date.now()}`,
      title: '',
      category: 'technical',
      startsAt: '',
      location: '',
      capacity: 1,
      fee: 0,
      status: 'open',
      description: '',
      venue: '',
      prize: '',
      teamSize: { min: 1, max: 1 },
      registrationOpen: true,
      waitingListEnabled: false,
      archived: false,
    });
    setIsEditing(true);
  };

  const openEditEvent = (event: EventCard) => {
    setSelectedEvent(event);
    reset({
      id: event.id,
      title: event.title,
      category: event.category,
      startsAt: event.startsAt,
      location: event.location,
      capacity: event.capacity,
      fee: event.fee,
      status: event.status,
      description: event.description ?? '',
      venue: event.venue ?? '',
      prize: event.prize ?? '',
      teamSize: event.teamSize ?? { min: 1, max: 1 },
      registrationOpen: event.registrationOpen ?? true,
      waitingListEnabled: event.waitingListEnabled ?? false,
      archived: event.archived ?? false,
    });
    setIsEditing(true);
  };

  const handleDeleteEvent = async (event: EventCard) => {
    const confirmed = window.confirm(`Delete event ${event.title}?`);
    if (!confirmed) return;
    try {
      await deleteEvent(event.id);
      await loadEvents();
      setMessage('Event deleted successfully.');
    } catch {
      setError('Unable to delete event.');
    }
  };

  const handleDuplicateEvent = async (event: EventCard) => {
    try {
      await duplicateEvent(event);
      await loadEvents();
      setMessage('Event duplicated successfully.');
    } catch {
      setError('Unable to duplicate event.');
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedEvent) return;
    try {
      setSaving(true);
      const url = await uploadEventImage(selectedEvent.id, file);
      setValue('description', `${watch('description') ?? ''}\nImage uploaded: ${url}`);
      setMessage('Event image uploaded successfully.');
    } catch {
      setError('Unable to upload event image.');
    } finally {
      setSaving(false);
    }
  };

  const submitEvent = async (values: EventFormValues) => {
    setSaving(true);
    setError('');
    try {
      await saveEvent({
        ...values,
        teamSize: values.teamSize,
      });
      setIsEditing(false);
      setSelectedEvent(null);
      await loadEvents();
      setMessage('Event saved successfully.');
    } catch {
      setError('Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  const statusCounts = useMemo(
    () => events.reduce<Record<string, number>>((acc, event) => {
      acc[event.status] = (acc[event.status] ?? 0) + 1;
      return acc;
    }, {}),
    [events],
  );

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading events…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SectionTitle title="Event manager" subtitle="Full event CRUD, registration settings, and capacity management." />
        <Button onClick={openNewEventForm}>Add event</Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Event volume</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{events.length}</p>
          <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <p>Open: {statusCounts.open ?? 0}</p>
            <p>Closed: {statusCounts.closed ?? 0}</p>
            <p>Sold-out: {statusCounts['sold-out'] ?? 0}</p>
          </div>
        </Card>
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Top categories</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{events.filter((event) => event.category === 'technical').length}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Technical events</p>
        </Card>
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Non-technical</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{events.filter((event) => event.category === 'non-technical').length}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Non technical events</p>
        </Card>
      </div>

      <Card className="space-y-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Event catalog</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Edit event details, archive contests, and keep the program updated.</p>
          </div>
        </div>

        <div className="space-y-4">
          {events.map((event) => (
            <Card key={event.id} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{event.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{event.category} • {event.location} • {event.startsAt}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={event.status === 'open' ? 'success' : event.status === 'sold-out' ? 'danger' : 'default'}>
                  {event.status}
                </Badge>
                <Button variant="secondary" onClick={() => openEditEvent(event)}>Edit</Button>
                <Button variant="ghost" onClick={() => handleDuplicateEvent(event)}>Duplicate</Button>
                <Button variant="secondary" className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200" onClick={() => handleDeleteEvent(event)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {isEditing ? (
        <Card className="space-y-6 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{selectedEvent ? 'Edit event' : 'Create new event'}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">Fill in event details for the symposium schedule.</p>
            </div>
            <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
          </div>
          <form onSubmit={handleSubmit(submitEvent)} className="grid gap-4 lg:grid-cols-2">
            <Input label="Event title" error={errors.title?.message} {...register('title')} />
            <Input label="Category" error={errors.category?.message} {...register('category')} />
            <Input label="Start time" error={errors.startsAt?.message} {...register('startsAt')} />
            <Input label="Location" error={errors.location?.message} {...register('location')} />
            <Input label="Venue" error={errors.venue?.message} {...register('venue')} />
            <Input label="Prize" error={errors.prize?.message} {...register('prize')} />
            <Input label="Capacity" type="number" error={errors.capacity?.message} {...register('capacity', { valueAsNumber: true })} />
            <Input label="Fee" type="number" error={errors.fee?.message} {...register('fee', { valueAsNumber: true })} />
            <Input label="Status" error={errors.status?.message} {...register('status')} />
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Event image</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
            </label>
            <div className="lg:col-span-2">
              <Textarea label="Description" error={errors.description?.message} {...register('description')} />
            </div>
            <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <span>Registration open</span>
                <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('registrationOpen')}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <span>Waiting list</span>
                <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('waitingListEnabled')}>
                  <option value="false">Disabled</option>
                  <option value="true">Enabled</option>
                </select>
              </label>
            </div>
            <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
              <Input label="Team min size" type="number" error={errors.teamSize?.message} value={watch('teamSize')?.min ?? 1} onChange={(event) => setValue('teamSize', { ...(watch('teamSize') ?? { min: 1, max: 1 }), min: Number(event.target.value) })} />
              <Input label="Team max size" type="number" error={errors.teamSize?.message} value={watch('teamSize')?.max ?? 1} onChange={(event) => setValue('teamSize', { ...(watch('teamSize') ?? { min: 1, max: 1 }), max: Number(event.target.value) })} />
            </div>
            <div className="lg:col-span-2 flex flex-wrap gap-3 pt-4">
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save event'}</Button>
              <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </form>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p> : null}
        </Card>
      ) : null}
    </section>
  );
}
