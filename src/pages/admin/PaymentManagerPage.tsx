import { useCallback, useEffect, useMemo, useState } from 'react';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Badge from '../../components/ui/badge';
import { loadAllPayments, rejectPayment, verifyPayment } from '../../lib/payments';
import { getAllEvents, getEventById } from '../../lib/registration';
import type { PaymentRecord } from '../../lib/types';

const columnHelper = createColumnHelper<PaymentRecord>();

export default function PaymentManagerPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [error, setError] = useState('');

  const events = useMemo(() => getAllEvents(), []);

  const loadPayments = useCallback(async () => {
    try {
      const records = await loadAllPayments();
      setPayments(records);
    } catch {
      setError('Unable to load payments.');
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleVerify = useCallback(async (paymentId: string) => {
    try {
      await verifyPayment(paymentId);
      await loadPayments();
    } catch {
      setError('Unable to verify payment.');
    }
  }, [loadPayments]);

  const handleReject = useCallback(async (paymentId: string) => {
    const reason = window.prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      await rejectPayment(paymentId, reason);
      await loadPayments();
    } catch {
      setError('Unable to reject payment.');
    }
  }, [loadPayments]);

  const filteredPayments = useMemo(
    () => payments.filter((payment) => {
      const matchesSearch = [payment.participantName, payment.email, payment.paymentId, payment.transactionId]
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = selectedStatus ? payment.status === selectedStatus : true;
      const matchesEvent = selectedEventId ? payment.eventIds.includes(selectedEventId) : true;
      return matchesSearch && matchesStatus && matchesEvent;
    }),
    [payments, searchTerm, selectedStatus, selectedEventId],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('paymentId', {
        header: 'Payment ID',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('participantName', {
        header: 'Participant',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('eventIds', {
        header: 'Events',
        cell: (info) => info.getValue().map((id) => getEventById(id)?.title ?? id).join(', '),
      }),
      columnHelper.accessor('amount', {
        header: 'Amount',
        cell: (info) => `₹${info.getValue().toFixed(2)}`,
      }),
      columnHelper.accessor('transactionId', {
        header: 'Transaction',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const status = info.getValue();
          return <Badge variant={status === 'verified' ? 'success' : status === 'rejected' ? 'danger' : 'default'}>{status}</Badge>;
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => {
          const payment = info.row.original;
          return (
            <div className="flex flex-wrap gap-2">
              {payment.status !== 'verified' ? (
                <Button variant="secondary" onClick={() => handleVerify(payment.paymentId)}>
                  Verify
                </Button>
              ) : null}
              {payment.status !== 'rejected' ? (
                <Button className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900" onClick={() => handleReject(payment.paymentId)}>
                  Reject
                </Button>
              ) : null}
            </div>
          );
        },
      }),
    ],
    [handleVerify, handleReject],
  );

  const table = useReactTable({
    data: filteredPayments,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const exportCsv = () => {
    const headers = ['Payment ID', 'Participant', 'Email', 'Events', 'Amount', 'Transaction ID', 'Status', 'Created At', 'Updated At'];
    const rows = filteredPayments.map((payment) => [
      payment.paymentId,
      payment.participantName,
      payment.email,
      payment.eventIds.map((id) => getEventById(id)?.title ?? id).join('; '),
      payment.amount.toFixed(2),
      payment.transactionId,
      payment.status,
      payment.createdAt ? String(payment.createdAt) : '',
      payment.updatedAt ? String(payment.updatedAt) : '',
    ]);

    const csv = [headers, ...rows].map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'payments.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Payment manager" subtitle="Verify participant payments, review statuses, and export transaction history." />
      <Card className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-[1.8fr_0.8fr]">
          <div className="grid gap-4 lg:grid-cols-2">
            <Input placeholder="Search participants, email, or transaction" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Filter by event</span>
              <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                value={selectedEventId}
                onChange={(event) => setSelectedEventId(event.target.value)}>
                <option value="">All events</option>
                {events.map((event: { id: string; title: string }) => (
                  <option key={event.id} value={event.id}>{event.title}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span>Payment status</span>
              <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}>
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>
            <Button variant="secondary" onClick={exportCsv} className="max-h-[44px] self-end">
              Export CSV
            </Button>
          </div>
        </div>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </Card>

      <Card className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-700 dark:text-slate-200">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-medium">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/70">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-4 align-top">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
