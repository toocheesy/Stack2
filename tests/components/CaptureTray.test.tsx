// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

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

import { CaptureTray, type CaptureTrayProps } from '../../src/components/board/CaptureTray';
import { shortMoveWords } from '../../src/components/board/words';
import type { LastMove } from '../../src/game/useGameController';
import { RANK_VALUES, type Card, type Combination } from '../../src/engine/types';

function card(rank: Card['rank'], suit: Card['suit'] = 'clubs'): Card {
  return { rank, suit, value: RANK_VALUES[rank], id: rank + suit };
}

const base = card('10');
const combination: Combination = {
  base,
  combo1: [card('3'), card('2'), card('5')].map((c) => ({ card: c, source: 'board' })),
  combo2: [{ card: card('10', 'diamonds'), source: 'board' }],
  combo3: [card('4'), card('6')].map((c) => ({ card: c, source: 'board' })),
};
const cards = [base, ...[combination.combo1, combination.combo2, combination.combo3].flat().map((g) => g.card)];

describe('D-015 capture tray', () => {
  afterEach(cleanup);

  it('keeps the total in the heading and all three point breakdowns in four equal columns', () => {
    render(<CaptureTray mode="replay" name="Nina" combination={combination} cards={cards} flyTo={null} colour="currentColor" points={45} />);
    const replay = screen.getByRole('group', { name: 'Opponent capture' });
    expect(replay.style.height).toBe('127px');
    expect(replay.textContent).toContain("NINA'S CAPTURE · +45");
    expect(replay.textContent?.match(/\+45/g)).toHaveLength(1);
    expect(replay.textContent?.match(/\+5/g)).toHaveLength(5);
    expect(replay.textContent?.match(/\+10/g)).toHaveLength(2);
    expect(screen.getByText('Hand')).toBeTruthy();
    expect(screen.getAllByText('Table')).toHaveLength(3);
    expect(screen.getByText('COMBO 3')).toBeTruthy();
    expect(screen.queryByText(/TOTAL/)).toBeNull();
  });

  it('opens a combo before removing exactly the tapped card', () => {
    const props: CaptureTrayProps = {
      mode: 'build', build: combination, baseSide: 'hand',
      valid: { combo1: true, combo2: true, combo3: true }, canSubmit: true, points: 45, ghost: false, hoveredSlot: null,
      onRemove: vi.fn(), onReset: vi.fn(), onSubmit: vi.fn(), slotRefs: { current: [] }, submitWrapRef: null, resetWrapRef: null,
    };
    render(<CaptureTray {...props} />);
    const combo = screen.getByRole('button', { name: 'COMBO 1' });
    expect(screen.getByRole('group', { name: 'Your capture' }).style.height).toBe('127px');
    fireEvent.click(combo);
    expect(props.onRemove).not.toHaveBeenCalled();
    expect(combo.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Remove 2♣ from table' }));
    expect(props.onRemove).toHaveBeenCalledWith('2clubs');
    expect(combo.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Remove base' }));
    expect(props.onRemove).toHaveBeenCalledWith(base.id);
  });

  it('keeps the placement or last capture on a narrow recap', () => {
    const move: Pick<LastMove, 'placed' | 'captures'> = {
      placed: null,
      captures: [{ combination: { ...combination, base: card('9') }, points: 10 }, { combination, points: 45 }],
    };
    expect(shortMoveWords(move)).toBe('took 10 (+45).');
    expect(shortMoveWords({ ...move, placed: card('4', 'spades') })).toBe('placed 4♠.');
  });
});
