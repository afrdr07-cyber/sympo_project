import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { getAllEvents, loadPlatformSettings, savePlatformSettings } from '../../lib/registration';

const settingsSchema = z.object({
  maxEventsPerParticipant: z.number().min(1, 'Enter a value of 1 or more'),
  paymentEnabled: z.boolean(),
  defaultFee: z.number().min(0, 'Enter a valid fee amount'),
  upiId: z.string().min(1, 'Enter a UPI ID'),
  upiQrCodeUrl: z.string().optional(),
  paymentInstructions: z.string().min(1, 'Provide payment instructions'),
  eventFeeOverrides: z.record(z.number().min(0, 'Enter a valid fee amount')).optional(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const events = useMemo(() => getAllEvents(), []);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      maxEventsPerParticipant: 2,
      paymentEnabled: true,
      defaultFee: 0,
      upiId: '',
      upiQrCodeUrl: '',
      paymentInstructions: '',
      eventFeeOverrides: {},
    },
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await loadPlatformSettings();
        reset(settings);
      } catch {
        setError('Unable to load platform settings.');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [reset]);

  const onSubmit = async (values: SettingsFormValues) => {
    setError('');
    setSaved(false);

    try {
      await savePlatformSettings(values);
      setSaved(true);
    } catch {
      setError('Unable to save settings. Please try again.');
    }
  };

  const eventFeeOverrides = watch('eventFeeOverrides') || {};

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Settings" subtitle="Configure platform behavior, registration limits, payment rules, and default templates." />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-6 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Registration controls</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Edit the maximum number of events each participant may register for. This value is enforced across the registration experience.</p>
          {loading ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">Loading settings…</p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <span>Maximum events per participant</span>
                <input
                  type="number"
                  min={1}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  {...register('maxEventsPerParticipant', { valueAsNumber: true })}
                />
                {errors.maxEventsPerParticipant ? <p className="text-xs text-rose-600">{errors.maxEventsPerParticipant.message}</p> : null}
              </label>

              <div className="space-y-4 rounded-[2rem] border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-600">Payment settings</p>
                <label className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500" {...register('paymentEnabled')} />
                  Enable payment requirement
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>Default registration fee</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                    {...register('defaultFee', { valueAsNumber: true })}
                  />
                  {errors.defaultFee ? <p className="text-xs text-rose-600">{errors.defaultFee.message}</p> : null}
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>UPI ID</span>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                    {...register('upiId')}
                  />
                  {errors.upiId ? <p className="text-xs text-rose-600">{errors.upiId.message}</p> : null}
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>UPI QR Code URL</span>
                  <input
                    type="url"
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                    {...register('upiQrCodeUrl')}
                  />
                  {errors.upiQrCodeUrl ? <p className="text-xs text-rose-600">{errors.upiQrCodeUrl.message}</p> : null}
                </label>
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>Payment instructions</span>
                  <textarea
                    rows={4}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                    {...register('paymentInstructions')}
                  />
                  {errors.paymentInstructions ? <p className="text-xs text-rose-600">{errors.paymentInstructions.message}</p> : null}
                </label>
              </div>

              <div className="space-y-4 rounded-[2rem] border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-600">Event fee overrides</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Optional per-event fees will override the default registration fee.</p>
                <div className="grid gap-4">
                  {events.map((event) => (
                    <label key={event.id} className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                      <span>{event.title}</span>
                      <input
                        type="number"
                        min={0}
                        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                        {...register(`eventFeeOverrides.${event.id}`, { valueAsNumber: true })}
                      />
                      {eventFeeOverrides?.[event.id] === undefined ? null : <p className="text-xs text-slate-500 dark:text-slate-400">Override fee for this event.</p>}
                    </label>
                  ))}
                </div>
              </div>

              {error ? <p className="text-sm text-rose-600">{error}</p> : null}
              {saved ? <p className="text-sm text-emerald-700 dark:text-emerald-300">Settings updated successfully.</p> : null}
              <Button type="submit">Save settings</Button>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
