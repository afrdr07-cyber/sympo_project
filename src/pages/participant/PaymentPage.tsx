import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import { useAuthContext } from '../../lib/AuthProvider';
import { calculateRegistrationAmount, loadPlatformSettings, loadRegistrationForUser, saveRegistrationForUser } from '../../lib/registration';
import { findPaymentByTransactionId, loadPaymentByRegistrationId, savePayment, uploadPaymentScreenshot } from '../../lib/payments';
import { createReceiptPdf } from '../../lib/receipt';
import type { PaymentRecord, PlatformSettings, RegistrationRecord } from '../../lib/types';

const paymentSchema = z.object({
  transactionId: z.string().min(6, 'Enter a valid transaction ID'),
  screenshot: z.any().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function PaymentPage() {
  const { user, loading } = useAuthContext();
  const [settings, setSettings] = useState<PlatformSettings>(() => ({
    maxEventsPerParticipant: 2,
    paymentEnabled: true,
    defaultFee: 0,
    upiId: '',
    upiQrCodeUrl: '',
    paymentInstructions: '',
    eventFeeOverrides: {},
  }));
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'uploaded'>('idle');
  const [receiptDownloading, setReceiptDownloading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      transactionId: '',
      screenshot: undefined,
    },
  });

  const screenshotFile = watch('screenshot') as FileList | undefined;
  const screenshotPreview = useMemo(() => {
    if (!screenshotFile?.[0]) return undefined;
    return URL.createObjectURL(screenshotFile[0]);
  }, [screenshotFile]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      const [platformSettings, currentRegistration] = await Promise.all([
        loadPlatformSettings(),
        loadRegistrationForUser(user.uid),
      ]);
      setSettings(platformSettings);
      setRegistration(currentRegistration);
      if (currentRegistration) {
        const currentPayment = await loadPaymentByRegistrationId(currentRegistration.registrationId);
        setPayment(currentPayment);
      }
    };

    loadData().catch(() => {
      setSubmitError('Unable to load payment settings. Please refresh.');
    });
  }, [user]);

  const amountDue = useMemo(() => {
    if (!registration) return 0;
    return calculateRegistrationAmount(registration.selectedEventIds, settings);
  }, [registration, settings]);

  const paymentStatusLabel = payment?.status ?? 'pending';

  const handleCopyUpi = async () => {
    if (!settings.upiId) return;
    await navigator.clipboard.writeText(settings.upiId);
  };

  const onSubmit = async (values: PaymentFormValues) => {
    if (!registration || !user) {
      setSubmitError('Complete your registration before submitting payment.');
      return;
    }

    if (!settings.paymentEnabled) {
      setSubmitError('Payment is currently disabled by the admin.');
      return;
    }

    setSubmitError('');
    setSubmissionStatus('submitting');

    try {
      const existingTransaction = await findPaymentByTransactionId(values.transactionId);
      if (existingTransaction && existingTransaction.registrationId !== registration.registrationId) {
        throw new Error('This transaction ID is already used for another payment.');
      }

      let screenshotUrl: string | undefined;
      if (values.screenshot?.[0]) {
        screenshotUrl = await uploadPaymentScreenshot(registration.registrationId, values.screenshot[0]);
      }

      const paymentRecord: PaymentRecord = {
        paymentId: registration.registrationId,
        registrationId: registration.registrationId,
        userId: user.uid,
        participantName: registration.participantName,
        email: registration.email,
        eventIds: registration.selectedEventIds,
        amount: amountDue,
        transactionId: values.transactionId,
        screenshotUrl,
        status: 'pending',
        createdAt: new Date(),
      };

      await savePayment(paymentRecord);
      await saveRegistrationForUser(user.uid, {
        ...registration,
        paymentStatus: 'pending',
        updatedAt: new Date(),
      });

      setPayment(paymentRecord);
      setSubmissionStatus('uploaded');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to submit payment.');
    } finally {
      setSubmissionStatus('idle');
    }
  };

  const downloadReceipt = async () => {
    if (!payment || !registration) return;
    setReceiptDownloading(true);
    try {
      const receiptBlob = await createReceiptPdf(payment, registration, settings);
      const url = URL.createObjectURL(receiptBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payment-receipt-${payment.paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setReceiptDownloading(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading payment information…</div>;
  }

  if (!registration) {
    return (
      <section className="mx-auto max-w-3xl py-10">
        <Card className="space-y-6 p-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Registration required</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">You need to complete event registration before submitting payment.</p>
          <Link to="/dashboard/register">
            <Button>Complete registration</Button>
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Payment" subtitle="Submit your payment proof and track verification status." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <Card className="space-y-6 p-8">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Payment summary</p>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Submit UPI payment proof</h1>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">Use the UPI details below to complete payment, then provide transaction details and optional screenshot upload for admin verification.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Amount due</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">₹{amountDue}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Payment status</p>
              <p className={`mt-3 text-2xl font-semibold ${paymentStatusLabel === 'verified' ? 'text-emerald-700 dark:text-emerald-300' : paymentStatusLabel === 'rejected' ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'}`}>
                {paymentStatusLabel}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">UPI ID</p>
                <div className="mt-3 flex items-center justify-between gap-3 text-lg font-semibold text-slate-900 dark:text-white">
                  <span>{settings.upiId || 'Not configured'}</span>
                  <Button type="button" variant="ghost" onClick={handleCopyUpi}>Copy</Button>
                </div>
              </div>
              <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">UPI QR code</p>
                <div className="mt-4 flex items-center justify-center">
                  {settings.upiQrCodeUrl ? <img src={settings.upiQrCodeUrl} alt="UPI QR Code" className="h-44 w-44 rounded-3xl object-contain" /> : <div className="h-44 w-44 rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900" />}
                </div>
              </div>
            </div>

            <Card className="space-y-4 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Payment instructions</p>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300 whitespace-pre-line">{settings.paymentInstructions}</p>
            </Card>
          </div>
        </Card>

        <Card className="space-y-6 p-8">
          {payment && payment.status === 'verified' ? (
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Verified payment</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Your payment has been verified. Download the receipt for your records.</p>
              <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm text-slate-700 dark:text-slate-200">Transaction ID</p>
                <p className="font-semibold text-slate-900 dark:text-white">{payment.transactionId}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Verified on {new Date((payment.updatedAt ?? payment.createdAt) as string | number | Date).toLocaleDateString()}
                </p>
              </div>
              <Button type="button" onClick={downloadReceipt} disabled={receiptDownloading}>
                {receiptDownloading ? 'Preparing receipt…' : 'Download receipt'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Input label="Transaction ID" error={errors.transactionId?.message} {...register('transactionId')} required />
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>Upload payment screenshot (optional)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => setValue('screenshot', event.target.files)}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  />
                </label>
                {screenshotPreview ? <img src={screenshotPreview} alt="Payment screenshot preview" className="max-h-48 rounded-3xl object-contain" /> : null}
              </div>
              {submitError ? <p className="text-sm text-rose-600">{submitError}</p> : null}
              {payment?.status === 'rejected' && payment.rejectionReason ? (
                <p className="text-sm text-slate-700 dark:text-slate-200">Rejection reason: {payment.rejectionReason}</p>
              ) : null}
              <Button type="submit" disabled={submissionStatus === 'submitting'}>
                {submissionStatus === 'submitting' ? 'Submitting payment…' : payment ? 'Update payment proof' : 'Submit payment proof'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
