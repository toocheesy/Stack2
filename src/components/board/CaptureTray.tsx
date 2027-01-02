import { motion, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type Ref, type CSSProperties, type RefObject } from 'react';
import type { Card, CaptureGroup, Combination, ComboSlot } from '../../engine/types';
import { C } from '../../config/colors';
import { FONTS } from '../../config/fonts';
import { MOMENTS, cardLabel, cardPoints } from '../../game/useGameController';
import { CardComponent } from '../Card';
import { Fade, FlyingCard, TextButton, type Flight } from './pieces';
import { centreOf, type Point } from './moments';
import { sourceTags } from './words';
import { TRAY_HEIGHT } from './tableFit';

// D-015 shares the well geometry between building, coaching and both capture animations.
const SLOT_KEYS: ComboSlot[] = ['base', 'combo1', 'combo2', 'combo3'];
const SLOT_LABELS: Record<ComboSlot, string> = { base: 'BASE', combo1: 'COMBO 1', combo2: 'COMBO 2', combo3: 'COMBO 3' };

type ComboKey = Exclude<ComboSlot, 'base'>;

interface BuildProps {
  mode: 'build';
  /** A short screen (ruling 99): tighter gaps. */
  compact?: boolean;
  build: Combination;
  baseSide: 'hand' | 'board' | null;
  valid: Record<ComboKey, boolean>;
  canSubmit: boolean;
  points: number;
  /** The tutorial's ghost: empty boxes and buttons that do nothing. */
  ghost: boolean;
  hoveredSlot: ComboSlot | null;
  onRemove: (cardId: string) => void;
  onReset: () => void;
  onSubmit: () => void;
  slotRefs: RefObject<(HTMLDivElement | null)[]>;
  /** Each slot's column, label included (TU2's HAND and TABLE step lights the first two). */
  columnRefs?: RefObject<HTMLDivElement | null>[];
  submitWrapRef: Ref<HTMLDivElement>;
  resetWrapRef: Ref<HTMLDivElement>;
}

interface ReplayProps {
  mode: 'replay';
  combination: Combination;
  name: string;
  colour: string;
  points: number;
  cards: Card[];
  /** Where the cards fly when the tray closes: the opponent's seat, from the tray's centre. */
  flyTo: Point | null;
}

/** YC1: your capture just made, flying from the tray to your race bar. */
interface CaptureProps {
  mode: 'capture';
  combination: Combination;
  baseSide: 'hand' | 'board' | null;
  points: number;
  /** Your race bar's centre, where the cards land. */
  barTarget: () => Point | null;
  /** Your score's centre, where the points drop. */
  scoreTarget: () => Point | null;
}

export type CaptureTrayProps = BuildProps | ReplayProps | CaptureProps;

/** YC1's cards: each hops out of the tray and flies to your bar, 60 ms after the one before. */
function CapturedCards({ cards, startIndex, count, target }: { cards: Card[]; startIndex: number; count: number; target: () => Point | null }) {
  const yc = MOMENTS.yourCapture;
  const o = cards.length > 1 ? Math.max(0, 29 - 32 / (cards.length - 1)) : 0;
  return (
    <div style={{ display: 'flex' }}>
      {cards.map((c, i) => {
        const index = startIndex + i;
        const flight: Flight = {
          target,
          delay: (yc.cardStep + index * yc.cardStep) / 1000,
          duration: yc.cardFlight / 1000,
          hop: 8,
          grow: 1.06,
          shrink: 0.5,
          rotate: (index - (count - 1) / 2) * 8,
          calmDuration: yc.calm.out / 1000,
        };
        return (
          <div key={c.id} style={{ marginLeft: i > 0 ? -o : 0, position: 'relative', zIndex: i }}>
            <FlyingCard flight={flight}><CardComponent card={c} size="slot" /></FlyingCard>
          </div>
        );
      })}
    </div>
  );
}

/** YC1's "+20": pops up big and gold where the tray was (80 to 720 ms), holds,
 *  then drops into your score and fades. Under reduce-motion it fades in and
 *  out in place (150 to 750 ms). */
