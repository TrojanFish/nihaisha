import { useEffect } from 'react';

let activeLocks = 0;
let previousOverflow = '';

/**
 * Reference-counted body scroll lock for modals and drawers.
 * Safely supports nested modals without prematurely unlocking body scroll.
 */
export const useBodyScrollLock = (locked: boolean) => {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;

    if (activeLocks === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0) {
        document.body.style.overflow = previousOverflow;
      }
    };
  }, [locked]);
};
