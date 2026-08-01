import { motion } from 'framer-motion';

export default function PageContainer({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8"
    >
      {children}
    </motion.main>
  );
}
