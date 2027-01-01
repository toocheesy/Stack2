import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { hasGlobalPrivacyControl, isAnalyticsOptedOut, setAnalyticsOptOut } from '../analytics/track';
import { C } from '../config/colors';
import { FONTS } from '../config/fonts';
import { CARD_GLOW, SHEET_DIM, cardMotion } from './board/sheet';

/** D-015. The same non-dismissible backdrop and controls on Home and Classic. */
export function PausePanel({ open, title, context, children }: {
  open: boolean;
  title: string;
  context: string;
  children: ReactNode;
}) {
  const calm = !!useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="pause"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'linear' }}
          style={{
            position: 'fixed', inset: 0, zIndex: 300, background: SHEET_DIM, display: 'grid', placeItems: 'center',
            padding: 'max(10px, env(safe-area-inset-top)) 14px max(10px, env(safe-area-inset-bottom))',
          }}
        >
          <motion.section
            role="dialog" aria-modal="true" aria-label={title} {...cardMotion(calm)}
            style={{
              display: 'flex', flexDirection: 'column', gap: 12, width: 'min(100%, 390px)', boxSizing: 'border-box',
              borderRadius: 22, border: `2px solid ${C.classicGold}`, background: C.classicSheet, boxShadow: CARD_GLOW,
              fontFamily: FONTS.sans, fontSize: 16, lineHeight: 1.35, color: C.classicSheetMuted, padding: 'clamp(14px, 5vw, 22px)',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: context.length > 25 ? '0.03em' : '0.12em', textWrap: 'balance', color: C.classicGold }}>{context}</div>
              <h2 style={{ margin: '6px 0 0', fontFamily: FONTS.display, fontSize: 'clamp(26px, 8vw, 34px)', fontWeight: 400, lineHeight: 1.1, color: C.classicSheetInk }}>{title}</h2>
            </div>
            {children}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PauseAction({ children, onClick, primary = false }: { children: ReactNode; onClick(): void; primary?: boolean }) {
  return (
    <button type="button" onClick={onClick} style={{
      flex: '1 1 auto', padding: '8px 12px', minHeight: 44, background: primary ? C.classicGold : 'transparent',
      color: primary ? C.onGold : C.classicSheetInk, border: `1.5px solid ${primary ? C.classicGold : C.classicSheetInk}`,
      borderRadius: 10, fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, letterSpacing: '0.05em', cursor: 'pointer',
    }}>
      {children}
    </button>
  );
}

// Mount inside PausePanel so every opening reads the current saved choice.
export function SharingPreference() {
  const [sharing, setSharing] = useState(() => !isAnalyticsOptedOut());
  const locked = hasGlobalPrivacyControl();
  const on = sharing && !locked;
  const toggle = () => {
    if (locked) return;
    const next = !sharing;
    setSharing(next);
    setAnalyticsOptOut(!next);
  };

  return (
    <div style={{ borderTop: `1px solid ${C.classicSheetLine}`, paddingTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between', fontWeight: 700 }}>
        <span>Share anonymous play data</span>
        <button
          type="button" role="switch" aria-label="Share anonymous play data" aria-checked={on}
          aria-disabled={locked || undefined} onClick={toggle}
          style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 5, width: 76, flexShrink: 0,
            height: 44, background: on ? C.classicGold : 'transparent', color: on ? C.onGold : C.classicSheetInk,
            border: `2px ${locked ? 'dashed' : 'solid'} ${on ? C.classicGold : C.classicSheetLine}`,
            fontFamily: FONTS.sans, fontWeight: 700, fontSize: 16, borderRadius: 24, cursor: locked ? 'not-allowed' : 'pointer',
          }}
        >
          {on && <span aria-hidden="true">✓</span>}<span>{on ? 'On' : 'Off'}</span>
        </button>
      </div>
      {locked && <div style={{ marginTop: 10, fontSize: 14, fontWeight: 700, color: C.classicGold }}>Your browser's privacy setting turned this off.</div>}
      <p style={{ margin: '10px 0 0', fontSize: 14 }}>
        Anonymous counts of how the game is played. No names, no accounts, never sold or used for ads.{' '}
        <a href="/privacy.html" target="_blank" rel="noopener" style={{
          display: 'inline-flex', width: 64, height: 44, alignItems: 'center', justifyContent: 'center',
          color: C.classicSheetInk, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3,
        }}>Privacy</a>
      </p>
    </div>
  );
}
