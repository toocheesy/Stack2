import { describe, expect, it } from 'vitest';
import {
  addScore,
  applyJackpot,
  classicTargetScore,
  createInitialState,
  dealNewHand,
  executeCapture,
  placeCard,
  placeRestOfHand,
  resetCombination,
  startNewRound,
} from '../../../src/engine/core/gameState';
import { validateFullCombo } from '../../../src/engine/core/captureValidator';
import type {
  Card,
  GameSettings,
  GameState,
  Rank,
} from '../../../src/engine/types';
import { RANK_VALUES, SCORE_KEYS } from '../../../src/engine/types';
import { createPRNG } from '../../../src/engine/utils/prng';

function settings(): GameSettings {
  return {
    targetScore: 100,
    bot1Personality: 'beginner',
    bot2Personality: 'beginner',
  };
}

function makeState(seed = 1): GameState {
  const prng = createPRNG(seed);
  return createInitialState(settings(), prng);
}

let idCounter = 0;
function card(rank: Rank): Card {
  return {
    id: `tc${++idCounter}`,
    rank,
    suit: 'hearts',
    value: RANK_VALUES[rank],
  };
}

describe('createInitialState', () => {
  it('creates state with 4 cards per hand, 4 on board, remaining deck', () => {
    const s = makeState(42);
    expect(s.hands[0]).toHaveLength(4);
    expect(s.hands[1]).toHaveLength(4);
    expect(s.hands[2]).toHaveLength(4);
    expect(s.board).toHaveLength(4);
    expect(s.deck).toHaveLength(52 - 16);
  });

  it('total cards across all zones = 52', () => {
    const s = makeState(7);
    const total =
      s.deck.length +
      s.board.length +
      s.hands.reduce((acc, h) => acc + h.length, 0);
    expect(total).toBe(52);
  });

  it('all cards have unique IDs', () => {
    const s = makeState(7);
    const ids = new Set<string>();
    for (const c of [...s.deck, ...s.board, ...s.hands.flat()]) ids.add(c.id);
    expect(ids.size).toBe(52);
  });

  it('currentPlayer is (currentDealer + 1) % 3', () => {
    const s = makeState(5);
    expect(s.currentPlayer).toBe(((s.currentDealer + 1) % 3));
  });

  it('Classic rule 3: the first dealer is chosen at random: over 300 seeds each seat deals first about a third of the time', () => {
    const firstDeals = [0, 0, 0];
    for (let seed = 1; seed <= 300; seed++) {
      const s = makeState(seed);
      firstDeals[s.currentDealer]++;
      // The player after the dealer goes first.
      expect(s.currentPlayer).toBe((s.currentDealer + 1) % 3);
    }
    expect(firstDeals[0] + firstDeals[1] + firstDeals[2]).toBe(300);
    // 100 each on average; 70 to 130 leaves room for chance and still fails a fixed or lopsided dealer.
    for (const count of firstDeals) {
      expect(count).toBeGreaterThanOrEqual(70);
      expect(count).toBeLessThanOrEqual(130);
    }
  });

  it('is deterministic for same seed', () => {
    const a = makeState(123);
    const b = makeState(123);
    expect(a.hands[0].map((c) => c.id)).toEqual(b.hands[0].map((c) => c.id));
    expect(a.currentDealer).toBe(b.currentDealer);
  });

  it('currentRound=1, scores zero, lastAction null', () => {
    const s = makeState();
    expect(s.currentRound).toBe(1);
    expect(s.overallScores).toEqual({ player: 0, bot1: 0, bot2: 0 });
    expect(s.lastAction).toBeNull();
    expect(s.lastCapturer).toBeNull();
  });
});

