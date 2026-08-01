import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import Badge from '../../components/ui/badge';
import { createAnnouncementId, deleteAnnouncement, loadAnnouncements, saveAnnouncement } from '../../lib/announcements';
import type { AnnouncementRecord } from '../../lib/types';

const announcementSchema = z.object({
  announcementId: z.string().min(1),
  title: z.string().min(5, 'Enter a title'),
  message: z.string().min(10, 'Enter a message'),
  target: z.enum(['all', 'technical', 'non-technical', 'selected-event']),
  targetEventId: z.string().optional(),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      announcementId: createAnnouncementId(),
      title: '',
      message: '',
      target: 'all',
      targetEventId: '',
    },
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        setAnnouncements(await loadAnnouncements());
      } catch {
        setError('Unable to load announcements.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filteredAnnouncements = useMemo(() => announcements, [announcements]);

  const onSubmit = async (values: AnnouncementFormValues) => {
    setSaving(true);
    setError('');
    try {
      await saveAnnouncement({
        ...values,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      setMessage('Announcement saved.');
      setSelectedAnnouncement(null);
      reset({ announcementId: createAnnouncementId(), title: '', message: '', target: 'all', targetEventId: '' });
      setAnnouncements(await loadAnnouncements());
    } catch {
      setError('Unable to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const editAnnouncement = (announcement: AnnouncementRecord) => {
    setSelectedAnnouncement(announcement);
    reset({
      announcementId: announcement.announcementId,
      title: announcement.title,
      message: announcement.message,
      target: announcement.target,
      targetEventId: announcement.targetEventId ?? '',
    });
  };

  const handleDelete = async (announcementId: string) => {
    const confirmed = window.confirm('Delete this announcement?');
    if (!confirmed) return;
    try {
      await deleteAnnouncement(announcementId);
      setAnnouncements(await loadAnnouncements());
      setMessage('Announcement deleted.');
    } catch {
      setError('Unable to delete announcement.');
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading announcements…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Announcements" subtitle="Share updates with participants, event groups, and selected event attendees." />

      <Card className="space-y-6 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 lg:grid-cols-2">
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Target audience</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('target')}>
              <option value="all">All participants</option>
              <option value="technical">Technical only</option>
              <option value="non-technical">Non-technical only</option>
              <option value="selected-event">Selected event</option>
            </select>
          </label>
          <Textarea label="Message" error={errors.message?.message} {...register('message')} />
          {watch('target') === 'selected-event' ? (
            <Input label="Event ID" error={errors.targetEventId?.message} {...register('targetEventId')} />
          ) : null}
          <div className="lg:col-span-2 flex flex-wrap items-center gap-3 pt-4">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : selectedAnnouncement ? 'Update announcement' : 'Publish announcement'}</Button>
            <Button type="button" variant="secondary" onClick={() => { setSelectedAnnouncement(null); reset({ announcementId: createAnnouncementId(), title: '', message: '', target: 'all', targetEventId: '' }); }}>Clear</Button>
          </div>
        </form>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p> : null}
      </Card>

      <div className="space-y-4">
        {filteredAnnouncements.map((announcement) => (
          <Card key={announcement.announcementId} className="space-y-4 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{announcement.title}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Target: {announcement.target}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => editAnnouncement(announcement)}>Edit</Button>
                <Button variant="secondary" className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200" onClick={() => handleDelete(announcement.announcementId)}>Delete</Button>
              </div>
            </div>
            <p className="text-slate-700 dark:text-slate-200">{announcement.message}</p>
            {announcement.targetEventId ? <Badge>Event ID: {announcement.targetEventId}</Badge> : null}
          </Card>
        ))}
      </div>
    </section>
  );
}
