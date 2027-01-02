// The table reserves this same space for player builds and opponent replays.
export const TRAY_HEIGHT = 127;

/** D-015 uses usable board dimensions, not device or display dimensions. */
function clamp(low: number, value: number, high: number) {
  return Math.max(low, Math.min(value, high));
}

export function boardLayout(width: number, height: number) {
  const hand = {
    width: Math.min(.195 * width, 76, .107 * height),
    height: Math.min(.27 * width, 105, .148 * height),
  };
  const openHand = {
    width: Math.min(hand.width, clamp(45, .15 * height - 40, 76)),
    height: Math.min(hand.height, clamp(62, .21 * height - 56, 105)),
  };
  const padX = clamp(8, .1 * width - 24, 14);
  const padY = clamp(5, .0625 * height - 30, 9);
  const seatHeight = clamp(54, .25 * height - 88, 90);
  const gap = clamp(3, .024 * height - 10.9, 7);
  // Top bar, seats, two lines for move feedback, tray, race bar, hand.
  // Plan for the open tray even while closed, keeping hit targets stable.
  const buildTable = height - 2 * padY - 6 * gap - 44 - seatHeight - 42 - TRAY_HEIGHT - 28 - openHand.height;
  return { width, height, hand, openHand, padX, padY, seatHeight, gap, buildTable };
}

export type BoardLayout = ReturnType<typeof boardLayout>;

export const DECK_RAIL = 27;

/** D-015. Always fit the original count including staged placeholders.
 * Above twelve keep six columns and reduce hit height only once all the
 * available space has been used (TC exception, 2027-01-01). */
export function tableFit(count: number, board: BoardLayout) {
  const { width, height, buildTable, padX } = board;
  const columns = clamp(1, count, 6);
  const rows = Math.ceil(count / columns);
  const available = Math.floor(buildTable - DECK_RAIL - 8);
  const packed = count > 5;
  const face = packed
    ? Math.min(50, Math.max(40, Math.floor((width - 64) / 6)), Math.max(43, .2 * (height - 553) + 43))
    : Math.min(64, Math.floor(.17 * width));
  const gapY = count > 12 ? clamp(0, Math.floor((available - rows * 44) / (rows - 1)), 6) : 6;
  const rowRoom = count > 12 ? Math.floor((available - (rows - 1) * gapY) / rows) : Infinity;
  const cardHeight = Math.min(face * (packed ? 1.4 : 89 / 64), rowRoom - 3);
  // Use spare horizontal room to keep the rank and suit legible in
  // nine short rows. The compact face has its own horizontal artwork.
  const cardWidth = count > 12 ? Math.max(36, cardHeight / 1.4) : face;
  const hitWidth = Math.max(44, cardWidth);
  const hitHeight = Math.min(rowRoom, Math.max(44, cardHeight));
  const gapX = clamp(0, Math.floor((width - 2 * padX - 10 - hitWidth * columns) / Math.max(1, columns - 1)), packed ? 7 : 10);
  return { columns, cardWidth, cardHeight, hitWidth, hitHeight, gapX, gapY };
}
