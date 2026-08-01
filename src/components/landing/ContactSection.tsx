import { useState } from 'react';
import Button from '../ui/button';
import Input from '../ui/input';
import Textarea from '../ui/textarea';
import SectionTitle from '../ui/section-title';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    await new Promise((resolve) => setTimeout(resolve, 600));
    setStatus('sent');
  };

  return (
    <section id="contact" className="space-y-8 py-16">
      <SectionTitle title="Contact the team" subtitle="Have a question or want a custom symposium setup? Reach out to us." />
      <div className="grid gap-8 lg:grid-cols-[0.95fr_0.55fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-950">
          <p className="text-slate-600 dark:text-slate-300">Our platform supports custom event flows, payment configuration, certificate branding, and admin workflows.</p>
          <div className="mt-8 space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <p><strong>Email</strong>: hello@sympoplatform.io</p>
            <p><strong>Support</strong>: support@sympoplatform.io</p>
            <p><strong>Phone</strong>: +91 98765 43210</p>
          </div>
        </div>
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-950">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required />
            <Input type="email" label="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Textarea label="Message" value={message} onChange={(event) => setMessage(event.target.value)} required />
            <Button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</Button>
            {status === 'sent' ? <p className="text-sm text-emerald-700 dark:text-emerald-300">Message sent successfully.</p> : null}
          </form>
        </div>
      </div>
    </section>
  );
}
