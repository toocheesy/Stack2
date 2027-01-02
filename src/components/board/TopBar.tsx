import type { Ref } from 'react';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { ChevronLeft, Gear, IconButton } from './pieces';
import { Wordmark } from '../Identity';

/** Two lines leave the full 44px target on both sides at every size. */
export function TopBar({ width, mode, detail, round, hand, canLeave, onLeave, onSettings, barRef }: {
  width: number;
  mode: string;
  /** The target score. */
  detail: string;
  round: number;
  hand: number;
  canLeave: boolean;
  onLeave: () => void;
  onSettings: () => void;
  barRef: Ref<HTMLDivElement>;
}) {
  const first = `${mode} · ${detail}`;
  const second = `R${round} · H${hand}`;

  return (
    <div ref={barRef} style={{ height: 44, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 5 }}>
      {canLeave
        ? <IconButton label="Leave game" onClick={onLeave}><ChevronLeft /></IconButton>
        : <div style={{ width: 44, flexShrink: 0 }} />}
      <Wordmark dark width={Math.min(140, Math.floor(width * .30))} />
      <span style={{ flex: 1, textAlign: 'center', fontFamily: FONTS.sans, fontSize: 11, fontWeight: 700, lineHeight: 1.3, color: C.ink.classic, whiteSpace: 'nowrap' }}>
        <span className="sr-only">{first} · {second}</span>
        <span aria-hidden="true">{first}<br />{second}</span>
      </span>
      <IconButton label="Settings" onClick={onSettings}><Gear /></IconButton>
    </div>
  );
}
