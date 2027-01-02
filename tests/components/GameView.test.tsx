// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

// jsdom has no matchMedia, and the app asks for it as its modules load.
vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

import App from '../../src/App';
import { saveGame } from '../../src/game/persistence';
import { createInitialState } from '../../src/engine/core/gameState';
import { botStreamSeed, createPRNG } from '../../src/engine/utils/prng';
import type { GameSettings, GameState } from '../../src/engine/types';

// The game board, GB2 (D-007 release 2, part 1), through the whole app: the
// top bar's mode line, the seats, the message line, the table's deck count,
// your bar and the tray's absence until you build.

const SEED = 1;

const classicSettings: GameSettings = {
  targetScore: 300,
  bot1Personality: 'intermediate',
  bot2Personality: 'advanced',
};

function yourTurn(settings: GameSettings): GameState {
  const game = createInitialState(settings, createPRNG(SEED));
  return { ...game, currentPlayer: 0, lastAction: null };
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('the game board (GB2)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.gtag = vi.fn() as (...args: unknown[]) => void;
  });

  afterEach(() => {
    cleanup();
    delete window.gtag;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('Classic, your turn: the top bar, the seats, the message line, the table, your bar and hand; no tray', () => {
    saveGame('classic', { game: yourTurn(classicSettings), seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));

    // The accessible line stays together when the visible text uses two rows.
    expect(screen.getAllByText('CLASSIC · 300 · R1 · H1').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: 'Leave game' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByText('Nina')).toBeTruthy();
    expect(screen.getByText('Rex')).toBeTruthy();
    // The scores pop when they change, so each sits in its own span inside the line.
    const lineOf = (text: string) => screen.getAllByText((_, el) => el?.tagName === 'SPAN' && el.textContent === text && el.children.length > 0);
    expect(lineOf('0 / 300')).toHaveLength(2);
    expect(screen.getAllByText('4 CARDS')).toHaveLength(2);
    expect(screen.getByText('Your turn. Pick a base card to start a capture.')).toBeTruthy();
    expect(screen.getByText('DECK 36')).toBeTruthy();
    expect(screen.getByText('YOUR TURN')).toBeTruthy();
    expect(lineOf('You 0 / 300')).toHaveLength(1);
    expect(screen.queryByRole('group', { name: 'Your capture' })).toBeNull();
    expect(screen.queryByText('SUBMIT')).toBeNull();
    expect(screen.queryByText(/NICE COMBO|FRESH DECK|LAST ·/)).toBeNull();
  });

  // Seed 1 deals you Q♥ and puts Q♦ on the table.
  function withBuild(combo1: 'QD' | null): GameState {
    const game = yourTurn(classicSettings);
    const queen = game.hands[0].find((c) => c.id === 'QH')!;
    const tableQueen = game.board.find((c) => c.id === 'QD')!;
    return { ...game, combination: { base: queen, combo1: combo1 ? [{ card: tableQueen, source: 'board' }] : [], combo2: [], combo3: [] } };
  }

  it('SUBMIT is live when the build is a whole capture (S-039)', () => {
    saveGame('classic', { game: withBuild('QD'), seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));
    expect(screen.getByRole('group', { name: 'Your capture' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'SUBMIT' }) as HTMLButtonElement).disabled).toBe(false);
  });

  it('SUBMIT is not live for a base alone (S-039)', () => {
    saveGame('classic', { game: withBuild(null), seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));
    expect(screen.getByRole('group', { name: 'Your capture' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'SUBMIT' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('gives the last-hand panel the message area until the build opens', () => {
    const game: GameState = { ...yourTurn(classicSettings), deck: [], handNumber: 4, lastCapturer: 2 };
    saveGame('classic', { game, seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    const view = render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));
    expect(screen.getByText('TAKE THE TABLE')).toBeTruthy();
    expect(screen.queryByText(/Last hand: the deck/)).toBeNull();
    view.unmount();
    saveGame('classic', { game: { ...game, combination: withBuild('QD').combination }, seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));
    expect(screen.queryByText('TAKE THE TABLE')).toBeNull();
    expect(screen.getByText(/Kings, queens and jacks/)).toBeTruthy();
  });

  it("while Take the Table plays, your bar's turn label shows nothing", async () => {
    // Your hand is empty, the deck is out and Rex captured last: at mount play
    // moves on and Rex takes the table (TT1).
    const base = yourTurn(classicSettings);
    const game: GameState = { ...base, deck: [], hands: [[], [], []], board: base.board, lastAction: 'place', lastCapturer: 2, handNumber: 4 };
    saveGame('classic', { game, seed: SEED, dealStream: SEED, botStream: botStreamSeed(SEED) });
    render(<App />);
    fireEvent.click(screen.getByText('CONTINUE'));
    await advance(300);
    expect(screen.getByText('Rex took the table')).toBeTruthy();
    expect(screen.queryByText('YOUR TURN')).toBeNull();
    expect(screen.queryByText(/'s turn$/)).toBeNull();
    await advance(3000);
    expect(screen.getByText('Round 1 is over')).toBeTruthy();
  });
});
