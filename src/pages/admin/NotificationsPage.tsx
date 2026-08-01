import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import Badge from '../../components/ui/badge';
import { createNotificationId, deleteNotification, loadNotifications, saveNotification } from '../../lib/notifications';
import type { NotificationRecord } from '../../lib/types';

const notificationSchema = z.object({
  notificationId: z.string().min(1),
  title: z.string().min(5, 'Enter a title'),
  message: z.string().min(10, 'Enter a message'),
  category: z.enum(['registration', 'payment', 'event', 'certificate', 'winner']),
  target: z.enum(['all', 'technical', 'non-technical', 'selected-event']),
  scheduledAt: z.string().optional(),
  type: z.enum(['email', 'dashboard', 'reminder']),
});

type NotificationFormValues = z.infer<typeof notificationSchema>;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<NotificationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      notificationId: createNotificationId(),
      title: '',
      message: '',
      category: 'registration',
      target: 'all',
      scheduledAt: '',
      type: 'dashboard',
    },
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        setNotifications(await loadNotifications());
      } catch {
        setError('Unable to load notifications.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const exportReport = () => {
    const csvRows = [
      ['Notification ID', 'Title', 'Category', 'Delivery', 'Target', 'Scheduled At'],
      ...notifications.map((notification) => [
        notification.notificationId,
        notification.title,
        notification.category,
        notification.type,
        notification.target,
        notification.scheduledAt ? String(notification.scheduledAt) : '',
      ]),
    ];
    const csv = csvRows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'notifications.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const onSubmit = async (values: NotificationFormValues) => {
    setSaving(true);
    setError('');
    try {
      await saveNotification({
        ...values,
        createdAt: new Date(),
        sentAt: values.scheduledAt ? new Date(values.scheduledAt) : new Date(),
      });
      setMessage('Notification saved.');
      setSelectedNotification(null);
      reset({ notificationId: createNotificationId(), title: '', message: '', category: 'registration', target: 'all', scheduledAt: '', type: 'dashboard' });
      setNotifications(await loadNotifications());
    } catch {
      setError('Unable to save notification.');
    } finally {
      setSaving(false);
    }
  };

  const editNotification = (notification: NotificationRecord) => {
    setSelectedNotification(notification);
    reset({
      notificationId: notification.notificationId,
      title: notification.title,
      message: notification.message,
      category: notification.category as NotificationFormValues['category'],
      target: notification.target as NotificationFormValues['target'],
      scheduledAt: notification.scheduledAt ? String(notification.scheduledAt) : '',
      type: notification.type as NotificationFormValues['type'],
    });
  };

  const handleDelete = async (notificationId: string) => {
    const confirmed = window.confirm('Delete this notification?');
    if (!confirmed) return;
    try {
      await deleteNotification(notificationId);
      setNotifications(await loadNotifications());
      setMessage('Notification deleted.');
    } catch {
      setError('Unable to delete notification.');
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading notifications…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Notification center" subtitle="Create dashboard alerts, reminders, and email notification drafts for participants." />

      <Card className="space-y-6 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 lg:grid-cols-2">
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Delivery method</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('type')}>
              <option value="email">Email</option>
              <option value="dashboard">Dashboard</option>
              <option value="reminder">Reminder</option>
            </select>
          </label>
          <Textarea label="Message" error={errors.message?.message} {...register('message')} />
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Target</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('target')}>
              <option value="all">All participants</option>
              <option value="technical">Technical only</option>
              <option value="non-technical">Non-technical only</option>
              <option value="selected-event">Selected event</option>
            </select>
          </label>
          <Input label="Scheduled at" type="datetime-local" error={errors.scheduledAt?.message} {...register('scheduledAt')} />
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Category</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" {...register('category')}>
              <option value="registration">Registration</option>
              <option value="payment">Payment</option>
              <option value="event">Event</option>
              <option value="certificate">Certificate</option>
              <option value="winner">Winner</option>
            </select>
          </label>
          <div className="lg:col-span-2 flex flex-wrap items-center gap-3 pt-4">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : selectedNotification ? 'Update notification' : 'Save notification'}</Button>
            <Button type="button" variant="secondary" onClick={() => { setSelectedNotification(null);             reset({ notificationId: createNotificationId(), title: '', message: '', category: 'registration', target: 'all', scheduledAt: '', type: 'dashboard' }); }}>Reset</Button>            <Button type="button" variant="ghost" onClick={exportReport}>Export CSV</Button>
          </div>
        </form>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p> : null}
      </Card>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.notificationId} className="space-y-4 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{notification.title}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{notification.type} • {notification.category}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => editNotification(notification)}>Edit</Button>
                <Button variant="secondary" className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200" onClick={() => handleDelete(notification.notificationId)}>Delete</Button>
              </div>
            </div>
            <p className="text-slate-700 dark:text-slate-200">{notification.message}</p>
            <div className="flex flex-wrap gap-2">
              <Badge>{notification.target}</Badge>
              {notification.scheduledAt ? <Badge>{String(notification.scheduledAt)}</Badge> : null}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
