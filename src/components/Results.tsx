import type { CaptureRecord } from '../engine/types';
import { captureLine } from './board/words';
import { CardComponent } from './Card';
import { HouseAce, Portrait } from './Identity';
import './results.css';

export function ResultAvatar({ name, size }: { name: string; size: number }) {
  return name === 'You' ? <HouseAce size={size} /> : <Portrait name={name} size={size} />;
}

// A comma separates repeated matches, a plus joins a sum. Each combo
// stays together if a long equation needs to wrap.
export function CaptureEquation({ best }: { best: CaptureRecord }) {
  return <span role="math" aria-label={captureLine(best)}>{best.baseCard.rank} = {best.combos.map((combo, i) => (
    <span key={i}>{i > 0 && ' & '}<span style={{ whiteSpace: 'nowrap' }}>
      {combo.map(card => card.rank).join(combo[0]?.rank === best.baseCard.rank ? ',' : '+')}
    </span></span>
  ))}</span>;
}

// One grid track per gap. The last track is a whole card. This keeps
// the outer edges inside the available width even on a 14-card capture.
export function CaptureCards({ best, fan = false }: { best: CaptureRecord; fan?: boolean }) {
  // Long round captures occupy two staggered rows, leaving the ranks in view.
  const columns = !fan && best.cards.length > 6 ? Math.ceil(best.cards.length / 2) : best.cards.length;
  const gaps = columns - 1;
  // Leave at least 56% of the next card's width between ranks, even on a narrow phone.
  const fanCap = 75 / (1 + gaps * 0.56);
  const tracks = gaps ? 'repeat(' + gaps + ', minmax(0, var(--step))) ' : '';
  return (
    <div className={fan ? 'result-fan' : 'result-stack'} style={{ gridTemplateColumns: tracks + 'var(--card)', ...(fan && { '--fan-cap': `${fanCap}cqw` }) }}
      role="img" aria-label={best.cards.map(c => c.rank + ' of ' + c.suit).join(', ')}>
      {best.cards.map((card, i) => {
        const offset = gaps ? (2 * i - gaps) / gaps : 0;
        return (
          <div key={card.id} style={fan ? { transform: `translateY(${offset ** 2 * 16}%) rotate(${offset * 15}deg)` } : undefined}>
            <CardComponent card={card} size={fan ? 'hand' : 'slot'} width="var(--card)"
              height="calc(var(--card) * 1.39)" insetRank={i % columns < gaps && i < best.cards.length - 1} />
          </div>
        );
      })}
    </div>
  );
}
