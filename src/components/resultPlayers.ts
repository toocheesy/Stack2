import type { Difficulty, PlayerIndex } from '../engine/types';
import { C } from '../config/colors';
import { BOT_COLOURS, BOT_SHEET_COLOURS } from './board/opponents';

const NAMES: Record<Difficulty, string> = { beginner: 'Calvin', intermediate: 'Nina', advanced: 'Rex', expert: 'Jett' };

export function resultPlayers(one: Difficulty, two: Difficulty) {
  return ([0, 1, 2] as PlayerIndex[]).map(idx => {
    const bot = idx === 1 ? one : two;
    return {
      idx,
      name: idx === 0 ? 'You' : NAMES[bot] + (one === two ? ' · ' + idx : ''),
      colour: idx === 0 ? C.classicGold : BOT_COLOURS[bot],
      sheetColour: idx === 0 ? C.results.human : BOT_SHEET_COLOURS[bot],
    };
  });
}
