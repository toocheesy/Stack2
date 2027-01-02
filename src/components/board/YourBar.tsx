import type { Ref } from 'react';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { HouseAce } from '../Identity';
import { PopNumber, RaceBar } from './pieces';

export function YourBar({ label, yours, score, target, colour, barRef, scoreRef }: {
  label: string;
  yours: boolean;
  score: number;
  target: number;
  colour: string;
  barRef?: Ref<HTMLDivElement>;
  scoreRef?: Ref<HTMLSpanElement>;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 28, flexShrink: 0, fontFamily: FONTS.sans }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.03em', color: colour, background: yours || !label ? undefined : C.turn, borderRadius: 14, padding: yours ? 0 : '4px 7px', whiteSpace: 'nowrap' }}>{label}</span>
      <div ref={barRef} style={{ flex: 1, display: 'flex' }}>
        <RaceBar value={score} max={target} colour={C.classicGold} />
      </div>
      <HouseAce size={28} />
      <span ref={scoreRef} style={{ fontSize: 13, fontWeight: 700, color: C.classicGold, whiteSpace: 'nowrap' }}>
        You <PopNumber value={score} /> / {target}
      </span>
    </div>
  );
}