function PointsPop({ points, target }: { points: number; target: () => Point | null }) {
  const calm = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [delta, setDelta] = useState<Point | null>(null);

  useLayoutEffect(() => {
    const from = centreOf(ref.current);
    const to = target();
    setDelta(from && to ? { x: to.x - from.x, y: to.y - from.y } : { x: 0, y: 0 });
    // Measured once, as the pop appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 7 }}>
      <motion.span
        ref={ref}
        initial={{ opacity: 0, scale: calm ? 1 : 0.6 }}
        animate={delta
          ? (calm
            ? { opacity: [0, 1, 1, 0] }
            : { opacity: [0, 1, 1, 1, 0], scale: [0.6, 1.08, 1, 1, 0.4], x: [0, 0, 0, 0, delta.x], y: [0, 0, 0, 0, delta.y] })
          : undefined}
        transition={calm
          ? { duration: 0.6, delay: 0.15, ease: 'linear', times: [0, 0.3, 0.7, 1] }
          : { duration: 0.64, delay: 0.08, ease: [0.5, 0, 0.2, 1], times: [0, 0.25, 0.4, 0.8, 1] }}
        style={{ fontFamily: FONTS.display, fontWeight: 400, fontSize: 44, lineHeight: 1, color: C.classicGold, display: 'inline-block' }}
      >
        +{points}
      </motion.span>
    </div>
  );
}

const columns: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 5,
  fontFamily: FONTS.sans, fontWeight: 700, fontSize: 11, lineHeight: '13px', textAlign: 'center',
};
const well: CSSProperties = {
  width: '100%', height: 62, marginTop: 4, borderRadius: 7, boxSizing: 'border-box', padding: 0,
  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
  font: 'inherit', color: C.ink.classic, letterSpacing: 0, background: C.tray,
};
const tag: CSSProperties = { fontSize: 11, lineHeight: '12px', letterSpacing: '-0.5px', whiteSpace: 'nowrap' };

function groupsAt(combination: Combination, key: ComboSlot, side: BuildProps['baseSide']): CaptureGroup[] {
  if (key !== 'base') return combination[key];
  return combination.base ? [{ card: combination.base, source: side ?? 'hand' }] : [];
}

