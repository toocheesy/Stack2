import { motion } from 'motion/react';
import type { Ref } from 'react';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';

/** Reserve two lines while building, so a wrapped tip cannot move cards. */
export function MessageLine({ text, lineRef }: { text: string; lineRef: Ref<HTMLDivElement> }) {
  return (
    <div ref={lineRef} role="status" aria-live="polite" style={{
      minHeight: 42, flexShrink: 0, padding: '4px 8px', borderLeft: `3px solid ${C.classicGold}`,
      background: C.message, borderRadius: '0 6px 6px 0', fontFamily: FONTS.sans, fontSize: 'clamp(12px, 3.4vw, 13px)', lineHeight: 1.2, color: C.ink.classic,
      display: 'flex', alignItems: 'center',
    }}>
      <motion.span key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
        {text}
      </motion.span>
    </div>
  );
}