describe('Classic rule 6: the target score', () => {
  const dealt = (targetScore: number, seed = 5) =>
    createInitialState({ ...settings(), targetScore }, createPRNG(seed));

  it('Classic rule 6: a game dealt to 100, 300, 500 or 1000 keeps that target', () => {
    for (const target of [100, 300, 500, 1000]) {
      expect(classicTargetScore(target)).toBe(target);
      expect(dealt(target).settings.targetScore).toBe(target);
    }
  });

  it('Classic rule 6: any other target is 300', () => {
    for (const target of [0, 1, 50, 99, 101, 250, 299, 301, 999, 1001, 2000, -100, 300.5, Infinity, NaN]) {
      expect(classicTargetScore(target)).toBe(300);
      expect(dealt(target).settings.targetScore).toBe(300);
    }
  });

  it('Classic rule 6: the target does not change the deal, the seats or the dealer', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const a = dealt(300, seed);
      for (const target of [100, 1000, 250]) {
        const b = dealt(target, seed);
        expect({ ...b, settings: { ...b.settings, targetScore: 300 } }).toEqual(a);
      }
    }
  });
});

describe('dealNewHand', () => {
  it('deals 4 more cards to each player and reduces deck by 12', () => {
    const s = makeState();
    const afterCapture: GameState = {
      ...s,
      hands: [[], [], []],
    };
    const dealt = dealNewHand(afterCapture);
    expect(dealt.hands[0]).toHaveLength(4);
    expect(dealt.hands[1]).toHaveLength(4);
    expect(dealt.hands[2]).toHaveLength(4);
    expect(dealt.deck.length).toBe(afterCapture.deck.length - 12);
  });

  it('returns new state object', () => {
    const s = makeState();
    const dealt = dealNewHand(s);
    expect(dealt).not.toBe(s);
  });
});

describe('addScore', () => {
  it('adds to overallScores and pointsThisRound', () => {
    const s = makeState();
    const s2 = addScore(s, 1, 25);
    expect(s2.roundStats[1].pointsThisRound).toBe(25);
    expect(s2.overallScores.bot1).toBe(25);
    expect(s).not.toBe(s2);
  });
});

describe('resetCombination', () => {
  it('clears combination', () => {
    const s = makeState();
    const withCombo: GameState = {
      ...s,
      combination: {
        base: s.hands[0][0],
        combo1: [{ card: s.hands[0][1], source: 'hand' }],
        combo2: [],
        combo3: [],
      },
    };
    const cleared = resetCombination(withCombo);
    expect(cleared.combination.base).toBeNull();
    expect(cleared.combination.combo1).toEqual([]);
  });
});

describe('executeCapture', () => {
  it('removes captured cards, scores, sets lastAction=capture, lastCapturer=current', () => {
    const base = makeState();
    const handCard = card('7');
    const boardCard = card('7');
    const hands: [Card[], Card[], Card[]] = [base.hands[0], base.hands[1], base.hands[2]];
    hands[base.currentPlayer] = [handCard, ...base.hands[base.currentPlayer]];
    const s: GameState = { ...base, hands, board: [boardCard, ...base.board] };
    const combination = {
      base: handCard,
      combo1: [{ card: boardCard, source: 'board' as const }],
      combo2: [],
      combo3: [],
    };
    const original = s;
    const after = executeCapture(s, combination);
    expect(after.hands[s.currentPlayer].some((c) => c.id === handCard.id)).toBe(
      false,
    );
    expect(after.board.some((c) => c.id === boardCard.id)).toBe(false);
    expect(after.overallScores[SCORE_KEYS[s.currentPlayer]]).toBe(10);
    expect(after.lastAction).toBe('capture');
    expect(after.lastCapturer).toBe(s.currentPlayer);
    expect(after).not.toBe(original);
    expect(original.hands[s.currentPlayer].some((c) => c.id === handCard.id)).toBe(
      true,
    );
  });

  it('throws on the live example (Law 9): base 10 from hand, combo2 both from hand', () => {
    const base = makeState();
    const ten = card('10');
    const b6 = card('6');
    const b4 = card('4');
    const h5a = card('5');
    const h5b = card('5');
    const hands: [Card[], Card[], Card[]] = [base.hands[0], base.hands[1], base.hands[2]];
    hands[base.currentPlayer] = [ten, h5a, h5b];
    const s: GameState = { ...base, hands, board: [b6, b4] };
    const combination = {
      base: ten,
      combo1: [
        { card: b6, source: 'board' as const },
        { card: b4, source: 'board' as const },
      ],
      combo2: [
        { card: h5a, source: 'hand' as const },
        { card: h5b, source: 'hand' as const },
      ],
      combo3: [],
    };
    expect(() => executeCapture(s, combination)).toThrow('Every slot needs a board card');
  });
});

