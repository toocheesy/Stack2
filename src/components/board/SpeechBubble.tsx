import { motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';

/** Measure the full line with the actual font and rail. The accessible
 * name always contains the whole move, even when only its end fits. */
export function SpeechBubble({ colour, name, words, shortWords }: {
  colour: string;
  name: string;
  words: string;
  shortWords: string;
}) {
  const calm = useReducedMotion();
  const rail = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [short, setShort] = useState(false);
  const line = name + ' ' + words;

  useLayoutEffect(() => {
    const container = rail.current;
    const text = probe.current;
    if (!container || !text || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setShort(text.offsetWidth + 18 > container.clientWidth));
    observer.observe(container);
    observer.observe(text);
    return () => observer.disconnect();
  }, [line]);

  return (
    <div ref={rail} style={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-end',
      whiteSpace: 'nowrap', fontFamily: FONTS.sans, fontSize: 12, fontWeight: 700, lineHeight: 1 }}>
      <span aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <span ref={probe} style={{ display: 'inline-block' }}>{line}</span>
      </span>
      <motion.div
        role="status" aria-label={line} title={line}
        initial={{ opacity: 0, y: calm ? 0 : -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{ color: colour, padding: '5px 8px', background: C.turn, border: `1px solid ${colour}`, borderRadius: '12px 12px 12px 2px' }}
      >
        {short ? name + ' ' + shortWords : line}
      </motion.div>
    </div>
  );
}
