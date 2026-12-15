import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { CompareDock } from '../components/comparison/CompareDock';
import { CommandMenu } from '../components/navigation/CommandMenu';
import { Footer } from '../components/navigation/Footer';
import { Navbar } from '../components/navigation/Navbar';
import { useApp } from '../context/AppContext';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { toastMessage } = useApp();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#302B28]">
      <Navbar />
      <CommandMenu />

      <main className="flex-1">{children}</main>

      <Footer />
      <CompareDock />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 right-5 z-50 bg-[#302B28] text-white px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg border border-[#4A433E]"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