describe('placeCard', () => {
  it('moves card from hand to board and sets lastAction=place', () => {
    const s = makeState();
    const handCard = s.hands[s.currentPlayer][0];
    const after = placeCard(s, handCard.id);
    expect(after.hands[s.currentPlayer].some((c) => c.id === handCard.id)).toBe(
      false,
    );
    expect(after.board.some((c) => c.id === handCard.id)).toBe(true);
    expect(after.lastAction).toBe('place');
    expect(after).not.toBe(s);
  });

  it('throws if card not in current hand', () => {
    const s = makeState();
    expect(() => placeCard(s, 'bogus')).toThrow();
  });

  it('Law 4: with a capture open, any card in the hand may still be placed', () => {
    const base = makeState(3);
    const five = card('5');
    const king = card('K');
    const tableFive = card('5');
    const other = card('9');
    const hands: [Card[], Card[], Card[]] = [[other], [other], [other]];
    hands[base.currentPlayer] = [five, king];
    const s: GameState = { ...base, hands, board: [tableFive] };
    // A capture is open: the 5 in the hand matches the 5 on the table.
    const open = validateFullCombo(s, {
      base: five,
      combo1: [{ card: tableFive, source: 'board' }],
      combo2: [],
      combo3: [],
    });
    expect(open.isValid).toBe(true);
    // Either card may be placed instead: the one that could capture, and the one that could not.
    for (const chosen of [five, king]) {
      const after = placeCard(s, chosen.id);
      expect(after.board.map((x) => x.id)).toEqual([tableFive.id, chosen.id]);
      expect(after.hands[s.currentPlayer].map((x) => x.id)).toEqual([five, king].filter((x) => x !== chosen).map((x) => x.id));
      expect(after.lastAction).toBe('place');
      expect(after.overallScores).toEqual(s.overallScores);
    }
  });

  // RULES.md Law 6 — the last player holding cards places one, the game places the rest.
  function lastPlayerState(): { s: GameState; a: Card; b: Card; c: Card } {
    const base = makeState(3);
    const a = card('2');
    const b = card('7');
    const c = card('K');
    const hands: [Card[], Card[], Card[]] = [[], [], []];
    hands[base.currentPlayer] = [a, b, c];
    return { s: { ...base, hands, lastCapturer: 1, overallScores: { player: 5, bot1: 10, bot2: 15 } }, a, b, c };
  }

  it('Law 6: every other hand empty, placer holds 3 → all 3 on the board, chosen first then hand order; hand empty', () => {
    const { s, a, b, c } = lastPlayerState();
    const after = placeCard(s, b.id);
    expect(after.hands[s.currentPlayer]).toEqual([]);
    expect(after.board.slice(s.board.length).map((x) => x.id)).toEqual([b.id, a.id, c.id]);
    expect(after.lastAction).toBe('place');
  });

  it('another hand still has cards → only the chosen card is placed', () => {
    const { s, a, b, c } = lastPlayerState();
    const other = ((s.currentPlayer + 1) % 3) as 0 | 1 | 2;
    const hands: [Card[], Card[], Card[]] = [s.hands[0], s.hands[1], s.hands[2]];
    hands[other] = [card('9')];
    const after = placeCard({ ...s, hands }, b.id);
    expect(after.hands[s.currentPlayer].map((x) => x.id)).toEqual([a.id, c.id]);
    expect(after.board.slice(s.board.length).map((x) => x.id)).toEqual([b.id]);
  });

  it('Law 6: lastCapturer, scores and roundStats are unchanged by a Law 6 place', () => {
    const { s, b } = lastPlayerState();
    const after = placeCard(s, b.id);
    expect(after.lastCapturer).toBe(s.lastCapturer);
    expect(after.overallScores).toEqual(s.overallScores);
    expect(after.roundStats).toEqual(s.roundStats);
  });

  it('Law 6: every card is in exactly one place before and after', () => {
    const { s, b } = lastPlayerState();
    const zones = (st: GameState) => [...st.deck, ...st.board, ...st.hands.flat()].map((x) => x.id);
    const before = zones(s);
    const after = zones(placeCard(s, b.id));
    expect(new Set(before).size).toBe(before.length);
    expect(new Set(after).size).toBe(after.length);
    expect(after.slice().sort()).toEqual(before.slice().sort());
  });
});

