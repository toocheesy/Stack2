import type { Ref } from 'react';
import type { Card } from '../../engine/types';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { CardComponent } from '../Card';
import { Ghost } from './pieces';
import type { Point } from './moments';

export function HandRow({ cards, ghosts, ghostFade, draggable, emptyWords, size, onTap, onDragMove, onDragEnd, rowRef }: {
  cards: readonly Card[];
  ghosts: ReadonlyMap<string, string>;
  /** Seconds the ghosts take to fade away (YC1), or none. */
  ghostFade?: number;
  draggable: boolean;
  /** Show "No cards left this hand" when the hand is empty. */
  emptyWords: boolean;
  size: { width: number; height: number };
  onTap: (card: Card) => void;
  onDragMove: (card: Card, point: Point) => void;
  onDragEnd: (card: Card, point: Point) => void;
  rowRef: Ref<HTMLDivElement>;
}) {
  const { width, height } = size;
  return (
    <div ref={rowRef} style={{
      display: 'flex', justifyContent: cards.length < 4 ? 'center' : 'space-between', gap: cards.length < 4 ? 12 : 0,
      alignItems: 'center', padding: '0 3px',
      height, flexShrink: 0, position: 'relative', zIndex: 20,
    }}>
      {cards.length === 0 && emptyWords && (
        <span style={{ marginInline: 'auto', fontFamily: FONTS.sans, fontSize: 13, color: C.muted.classic }}>No cards left this hand</span>
      )}
      {cards.map((card) => {
        const ghost = ghosts.get(card.id);
        if (ghost !== undefined) return <Ghost key={card.id} w={width} h={height} radius={7} label={ghost} fontSize={11} twoLines fade={ghostFade} />;
        return (
          <CardComponent key={card.id} card={card} size="hand" width={width} height={height}
            draggable={draggable}
            onTap={() => onTap(card)}
            onDragMove={(pt) => onDragMove(card, pt)}
            onDragEnd={(pt) => onDragEnd(card, pt)}
          />
        );
      })}
    </div>
  );
}
