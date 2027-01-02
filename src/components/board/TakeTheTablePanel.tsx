import type { Card } from '../../engine/types';
import { cardLabel, cardPoints } from '../../game/useGameController';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { pointsBreakdown, takeTheTableSentence, worthWords } from './words';

/** The Take the Table panel (GB2 phone B, RULES.md Law 15): in the last hand,
 *  who is in line to take the table, what it is worth, and the points by
 *  card. Its edge and label take the colour of the player in line: gold for
 *  you, an opponent's colour for an opponent. */
export function TakeTheTablePanel({ colour, count, points }: { colour: string; count: number; points: number }) {
  return (
    <div style={{
      height: 42, padding: '0 8px', background: C.turn, color: colour,
      border: `1px solid ${colour}`, borderLeftWidth: 4, borderRadius: 10,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      fontFamily: FONTS.sans, fontSize: 'clamp(12px, 3.3vw, 13px)', fontWeight: 700,
    }}>
      <span style={{ letterSpacing: '.06em' }}>TAKE THE TABLE</span>
      <span>{worthWords(count, points)}</span>
    </div>
  );
}

// Use the space freed by the closed tray. A variable-height panel above
// the table would shift cards under the player's finger on the first tap.
export function TakeTheTableDetails({ inLine, colour, others, cards }: {
  inLine: string;
  colour: string;
  /** The other two players' names, in turn order from the current player. */
  others: readonly string[];
  cards: readonly Card[];
}) {
  return (
    <div style={{
      padding: '5px 8px', background: C.turn, color: C.ink.classic,
      border: `1px solid ${colour}`, borderLeftWidth: 4, borderRadius: 10, display: 'grid', gap: 4,
      fontFamily: FONTS.sans, fontSize: 'clamp(11px, 3.2vw, 13px)', lineHeight: 1.15,
    }}>
      <div>{takeTheTableSentence(inLine, others)}</div>
      {cards.length > 0 && (cards.length > 12
        ? <div style={{ color: C.muted.classic, fontWeight: 700 }}>{pointsBreakdown(cards)}</div>
        : <div style={{
          display: 'grid', gridTemplateColumns: `repeat(${Math.min(cards.length, 6)}, auto)`,
          justifyContent: 'space-between', rowGap: 2, color: C.muted.classic, fontSize: 'clamp(11px, 3.2vw, 13px)', fontWeight: 700,
        }}>
          {cards.map(card => <span key={card.id} style={{ whiteSpace: 'nowrap' }}>{cardLabel(card)} +{cardPoints(card)}</span>)}
        </div>
      )}
    </div>
  );
}
