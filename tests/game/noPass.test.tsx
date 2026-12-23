// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGameController } from '../../src/game/useGameController';
import type { GameSettings, GameState, PlayerIndex } from '../../src/engine/types';

// RULES.md Law 3: on your turn you must capture or place; there is no pass.
// The engine has no pass move (tests/engine/core/turnManager.test.ts holds
// its side). These tests hold the game controller's side: nothing but a
// capture or a place moves a turn on, for you or for an opponent.

// Jett and Jett: the shortest thinking delay (300 to 700 ms).
const settings: GameSettings = {
  targetScore: 300,
  bot1Personality: 'expert',
  bot2Personality: 'expert',
};

// Seed 1 seats the player first (tests/game/tutorialFreeze.test.tsx).
const SEED_PLAYER_FIRST = 1;
const TEN_MINUTES = 600_000;
const STEP = 100;
// Far more than a hand needs: 12 moves of at most 700 ms thinking, 2000 ms on show and 500 ms after.
const WELL_PAST = 120_000;

function mount(seed: number) {
  return renderHook(() => useGameController(seed, settings, false));
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function ids(cards: readonly { id: string }[]): string[] {
  return cards.map((c) => c.id);
}

function zones(s: GameState) {
  return { hands: s.hands.map(ids), board: ids(s.board), deck: ids(s.deck), scores: { ...s.overallScores } };
}

describe('Law 3: there is no pass (useGameController)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('Law 3: your turn waits for a capture or a place; time, staging a card and RESET do not move it on', async () => {
    const { result } = mount(SEED_PLAYER_FIRST);
    expect(result.current.state.currentPlayer).toBe(0);
    const before = zones(result.current.state);

    await advance(TEN_MINUTES);
    expect(result.current.state.currentPlayer).toBe(0);
    expect(zones(result.current.state)).toEqual(before);

    const card = result.current.state.hands[0][0];
    act(() => result.current.actions.addToCombo(card.id, 'hand', 'base'));
    await advance(TEN_MINUTES);
    expect(result.current.state.currentPlayer).toBe(0);
    act(() => result.current.actions.removeFromCombo(card.id));
    act(() => result.current.actions.addToCombo(card.id, 'hand', 'base'));
    act(() => result.current.actions.resetCombo());
    await advance(TEN_MINUTES);
    expect(result.current.state.currentPlayer).toBe(0);
    expect(zones(result.current.state)).toEqual(before);

    // A place ends the turn.
    act(() => result.current.actions.placeCard(card.id));
    expect(result.current.state.currentPlayer).not.toBe(0);
    expect(ids(result.current.state.board)).toEqual([...before.board, card.id]);
  });

  it('Law 3: through a whole hand, no turn ends with the hand it began with', async () => {
    const { result } = mount(SEED_PLAYER_FIRST);
    const firstHand = result.current.state.handNumber;
    let turnOf: PlayerIndex = result.current.state.currentPlayer;
    let heldAtStart = ids(result.current.state.hands[turnOf]);
    let turnsEnded = 0;

    for (let t = 0; t < WELL_PAST; t += STEP) {
      const s = result.current.state;
      const handOver = s.handNumber !== firstHand || s.gamePhase !== 'playing';
      if (handOver || s.currentPlayer !== turnOf) {
        // The turn has moved on: at least one card the player held when it began has left their hand.
        expect(heldAtStart.length).toBeGreaterThan(0);
        const still = new Set(ids(s.hands[turnOf]));
        expect(heldAtStart.some((id) => !still.has(id))).toBe(true);
        turnsEnded++;
        if (handOver) break;
        turnOf = s.currentPlayer;
        heldAtStart = ids(s.hands[turnOf]);
      }
      // You place your first card whenever it is your turn; the opponents play for themselves.
      if (result.current.isPlayerTurn && s.hands[0].length > 0) {
        act(() => result.current.actions.placeCard(s.hands[0][0].id));
      } else {
        await advance(STEP);
      }
    }

    const end = result.current.state;
    expect(end.handNumber !== firstHand || end.gamePhase !== 'playing').toBe(true);
    // Three players with four cards each: at least three turns ended in the hand.
    expect(turnsEnded).toBeGreaterThanOrEqual(3);
  });
});
