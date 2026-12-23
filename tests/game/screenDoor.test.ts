import { describe, it, expect } from 'vitest';

// The screen reaches the game only through src/game/useGameController.ts
// (architecture rule 1; S-039). Every source file under src outside the
// engine and src/game is read as text: it may import the engine's types file
// (types, and the tables of card values and score keys), and nothing else
// from the engine.
const SCREEN_SOURCES = import.meta.glob<string>(
  ['/src/**/*.ts', '/src/**/*.tsx', '!/src/engine/**', '!/src/game/**'],
  { query: '?raw', import: 'default', eager: true },
);

const ENGINE_IMPORT = /from\s+['"]([^'"]*\/engine(?:\/[^'"]*)?)['"]/;
const TYPES_FILE = /\/engine\/types$/;

describe('the screen reaches the game only through the game controller (S-039)', () => {
  it('reads the screen source files', () => {
    expect(Object.keys(SCREEN_SOURCES).length).toBeGreaterThan(20);
    expect(Object.keys(SCREEN_SOURCES)).toContain('/src/components/GameView.tsx');
    expect(Object.keys(SCREEN_SOURCES)).toContain('/src/App.tsx');
    expect(Object.keys(SCREEN_SOURCES).some((p) => p.startsWith('/src/engine/') || p.startsWith('/src/game/'))).toBe(false);
  });

  it('no screen source file imports engine code, only the engine\'s types file', () => {
    const hits: string[] = [];
    for (const [path, text] of Object.entries(SCREEN_SOURCES)) {
      text.split('\n').forEach((line, i) => {
        const found = ENGINE_IMPORT.exec(line);
        if (found && !TYPES_FILE.test(found[1])) hits.push(`${path}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });
});
