import { type ReactNode, type RefObject } from 'react';
import type { Card } from '../../engine/types';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { CardComponent } from '../Card';
import { FlyingCard, Ghost, LandingCard, type Flight } from './pieces';
import type { Point } from './moments';
import { type BoardLayout, DECK_RAIL, tableFit, TRAY_HEIGHT } from './tableFit';

/** Cards flying off the table to whoever took it (TT1). */
export interface TableFlight {
  cards: readonly Card[];
  flightFor: (index: number, count: number) => Flight;
}

/** The last cards landing on the table (RULES.md Law 6): which, from where, how far apart. */
export interface TableLanding {
  ids: readonly string[];
  from: () => Point | null;
  step: number;
}

export function TableZone({ cards, ghosts, ghostFade, shaded, deckCount, railRef, board, trayOpen, highlighted, draggable, landing, flight, onTap, onDragMove, onDragEnd, zoneRef, children }: {
  cards: readonly Card[];
  /** Staged cards by id, with the ghost's label where each came from. */
  ghosts: ReadonlyMap<string, string>;
  /** Seconds the ghosts take to fade away (YC1), or none. */
  ghostFade?: number;
  /** Table cards no combo could use while you build. */
  shaded: ReadonlySet<string>;
  deckCount: number;
  railRef: RefObject<HTMLDivElement | null>;
  board: BoardLayout;
  trayOpen: boolean;
  highlighted: boolean;
  draggable: boolean;
  landing?: TableLanding | null;
  /** When set, these cards are shown flying away in place of `cards`. */
  flight?: TableFlight | null;
  onTap: (card: Card) => void;
  onDragMove: (card: Card, point: Point) => void;
  onDragEnd: (card: Card, point: Point) => void;
  zoneRef: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}) {
  const shown = flight ? flight.cards : cards;
  const { columns, cardWidth, cardHeight, hitWidth, hitHeight, gapX, gapY } = tableFit(shown.length, board);
  const face = { width: cardWidth, height: cardHeight };
  const rows = Math.ceil(shown.length / columns);
  const pileHeight = rows * hitHeight + Math.max(0, rows - 1) * gapY;
  // Leave room for the tray below the grid. The spacer shrinks if a long
  // last-hand message needs the space. Staging never repacks a row.
  const reserve = trayOpen ? 0 : TRAY_HEIGHT + board.gap + board.openHand.height - board.hand.height;
  const lowerMargin = Math.max(0, (board.buildTable - DECK_RAIL - 2 - pileHeight) / 2);

  return (
    <div ref={zoneRef} style={{
      position: 'relative', flex: '1 1 0', minHeight: 0,
      background: `radial-gradient(ellipse, ${C.tableCenter}, ${C.classicTable})`,
      border: `1px solid ${C.classicGold}`, outline: highlighted ? `1px solid ${C.classicGold}` : undefined, borderRadius: 10,
      display: 'flex', flexDirection: 'column',
    }}>
      <div ref={railRef} style={{ display: 'flex', flexShrink: 0, alignItems: 'center', padding: '2px 8px 0', height: DECK_RAIL, gap: 4 }}>
        <span style={{
          padding: '3px 8px', borderRadius: 999, border: `1px solid ${C.line.classic}`,
          fontFamily: FONTS.sans, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.2, color: C.ink.classic,
        }}>
          DECK {deckCount}
        </span>
        {children}
      </div>
      <div style={{
        marginTop: 'auto', flexShrink: 0, display: 'grid', justifyContent: 'center', placeItems: 'center',
        gridTemplateColumns: `repeat(${columns}, ${hitWidth}px)`, gridAutoRows: hitHeight,
        gap: `${gapY}px ${gapX}px`, position: 'relative', zIndex: 1,
      }}>
        {shown.map((card, i) => {
          if (flight) {
            return (
              <FlyingCard key={card.id} flight={flight.flightFor(i, shown.length)}>
                <CardComponent card={card} size="table" {...face} />
              </FlyingCard>
            );
          }
          const ghost = ghosts.get(card.id);
          if (ghost !== undefined) {
            return <Ghost key={card.id} w={cardWidth} h={cardHeight} radius={6} label={ghost} fontSize={11} twoLines fade={ghostFade} />;
          }
          const landingIndex = landing ? landing.ids.indexOf(card.id) : -1;
          if (landing && landingIndex >= 0) {
            return (
              <LandingCard key={card.id} from={landing.from} delay={landingIndex * landing.step}>
                <CardComponent card={card} size="table" {...face} />
              </LandingCard>
            );
          }
          return (
            <CardComponent key={card.id} card={card} size="table" {...face} hitWidth={hitWidth} hitHeight={hitHeight}
              disabled={shaded.has(card.id)}
              draggable={draggable}
              onTap={() => onTap(card)}
              onDragMove={(pt) => onDragMove(card, pt)}
              onDragEnd={(pt) => onDragEnd(card, pt)}
            />
          );
        })}
      </div>
      <div aria-hidden="true" style={{ height: reserve + lowerMargin, minHeight: 0 }} />
    </div>
  );
}