describe('placeRestOfHand', () => {
  it('moves the rest of the hand to the end of the board in hand order', () => {
    const base = makeState(3);
    const a = card('2');
    const b = card('7');
    const hands: [Card[], Card[], Card[]] = [[], [], []];
    hands[base.currentPlayer] = [a, b];
    const s: GameState = { ...base, hands };
    const after = placeRestOfHand(s);
    expect(after.hands[s.currentPlayer]).toEqual([]);
    expect(after.board.slice(s.board.length).map((x) => x.id)).toEqual([a.id, b.id]);
    expect(after.lastAction).toBe('place');
    expect(after.combination.base).toBeNull();
  });

  it('an empty hand returns the state unchanged', () => {
    const base = makeState(3);
    const hands: [Card[], Card[], Card[]] = [[], [], []];
    const s: GameState = { ...base, hands };
    expect(placeRestOfHand(s)).toBe(s);
  });
});

describe('applyJackpot', () => {
  it('gives remaining board to lastCapturer and clears board', () => {
    const base: GameState = {
      ...makeState(),
      board: [card('A'), card('5')],
      lastCapturer: 1,
      overallScores: { player: 0, bot1: 0, bot2: 0 },
    };
    const { state: after, jackpotResult } = applyJackpot(base);
    expect(after.board).toEqual([]);
    expect(jackpotResult).not.toBeNull();
    expect(jackpotResult!.player).toBe(1);
    expect(jackpotResult!.points).toBe(20);
    expect(after.roundStats[1].pointsThisRound).toBe(20);
    expect(after.overallScores.bot1).toBe(20);
  });

  it('returns null when no lastCapturer', () => {
    const s = makeState();
    const { state: after, jackpotResult } = applyJackpot(s);
    expect(jackpotResult).toBeNull();
    expect(after).toBe(s);
  });

  it('returns null when board empty', () => {
    const s: GameState = { ...makeState(), board: [], lastCapturer: 0 };
    const { jackpotResult } = applyJackpot(s);
    expect(jackpotResult).toBeNull();
  });
});

describe('startNewRound', () => {
  it('preserves overallScores, zeroes round scores, advances dealer, increments round', () => {
    const s: GameState = {
      ...makeState(10),
      overallScores: { player: 30, bot1: 40, bot2: 50 },
      roundStats: [
        { pointsThisRound: 10, highestCapture: null, tookTheTable: false },
        { pointsThisRound: 20, highestCapture: null, tookTheTable: false },
        { pointsThisRound: 30, highestCapture: null, tookTheTable: false },
      ],
      currentDealer: 1,
      currentRound: 1,
    };
    const prng = createPRNG(99);
    const next = startNewRound(s, prng);
    expect(next.overallScores).toEqual({ player: 30, bot1: 40, bot2: 50 });
    expect(next.roundStats.map((r) => r.pointsThisRound)).toEqual([0, 0, 0]);
    expect(next.currentDealer).toBe(2);
    expect(next.currentPlayer).toBe(0);
    expect(next.currentRound).toBe(2);
    expect(next.hands[0]).toHaveLength(4);
    expect(next.board).toHaveLength(4);
  });
});
