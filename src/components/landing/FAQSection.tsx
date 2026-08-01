import { motion } from 'framer-motion';
import SectionTitle from '../ui/section-title';

const faqItems = [
  {
    question: 'How do participants register for events?',
    answer: 'Participants sign in with email, choose available events, pay if required, and manage registrations from their dashboard.',
  },
  {
    question: 'Can organizers manage certificates and winners?',
    answer: 'Yes. Admins can upload templates, publish winner certificates, and update award details from the dashboard.',
  },
  {
    question: 'Does the platform support AI assistance?',
    answer: 'The platform is designed to integrate AI chat and question-generation workflows while preserving free-tier cost efficiency.',
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="space-y-8 py-16">
      <SectionTitle title="Frequently asked questions" subtitle="Clear answers for organizers, participants, and event managers." />
      <div className="grid gap-4 md:grid-cols-3">
        {faqItems.map((item, index) => (
          <motion.details
            key={item.question}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-950"
          >
            <summary className="cursor-pointer text-lg font-semibold text-slate-900 dark:text-white">{item.question}</summary>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{item.answer}</p>
          </motion.details>
        ))}
      </div>
    </section>
  );
}
