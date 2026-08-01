import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import FAQSection from '../../components/landing/FAQSection';
import { soundEngine } from '../../lib/soundEngine';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClick();
    if (!name || !email || !message) {
      setError('Please fill in all required fields.');
      return;
    }

    setSending(true);
    setError('');

    // Simulate contact form email submission
    setTimeout(() => {
      setSending(false);
      setSent(true);
      soundEngine.playSuccess();
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 sm:px-6 lg:px-8">
      <SectionTitle
        title="Contact & Support Center"
        subtitle="Have questions about event registrations, venue directions, or certificates? Get in touch with our organizing committee."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 space-y-6"
        >
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare size={20} className="text-sky-500" />
              Send Us a Message
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Fill out the form below and our team will respond within 24 hours.
            </p>
          </div>

          {sent && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs font-semibold text-emerald-500">
              <CheckCircle2 size={18} />
              <span>Thank you! Your message has been sent successfully. We will get back to you soon.</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-xs font-semibold text-rose-500">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Your Name *
                </label>
                <Input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Email Address *
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Subject
              </label>
              <Input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Registration Enquiry / Event Information"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message or inquiry here..."
                className="w-full rounded-2xl border border-white/60 bg-white/60 p-3 text-sm font-semibold text-slate-800 backdrop-blur-md dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={sending}
              className="w-full py-3.5 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30"
            >
              <Send size={16} />
              <span>{sending ? 'Sending Message...' : 'Send Message'}</span>
            </Button>
          </form>
        </motion.div>

        {/* Contact Info & Google Maps Embed */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Symposium Desk & Venue
            </h3>

            <div className="space-y-4">
              <a
                href="mailto:symposium2026@university.edu"
                className="flex items-center gap-4 rounded-2xl border border-white/40 bg-white/50 p-4 transition hover:bg-white dark:border-white/10 dark:bg-slate-800/40 dark:hover:bg-slate-800"
              >
                <div className="rounded-xl bg-sky-500/10 p-3 text-sky-500">
                  <Mail size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Enquiries</div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">symposium2026@university.edu</div>
                </div>
              </a>

              <a
                href="tel:+914422558800"
                className="flex items-center gap-4 rounded-2xl border border-white/40 bg-white/50 p-4 transition hover:bg-white dark:border-white/10 dark:bg-slate-800/40 dark:hover:bg-slate-800"
              >
                <div className="rounded-xl bg-purple-500/10 p-3 text-purple-500">
                  <Phone size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Helpline / Phone</div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">+91 44 2255 8800 / +91 98765 43210</div>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-white/40 bg-white/50 p-4 dark:border-white/10 dark:bg-slate-800/40">
                <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500">
                  <MapPin size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Campus Address</div>
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Department of Computer Science, University Campus, Guindy, Chennai - 600025
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Google Map preview iframe */}
          <div className="overflow-hidden rounded-[2.5rem] border border-white/60 bg-white/70 shadow-glass dark:border-white/15 dark:bg-slate-900/80">
            <iframe
              title="Campus Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.993424160458!2d80.2335198!3d13.0102713!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52679f0d207419%3A0xe62973160a0b271d!2sAnna%20University!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="240"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </motion.div>
      </div>

      <div className="pt-6">
        <FAQSection />
      </div>
    </div>
  );
}
