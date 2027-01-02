import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { Portrait } from '../Identity';
import { PopNumber, RaceBar } from './pieces';

/** A single fixed-height seat. The compact count uses the corner of the
 * portrait row so toggling the card backs never changes the table height. */
export function OpponentSeat({ name, colour, score, target, cardsHeld, thinking, active, seatRef, height, narrow }: {
  name: string;
  colour: string;
  score: number;
  target: number;
  cardsHeld: number;
  thinking: boolean;
  active: boolean;
  height: number;
  narrow: boolean;
  seatRef: (el: HTMLDivElement | null) => void;
}) {
  const held = Math.max(0, cardsHeld);
  const compact = height < 83 || narrow;
  const count = held + (held === 1 ? ' CARD' : ' CARDS');
  return (
    <div ref={seatRef} style={{
      flex: 1, minWidth: 0, height, position: 'relative', justifyContent: 'center', padding: narrow ? '4px 5px' : '4px 8px',
      background: C.surface.classic, color: colour, border: `1px solid ${colour}`, boxShadow: active ? `inset 0 0 0 1px ${colour}` : undefined,
      borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 4, fontFamily: FONTS.sans,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: narrow ? 4 : 7 }}>
        <Portrait name={name} size={compact ? 31 : 40} />
        <div style={{ display: 'grid', lineHeight: 1.07 }}>
          <span style={{ fontFamily: FONTS.display, fontSize: narrow ? 16 : 19, whiteSpace: 'nowrap' }}>{name}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.ink.classic, whiteSpace: 'nowrap' }}><PopNumber value={score} /> / {target}</span>
        </div>
      </div>
      <div style={compact ? {
        position: 'absolute', top: 6, right: 5, width: 16, height: 20, textAlign: 'center', fontSize: 11,
        border: `1px solid ${colour}`, borderRadius: 3, lineHeight: '19px', fontWeight: 700, color: C.ink.classic,
      } : { display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, height: 14 }}>
        {!compact && Array.from({ length: held }, (_, i) => (
          <div key={i} style={{ width: 10, height: 14, borderRadius: 3, border: `1px solid ${colour}` }} />
        ))}
        <span aria-label={count} style={{ fontWeight: 700, color: C.ink.classic }}>{compact || thinking ? held : count}</span>
        {thinking && <span style={compact ? { position: 'absolute', width: 1, height: 1, overflow: 'hidden' } : { fontWeight: 700, whiteSpace: 'nowrap' }}>THINKING ···</span>}
      </div>
      <div style={{ display: 'flex' }}>
        <RaceBar height={5} value={score} max={target} colour={colour} />
      </div>
    </div>
  );
}
