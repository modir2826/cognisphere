import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MentorChat } from './MentorChat';

export const MentorBubble = ({ mentorState }) => {
  const { isOpen, toggleOpen } = mentorState;
  
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bubbleVariants = prefersReducedMotion ? {} : {
    hover: { scale: 1.1 },
    tap: { scale: 0.95 }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <MentorChat mentorState={mentorState} />
        )}
      </AnimatePresence>

      <motion.button
        onClick={toggleOpen}
        variants={bubbleVariants}
        whileHover="hover"
        whileTap="tap"
        className="w-14 h-14 bg-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white focus:outline-none focus:ring-4 focus:ring-indigo-300"
        aria-label="Open AI Mentor"
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <span className="text-2xl">🧠</span>
        )}
      </motion.button>
    </div>
  );
};
