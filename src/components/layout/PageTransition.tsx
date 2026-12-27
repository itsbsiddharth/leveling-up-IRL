import React, { memo } from 'react';
import { domAnimation, LazyMotion, m } from 'framer-motion';

interface PageTransitionProps {
  children: React.ReactNode;
}

// Extremely simplified animations for better performance
const pageVariants = {
  initial: {
    opacity: 0,
  },
  in: {
    opacity: 1,
  },
  out: {
    opacity: 0,
  }
};

const pageTransition = {
  type: 'tween',
  ease: 'easeInOut',
  duration: 0.1, // Very quick transition
};

// Memoize component to prevent unnecessary re-renders
const PageTransition = memo(({ children }: PageTransitionProps) => {
  return (
    <LazyMotion features={domAnimation} strict>
      <m.main className="workspace" initial="initial" animate="in" exit="out"
        variants={pageVariants} transition={pageTransition}>
        {children}
      </m.main>
    </LazyMotion>
  );
});

export default PageTransition;
