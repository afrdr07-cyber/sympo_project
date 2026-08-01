import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import SectionTitle from '../../components/ui/section-title';
import { useAuthContext } from '../../lib/AuthProvider';
import {
  createRegistrationId,
  getAllEvents,
  isTeamRequiredForSelection,
  loadPlatformSettings,
  loadRegistrationForUser,
  saveRegistrationForUser,
} from '../../lib/registration';
import type { RegistrationRecord } from '../../lib/types';

const registrationSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  college: z.string().min(2, 'Enter your college name'),
  department: z.string().min(2, 'Enter your department'),
  year: z.string().min(1, 'Please select your study year'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email address'),
  gender: z.enum(['male', 'female', 'other'], { errorMap: () => ({ message: 'Select a gender option' }) }),
  selectedEventIds: z.array(z.string()).min(1, 'Select at least one event'),
  teamMembers: z.string().optional(),
  emergencyContact: z.string().min(10, 'Enter an emergency contact number'),
  additionalNotes: z.string().optional(),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

export default function RegistrationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuthContext();
  const [platformLimit, setPlatformLimit] = useState(2);
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const preselectedEventId = searchParams.get('eventId') || undefined;

  const events = useMemo(() => getAllEvents(), []);
  const technicalEvents = events.filter((event) => event.category === 'technical');
  const nonTechnicalEvents = events.filter((event) => event.category === 'non-technical');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: user?.displayName ?? '',
      college: '',
      department: '',
      year: '',
      phone: '',
      email: user?.email ?? '',
      gender: 'male',
      selectedEventIds: preselectedEventId ? [preselectedEventId] : [],
      teamMembers: '',
      emergencyContact: '',
      additionalNotes: '',
    },
  });

  const selectedEventIds = watch('selectedEventIds') ?? [];
  const selectedCount = selectedEventIds.length;
  const teamRequired = isTeamRequiredForSelection(selectedEventIds);

  useEffect(() => {
    if (!user) return;

    const loadRegistration = async () => {
      const [settings, currentRegistration] = await Promise.all([
        loadPlatformSettings(),
        loadRegistrationForUser(user.uid),
      ]);
      setPlatformLimit(settings.maxEventsPerParticipant ?? 2);
      if (currentRegistration) {
        setRegistration(currentRegistration);
        reset({
          fullName: currentRegistration.participantName,
          college: currentRegistration.college,
          department: currentRegistration.department,
          year: currentRegistration.year,
          phone: currentRegistration.phone,
          email: currentRegistration.email,
          gender: currentRegistration.gender as RegistrationFormValues['gender'],
          selectedEventIds: currentRegistration.selectedEventIds,
          teamMembers: currentRegistration.teamMembers ?? '',
          emergencyContact: currentRegistration.emergencyContact,
          additionalNotes: currentRegistration.additionalNotes ?? '',
        });
      }
    };

    loadRegistration().catch(() => {
      setFormError('Unable to load registration settings. Please refresh.');
    });
  }, [user, reset]);

  useEffect(() => {
    if (!preselectedEventId || selectedEventIds.length) return;
    reset((currentValues) => ({ ...currentValues, selectedEventIds: [preselectedEventId] }));
  }, [preselectedEventId, reset, selectedEventIds.length]);

  const handleEventToggle = (eventId: string) => {
    const nextSelected = selectedEventIds.includes(eventId)
      ? selectedEventIds.filter((id) => id !== eventId)
      : [...selectedEventIds, eventId];
    reset({ ...watch(), selectedEventIds: nextSelected } as RegistrationFormValues);
  };

  const onSubmit = async (values: RegistrationFormValues) => {
    if (values.selectedEventIds.length > platformLimit) {
      setFormError(`You may register for up to ${platformLimit} events only.`);
      return;
    }

    if (!user) {
      setFormError('Please sign in before submitting your registration.');
      return;
    }

    setFormError('');
    setSaving(true);

    try {
      const now = new Date();
      const registrationId = registration?.registrationId ?? createRegistrationId(user.uid);
      const payload: RegistrationRecord = {
        registrationId,
        userId: user.uid,
        participantName: values.fullName,
        email: values.email,
        phone: values.phone,
        college: values.college,
        department: values.department,
        year: values.year,
        gender: values.gender,
        emergencyContact: values.emergencyContact,
        additionalNotes: values.additionalNotes,
        selectedEventIds: values.selectedEventIds,
        teamMembers: values.teamMembers,
        paymentStatus: registration?.paymentStatus ?? 'pending',
        status: registration?.status ?? 'registered',
        createdAt: registration?.createdAt ?? now,
        updatedAt: now,
      };

      await saveRegistrationForUser(user.uid, payload);
      setSuccessMessage('Registration saved successfully. Redirecting to confirmation...');
      navigate('/dashboard/registration-success', { replace: true });
    } catch {
      setFormError('Unable to save your registration. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center">Loading registration module…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Event registration" subtitle="Secure your participation by selecting events, sharing participant details, and confirming contact information." />

      <Card className="space-y-8 p-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">What you can do</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Register for up to {platformLimit} events</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Choose your events carefully. The registration system prevents duplicate event registrations and keeps your participant profile aligned with the admin limit.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">Registration status</p>
            <p className="mt-3">Current event selection: {selectedCount}</p>
            <p className="mt-2">Remaining slots: {Math.max(0, platformLimit - selectedCount)}</p>
            <p className="mt-4">Team details are required for events that permit groups of more than one participant.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <Input label="Full name" error={errors.fullName?.message} {...register('fullName')} required />
            <Input label="Email" type="email" error={errors.email?.message} {...register('email')} required />
            <Input label="College" error={errors.college?.message} {...register('college')} required />
            <Input label="Department" error={errors.department?.message} {...register('department')} required />
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Year</span>
              <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                {...register('year')}>
                <option value="">Select your year</option>
                <option value="First year">First year</option>
                <option value="Second year">Second year</option>
                <option value="Third year">Third year</option>
                <option value="Final year">Final year</option>
              </select>
              {errors.year ? <p className="text-xs text-rose-600">{errors.year.message}</p> : null}
            </label>
            <Input label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} required />
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Gender</span>
              <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                {...register('gender')}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender ? <p className="text-xs text-rose-600">{errors.gender.message}</p> : null}
            </label>
            <Input label="Emergency contact" type="tel" error={errors.emergencyContact?.message} {...register('emergencyContact')} required />
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">Select events</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">Choose up to {platformLimit} events from the categories below.</p>
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedCount} selected</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Technical events</p>
                  <div className="space-y-3">
                    {technicalEvents.map((event) => {
                      const disabled = selectedCount >= platformLimit && !selectedEventIds.includes(event.id);
                      return (
                        <label key={event.id} className="flex items-start gap-3 rounded-3xl border border-slate-200 p-4 text-sm text-slate-700 transition hover:border-slate-300 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-700">
                          <input
                            type="checkbox"
                            className="mt-1 h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                            checked={selectedEventIds.includes(event.id)}
                            disabled={disabled}
                            onChange={() => handleEventToggle(event.id)}
                          />
                          <div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-semibold text-slate-900 dark:text-white">{event.title}</span>
                              <span className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">₹{event.fee}</span>
                            </div>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{event.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-4 rounded-[2rem] border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Non-technical events</p>
                  <div className="space-y-3">
                    {nonTechnicalEvents.map((event) => {
                      const disabled = selectedCount >= platformLimit && !selectedEventIds.includes(event.id);
                      return (
                        <label key={event.id} className="flex items-start gap-3 rounded-3xl border border-slate-200 p-4 text-sm text-slate-700 transition hover:border-slate-300 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-700">
                          <input
                            type="checkbox"
                            className="mt-1 h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                            checked={selectedEventIds.includes(event.id)}
                            disabled={disabled}
                            onChange={() => handleEventToggle(event.id)}
                          />
                          <div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-semibold text-slate-900 dark:text-white">{event.title}</span>
                              <span className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">₹{event.fee}</span>
                            </div>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{event.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
              {selectedCount >= platformLimit ? (
                <p className="text-sm text-rose-600">You have reached the maximum registration limit.</p>
              ) : null}
            </div>
          </div>

          {teamRequired ? (
            <Textarea label="Team members" error={errors.teamMembers?.message} {...register('teamMembers')} placeholder="List names and roles for each team member." />
          ) : null}

          <Textarea label="Additional notes" error={errors.additionalNotes?.message} {...register('additionalNotes')} placeholder="Tell us if you have special requirements or need accommodations." />

          {formError ? <p className="text-sm text-rose-600">{formError}</p> : null}
          {successMessage ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{successMessage}</p> : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">Once submitted, you can review or update registration from your dashboard.</p>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving registration…' : registration ? 'Update registration' : 'Submit registration'}
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}