function Replay({ combination, name, colour, points, flyTo }: ReplayProps) {
  const calm = useReducedMotion();
  const exit = flyTo && !calm ? { x: flyTo.x, y: flyTo.y, scale: 0.4, opacity: 0 } : { opacity: 0 };
  const [narrow, setNarrow] = useState(() => window.innerWidth <= 345);
  useLayoutEffect(() => {
    const resize = () => setNarrow(window.innerWidth <= 345);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return (
    <div role="group" aria-label="Opponent capture" style={{ height: TRAY_HEIGHT, fontFamily: FONTS.sans, color: colour }}>
      <div style={{
        display: 'inline-block', background: C.turn, borderRadius: 5, padding: '0 7px',
        fontSize: 11, fontWeight: 700, lineHeight: '20px', letterSpacing: '0.08em',
      }}>{name.toUpperCase()}'S CAPTURE · +{points}</div>
      <div style={{ ...columns, marginTop: 6 }}>
        {SLOT_KEYS.map((key) => {
          const groups = groupsAt(combination, key, 'hand');
          const long = groups.length > 2;
          return (
            <div key={key}>
              <div style={{ background: C.turn, borderRadius: 4 }}>{SLOT_LABELS[key]}</div>
              <div style={{ ...well, border: `1px ${groups.length ? 'solid' : 'dashed'} ${colour}`, background: C.turn }}>
                {groups.length === 0 ? '—' : (
                  <>
                    <div style={{
                      display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center',
                      gap: long ? '1px 3px' : 4, width: '100%', height: 40,
                    }}>
                      {groups.map(({ card }) => (
                        <motion.div key={card.id} exit={exit} transition={{ duration: 0.45, ease: 'easeIn' }}>
                          {long ? <span style={{ whiteSpace: 'nowrap' }}>{card.rank}<b style={{ color: C.classicGold }}>+{cardPoints(card)}</b></span>
                            : <CardComponent card={card} size="slot" width={narrow ? 26 : 29} height={narrow ? 36 : 40} />}
                        </motion.div>
                      ))}
                    </div>
                    <div style={tag}>
                      {key === 'base' ? 'Hand' : 'Table'}
                      {!long && groups.map(({ card }) => <span key={card.id}> +{cardPoints(card)}</span>)}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Faces({ groups }: { groups: CaptureGroup[] }) {
  if (groups.length > 2) {
    // A legal sum can use seven cards (four aces and three twos).
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '100%', fontSize: 12 }}>
        {groups.length > 7 ? groups.length + ' cards' : groups.map(({ card }, i) => (
          <span key={card.id}>{i ? '+' : ''}{card.rank}</span>
        ))}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {groups.map(({ card }) => <CardComponent key={card.id} card={card} size="slot" />)}
    </div>
  );
}

function Sources({ groups }: { groups: CaptureGroup[] }) {
  const labels = sourceTags(groups);
  return <div style={tag}>{labels.length === 2 ? 'Hand + table' : labels[0]?.label}</div>;
}

/** Inspect without resizing the table or moving drag targets. An incomplete
 *  build can contain more than a legal combo, so allow a second row. */
function Inspect({ groups, onRemove }: { groups: CaptureGroup[]; onRemove(id: string): void }) {
  return (
    <div style={{
      position: 'absolute', bottom: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 8, padding: '6px 3px',
      borderRadius: 10, border: `1px solid ${C.classicGold}`, background: C.turn, display: 'flex',
      flexWrap: 'wrap', gap: 4, justifyContent: 'center',
    }}>
      {groups.map(({ card, source }) => (
        <button type="button" key={card.id} aria-label={`Remove ${cardLabel(card)} from ${source === 'board' ? 'table' : 'hand'}`}
          onClick={() => onRemove(card.id)}
          style={{
            display: 'grid', justifyItems: 'center', width: 44, padding: '2px 0', gap: 4, cursor: 'pointer',
            background: 'transparent', color: C.ink.classic, border: 0, fontFamily: FONTS.sans, fontSize: 11,
          }}>
          <CardComponent card={card} size="slot" />
          {source === 'hand' ? 'HAND' : 'TABLE'}
        </button>
      ))}
    </div>
  );
}

function PlayerTray(props: BuildProps | CaptureProps) {
  const [opened, setOpened] = useState<ComboKey | null>(null);
  const build = props.mode === 'build' ? props : null;
  const capture = props.mode === 'capture' ? props : null;
  const combination = props.mode === 'build' ? props.build : props.combination;
  const fade = MOMENTS.yourCapture.chromeOut / 1000;
  const groups = SLOT_KEYS.map((key) => groupsAt(combination, key, props.baseSide));
  const count = groups.reduce((n, cards) => n + cards.length, 0);
  const inspecting = opened && build && !build.ghost && combination[opened].length > 0 ? opened : null;
  const remove = (id: string) => {
    setOpened(null);
    build?.onRemove(id);
  };

  return (
    <div role="group" aria-label="Your capture" style={{ position: 'relative', height: TRAY_HEIGHT }}>
      {inspecting && <Inspect groups={combination[inspecting]} onRemove={remove} />}
      <div style={columns}>
        {SLOT_KEYS.map((key, i) => {
          const staged = groups[i];
          const filled = staged.length > 0;
          const selected = build?.hoveredSlot === key || inspecting === key;
          const tick = key !== 'base' && filled && (capture || build?.valid[key]);
          const edge = selected || filled ? C.classicGold : C.ghost;
          const label = SLOT_LABELS[key];
          return (
            <div key={key} ref={build?.columnRefs?.[i]} style={{ minWidth: 0 }}>
              <Fade out={!!capture} duration={fade} style={{ height: 13, whiteSpace: 'nowrap', color: selected ? C.classicGold : C.ink.classic }}>
                {label}{tick ? ' ✓' : ''}
              </Fade>
              <div ref={(el) => { if (build) build.slotRefs.current[i] = el; }} style={{ position: 'relative' }}>
                {capture ? (
                  <div style={{ ...well, background: 'transparent', position: 'relative' }}>
                    <Fade out duration={fade} style={{ position: 'absolute', inset: 0, background: C.tray, borderRadius: 7, border: `1px solid ${edge}` }} />
                    {filled && (
                      <>
                        <CapturedCards cards={staged.map((g) => g.card)} startIndex={groups.slice(0, i).reduce((n, a) => n + a.length, 0)} count={count} target={capture.barTarget} />
                        <Fade out duration={fade}><Sources groups={staged} /></Fade>
                      </>
                    )}
                  </div>
                ) : (
                  <button type="button" disabled={!filled || build?.ghost} aria-label={key === 'base' ? (filled ? 'Remove base' : 'Base') : label}
                    aria-expanded={key === 'base' || !filled ? undefined : inspecting === key}
                    onClick={() => {
                      if (key === 'base') remove(staged[0].card.id);
                      else setOpened(inspecting === key ? null : key);
                    }}
                    style={{
                      ...well, border: `1px ${filled ? 'solid' : 'dashed'} ${edge}`,
                      outline: selected ? `1px solid ${edge}` : undefined, cursor: filled ? 'pointer' : 'default',
                      background: selected ? C.turn : C.tray, opacity: 1,
                    }}>
                    {filled ? <><Faces groups={staged} /><Sources groups={staged} /></> : !combination.base || build?.ghost ? 'Empty' : 'Optional'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Fade out={!!capture} duration={fade} style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
        <TextButton label="RESET" onClick={() => { setOpened(null); build?.onReset(); }} disabled={!build || build.ghost} wrapRef={build?.resetWrapRef} />
        <div style={{ flex: 1, textAlign: 'center', fontFamily: FONTS.sans, fontSize: 13, fontWeight: 700, color: C.ink.classic }}>
          {!build?.ghost && combination.base ? `+${props.points} so far` : ''}
        </div>
        <TextButton label="SUBMIT" primary wide onClick={() => build?.onSubmit()} disabled={!!build && (build.ghost || !build.canSubmit)} wrapRef={build?.submitWrapRef} />
      </Fade>
      {capture && <PointsPop points={capture.points} target={capture.scoreTarget} />}
    </div>
  );
}

export function CaptureTray(props: CaptureTrayProps) {
  return props.mode === 'replay' ? <Replay {...props} /> : <PlayerTray {...props} />;
}
