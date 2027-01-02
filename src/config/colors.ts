/** D-015 • Master Design. Keep every application colour here. */
export const C = {
  ground: { brand: '#FFF4B8', classic: '#1E48B8' },
  surface: { brand: '#1E2A44', classic: '#0D2A6C' },
  ink: { brand: '#1E2A44', classic: '#FFFDF0' },
  inkOnSurface: { brand: '#FFF4B8', classic: '#FFFDF0' },
  muted: { brand: '#4A5470', classic: '#E6EDFF' },
  accent: { brand: '#1E5BD8', classic: '#FFC53A' },
  line: { brand: '#6B7390', classic: '#96B5FF' },
  stackUpper: '#FF8A2A',
  stackLower: '#1E5BD8',
  classicGold: '#FFC53A',
  classicTable: '#0C286A',
  tableCenter: '#173F9D',
  tile: '#143883',
  message: '#102D70',
  tray: '#123687',
  ghost: '#C4D9FF',
  turn: '#091C49',
  onGold: '#17274B',
  classicSheet: '#101F43',
  classicSheetDeep: '#091C49',
  classicSheetInk: '#FFFBEE',
  classicSheetMuted: '#EBF3FF',
  classicSheetLine: '#96B5FF',
  classicSheetGlow: '#FFC53A40',
  dim: '#071B42D9',
  cardFace: '#FFF6D8',
  cardRing: '#FFC53A',
  suitDark: '#10234A',
  suitRed: '#C91F34',
  bot: { beginner: '#6AF2D5', intermediate: '#FF93B6', advanced: '#FFAD55', expert: '#DCB2FF' },
  botSheet: { beginner: '#06665B', intermediate: '#A42759', advanced: '#9A4005', expert: '#6C319C' },
  results: {
    human: '#184DBB', trim: '#FFF3B4', stripe: '#245BE0', row: '#FFFDF0', text: '#1B2844',
    ground: '#181818', ray: '#48433B', stage: '#38342C', ink: '#0E0D0B', ivory: '#FFF5DA',
    gold: '#FFCF65', buttonStart: '#FFD265', buttonMid: '#FFF1B3', buttonEnd: '#FFC143', step: '#131314',
  },
} as const;

export const SHADOWS = {
  cardFull: '0 18px 40px #08153977',
  cardHand: '0 6px 8px #08153977',
  cardTable: '0 4px 5px #08153950',
  bubble: '0 6px 14px #08153977',
} as const;

/** A colour at an alpha, as an eight-digit hex: alpha(C.ink.classic, 0.5). */
export function alpha(hex: string, a: number): string {
  return hex + Math.round(a * 255).toString(16).padStart(2, '0');
}
