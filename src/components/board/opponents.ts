import type { Difficulty, GameState } from '../../engine/types';
import { C } from '../../config/colors';
import { opponentName } from '../../game/useGameController';

// Identity follows personality, independent of seating and ranking.
export const BOT_COLOURS: Record<Difficulty, string> = C.bot;
export const BOT_SHEET_COLOURS: Record<Difficulty, string> = C.botSheet;

export interface Seat {
  /** The name on the seat; when both seats hold one personality, with its seat number. */
  name: string;
  colour: string;
}

export function seatOf(state: GameState, player: 1 | 2): Seat {
  const difficulty = player === 1 ? state.settings.bot1Personality : state.settings.bot2Personality;
  const same = state.settings.bot1Personality === state.settings.bot2Personality;
  const name = opponentName(state, player);
  return { name: same ? `${name} · ${player}` : name, colour: BOT_COLOURS[difficulty] };
}
