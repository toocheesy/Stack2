import type { TargetAndTransition, Transition } from 'motion/react';
import { C, alpha } from '../../config/colors';

export const SHEET_DIM = C.dim;

/** Around a centred navy card and the tutorial's sheet (QD1, ST3, TU2): the
 *  same 6px ring of gold at 20%, with the glow all round. */
export const CARD_GLOW = `0 0 0 6px ${alpha(C.classicGold, 0.2)}, 0 0 40px ${C.classicSheetGlow}`;

/** How a centred navy card opens and closes (ST3's notes; QD1's card follows
 *  them): it fades in over 200 ms as it settles from 94%, 260 ms on
 *  cubic-bezier(0.34, 1.25, 0.64, 1); it closes with a 160 ms fade and shrink.
 *  Under reduce-motion it only fades, 200 ms. */
export function cardMotion(calm: boolean): {
  initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition; transition: Transition;
} {
  if (calm) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0, transition: { duration: 0.2, ease: 'linear' } },
      transition: { duration: 0.2, ease: 'linear' },
    };
  }
  return {
    initial: { opacity: 0, scale: 0.94 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.94, transition: { duration: 0.16, ease: 'easeIn' } },
    transition: { opacity: { duration: 0.2, ease: 'linear' }, scale: { duration: 0.26, ease: [0.34, 1.25, 0.64, 1] } },
  };
}
