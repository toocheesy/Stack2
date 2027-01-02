import { motion, useMotionValue, useTransform } from 'motion/react';
import type { Card as CardData } from '../engine/types';
import type { CSSProperties } from 'react';
import { C, SHADOWS, alpha } from '../config/colors';
import { FONTS } from '../config/fonts';
import { getTransition } from '../config/motion';

export type CardSize = 'full' | 'hand' | 'table' | 'slot';
export const HAND_CARD_W = 72;
export const TABLE_CARD_W = 54;

const GEOMETRY = {
  full: { w: 180, h: 252, radius: 20, ring: 5, shadow: SHADOWS.cardFull },
  hand: { w: HAND_CARD_W, h: 100, radius: 9, ring: 2.5, shadow: SHADOWS.cardHand },
  table: { w: TABLE_CARD_W, h: 76, radius: 6, ring: 2, shadow: SHADOWS.cardTable },
  slot: { w: 29, h: 40, radius: 4, ring: 1, shadow: null },
};

const MAX_TILT_DEG = 18;
const SELECTED_LIFT = 14;
const SELECTED_OUTLINE = 2;

export interface CardProps {
  card: CardData;
  size: CardSize;
  scale?: number;
  width?: number | string;
  height?: number | string;
  hitWidth?: number;
  hitHeight?: number;
  insetRank?: boolean;
  selected?: boolean;
  disabled?: boolean;
  draggable?: boolean;
  onTap?: () => void;
  onDragEnd?: (point: { x: number; y: number }) => void;
  onDragMove?: (point: { x: number; y: number }) => void;
}

const [hearts, diamonds, spades, clubs] = ['M50 91C42 79 4 60 4 30C4 1 38 -1 50 20C62 -1 96 1 96 30C96 60 58 79 50 91','M50 2L92 50L50 98L8 50Z','M50 2C43 17 4 35 4 59C4 82 32 88 46 69Q45 85 31 95H69Q55 85 54 69C68 88 96 82 96 59C96 35 57 17 50 2Z','M35 41A21 21 0 1 1 65 41A22 22 0 1 1 55 68Q55 87 70 96H30Q45 87 45 68A22 22 0 1 1 35 41Z'];
const PIPS = { hearts, diamonds, spades, clubs };

export function CardComponent({
  card, size, scale = 1, selected, disabled, width, height, hitWidth, hitHeight, insetRank,
  draggable, onTap, onDragEnd, onDragMove,
}: CardProps) {
  const g = GEOMETRY[size];
  const w = width ?? g.w * scale;
  const h = height ?? g.h * scale;
  const s = typeof w === 'number' ? Math.min(1, w / g.w) : 1;
  // Above twelve cards, a row may be too short for a vertical face.
  // Use its horizontal space for a readable rank and the same diagonal seam.
  const compact = size === 'table' && typeof h === 'number' && h < 32 && typeof w === 'number';
  const ring = compact ? 1 : g.ring * s;
  const ink = card.suit === 'hearts' || card.suit === 'diamonds' ? C.suitRed : C.suitDark;
  const ten = card.rank === '10';
  const label = card.rank + ' of ' + card.suit;
  const wrapStyle: CSSProperties = {
    position: 'relative', width: w, height: h, borderRadius: g.radius * s,
    touchAction: 'none', flexShrink: 0, zIndex: 1,
    cursor: draggable ? 'grab' : disabled ? 'default' : onTap ? 'pointer' : undefined,
    outline: selected ? `${SELECTED_OUTLINE}px solid ${C.ink.classic}` : undefined,
    outlineOffset: selected ? ring + 2 : undefined,
  };
  const body = (
    <>
      {(hitWidth || hitHeight) && <span aria-hidden="true" style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: hitWidth ?? '100%', height: hitHeight ?? '100%',
      }} />}
      <svg data-card-size={size} role="img" aria-label={label} viewBox={compact ? `0 0 ${w} ${h}` : "0 0 72 100"} preserveAspectRatio="none"
        width="100%" height="100%" style={{
          display: 'block', borderRadius: 'inherit', background: C.cardFace, pointerEvents: 'none',
          boxShadow: [`0 0 0 ${ring}px ${C.cardRing}`, g.shadow].filter(Boolean).join(', '),
        }}>
        {compact ? (
          <>
            <path d={`M15 ${h} L22 0 H${w} V${h}Z`} fill={ink} />
            <text x={9} y={h/2+4} textAnchor="middle" fill={ink} style={{fontFamily:FONTS.display, fontSize:11, fontWeight:400}}>{card.rank}</text>
            <path transform={`translate(${w-13} ${h/2-5}) scale(.10)`} d={PIPS[card.suit]} fill={C.cardFace} />
            <path d={`M15 ${h} L22 0`} stroke={C.suitDark} strokeWidth={2} />
            <path d={`M15 ${h} L22 0`} stroke={C.cardRing} />
          </>
        ) : <>
        <path d="M0 74L72 56V100H0Z" fill={ink} />
        <text textAnchor="middle" x={insetRank ? 17 : ten ? 31 : 25} y={insetRank ? 39 : 44}
          fill={ink} style={{fontFamily: FONTS.display, fontSize: insetRank ? 32 : ten ? 44 : 50,
            fontWeight: 400, letterSpacing: ten ? '-1.6px' : 0}}>{card.rank}</text>
        <path transform={insetRank ? 'translate(4.5 70.5) scale(.25)' : 'translate(34.5 63.5) scale(.31)'}
          d={PIPS[card.suit]} fill={C.cardFace} />
        <path d="M0 74L72 56" stroke={C.suitDark} strokeWidth="3.1" />
        <path d="M0 74L72 56" stroke={C.cardRing} strokeWidth="1.6" />
        </>}
      </svg>
      {disabled && <div aria-hidden="true" style={{
        position: 'absolute', inset: -ring, borderRadius: g.radius * s + ring,
        background: alpha(C.classicTable, 0.4), pointerEvents: 'none',
      }} />}
    </>
  );
  const lift = selected ? -SELECTED_LIFT * s : 0;
  if (draggable) {
    return (
      <DraggableWrapper
        lift={lift}
        onTap={onTap}
        onDragEnd={onDragEnd}
        onDragMove={onDragMove}
        style={wrapStyle}
      >
        {body}
      </DraggableWrapper>
    );
  }

  return (
    <motion.div
      animate={{ y: lift }}
      transition={getTransition('snappy')}
      onTap={onTap}
      style={wrapStyle}
    >
      {body}
    </motion.div>
  );
}

function DraggableWrapper({
  lift, children, onTap, onDragEnd, onDragMove, style,
}: {
  lift: number;
  children: React.ReactNode;
  onTap?: () => void;
  onDragEnd?: (point: { x: number; y: number }) => void;
  onDragMove?: (point: { x: number; y: number }) => void;
  style: CSSProperties;
}) {
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-200, 0, 200], [-MAX_TILT_DEG, 0, MAX_TILT_DEG]);

  return (
    <motion.div
      drag
      dragSnapToOrigin
      style={{ ...style, x: dragX, rotate }}
      animate={{ y: lift, scale: 1 }}
      whileDrag={{ scale: 1.05, y: -8, zIndex: 100 }}
      transition={getTransition('snappy')}
      onTap={onTap}
      onDrag={(_e, info) => onDragMove?.(info.point)}
      onDragEnd={(_e, info) => onDragEnd?.(info.point)}
    >
      {children}
    </motion.div>
  );
}
