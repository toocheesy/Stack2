import ts from 'typescript';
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

// Inspect literal module paths in the syntax tree so comments and UI text cannot trigger the check.
function forbiddenImports(path: string, text: string) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest);
  const hits: string[] = [];

  function visit(node: ts.Node) {
    let specifier: ts.Node | undefined;
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      specifier = node.moduleSpecifier;
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      specifier = node.arguments[0];
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      specifier = node.argument.literal;
    }

    if (specifier && ts.isStringLiteralLike(specifier)) {
      const name = specifier.text;
      if (/\/engine(?:\/|$)/.test(name) && !/\/engine\/types$/.test(name)) {
        const { line } = source.getLineAndCharacterOfPosition(specifier.getStart(source));
        hits.push(`${path}:${line + 1}: ${name}`);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return hits;
}

describe('screen import detection (S-045)', () => {
  it.each([
    "import { play } from '../engine/core/play'",
    "import '../engine/core/play'",
    "const play = import('../engine/core/play')",
    "export * from '../engine/core/play'",
    "type Play = typeof import('../engine/core/play')",
  ])('rejects %s', (code) => {
    expect(forbiddenImports('Screen.tsx', code)).toEqual(['Screen.tsx:1: ../engine/core/play']);
  });

  it('checks every import, including multiline imports after an allowed one', () => {
    const code = "import '../engine/types'; import(\n  `../engine/core/play`\n); import('../engine/ai')";
    expect(forbiddenImports('Screen.tsx', code)).toEqual([
      'Screen.tsx:2: ../engine/core/play',
      'Screen.tsx:3: ../engine/ai',
    ]);
  });

  it('catches the engine folder itself, and lets a longer folder name through', () => {
    const code = "import '../engine'; import '../engineRoom/x';";
    expect(forbiddenImports('Screen.tsx', code)).toEqual(['Screen.tsx:1: ../engine']);
  });

  it('allows engine types and unrelated modules, and ignores comments and screen text', () => {
    const code = `
      import type { Card } from '../engine/types';
      import '../styles.css';
      import('../engine/types');
      import('../game/useGameController');
      // import '../engine/core/play';
      const label = <p>import '../engine/core/play'</p>;
    `;
    expect(forbiddenImports('Screen.tsx', code)).toEqual([]);
  });
});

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
      hits.push(...forbiddenImports(path, text));
    }
    expect(hits).toEqual([]);
  });
});
