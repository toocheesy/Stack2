import { useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { CLASSIC_DEFAULT_TARGET_SCORE, CLASSIC_TARGET_SCORES, type Difficulty } from '../engine/types';
import { getTransition } from '../config/motion';
import { C } from '../config/colors';
import { FONTS } from '../config/fonts';
import { Wordmark, HouseAce, Portrait } from './Identity';
import { ChevronLeft, IconButton } from './board/pieces';

type BotId = 'calvin' | 'nina' | 'rex' | 'jett';

// CS1's four rows, with their words from its script. Jett is pickable for
// every player (ruling 32).
const BOTS: { id: BotId; name: string; difficulty: Difficulty; level: string; desc: string }[] = [
  { id: 'calvin', name: 'Calvin', difficulty: 'beginner',     level: 'EASY',   desc: 'Cautious, hesitant.' },
  { id: 'nina',   name: 'Nina',   difficulty: 'intermediate', level: 'MEDIUM', desc: 'Balanced, calculating.' },
  { id: 'rex',    name: 'Rex',    difficulty: 'advanced',     level: 'HARD',   desc: 'Aggressive, combo-greedy.' },
  { id: 'jett',   name: 'Jett',   difficulty: 'expert',       level: 'EXPERT', desc: 'Patient, relentless.' },
];

const LABEL: CSSProperties = { fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', color: C.muted.classic };

interface Props {
  onStart: (targetScore: number, bot1: Difficulty, bot2: Difficulty) => void;
  onBack: () => void;
}

export function ClassicSetup({ onStart, onBack }: Props) {
  const [targetScore, setTargetScore] = useState<number>(CLASSIC_DEFAULT_TARGET_SCORE);
  const [picked, setPicked] = useState<BotId[]>([]);

  const toggleBot = (id: BotId) => {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((b) => b !== id);
      if (prev.length < 2) return [...prev, id];
      return [prev[1], id];
    });
  };

  const ready = picked.length === 2;
  const bots = picked.map((id) => BOTS.find((b) => b.id === id)!);
  const summary = ready
    ? `You vs ${bots[0].name} and ${bots[1].name} · First to ${targetScore} · seats by coin flip`
    : 'Pick two opponents to deal.';

  const handleStart = () => {
    if (!ready) return;
    onStart(targetScore, bots[0].difficulty, bots[1].difficulty);
  };

  const gap = 'clamp(4px, calc(4dvh - 18px), 18px)';
  const small = 'clamp(11px, 1.8dvh, 14px)';
  return (
    <div style={{
      width: '100vw', height: '100dvh', boxSizing: 'border-box', background: C.ground.classic, color: C.ink.classic, fontFamily: FONTS.sans,
      display: 'flex', flexDirection: 'column', padding: 'clamp(7px, 1.65dvh, 18px) clamp(10px, 4vw, 20px)', gap, lineHeight: 1.05,
    }}>
      {/* The way back and the wordmark, at CS1's 16px gutter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 44, margin: '0 -4px', flexShrink: 0 }}>
        <IconButton label="Back" onClick={onBack}><ChevronLeft /></IconButton>
        <Wordmark width={131} dark />
        <span style={{marginLeft:"auto"}}><HouseAce size={32} /></span>
      </div>

      <div style={{ flexShrink: 0 }}>
        <h2 style={{ fontFamily: FONTS.display, fontWeight: 400, fontSize: "clamp(24px, 4.2dvh, 36px)", lineHeight: 1.1, margin: 0, color: C.ink.classic }}>Classic Setup</h2>
        <div style={{ marginTop: 2, fontSize: small, color: C.muted.classic }}>You against two opponents.</div>
      </div>

      {/* Target score */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
        <span style={LABEL}>TARGET SCORE</span>
        <div role="radiogroup" aria-label="Target score" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
          {CLASSIC_TARGET_SCORES.map((v) => {
            const on = v === targetScore;
            return (
              <motion.button key={v} type="button" role="radio" aria-checked={on} onClick={() => setTargetScore(v)} whileTap={{ scale: 0.96 }} transition={getTransition('snappy')} style={{
                height: "clamp(44px, 6dvh, 54px)", borderRadius: 10, border: `1px solid ${on ? C.classicGold : C.line.classic}`, background: on ? C.classicGold : C.tile,
                fontFamily: FONTS.display, fontWeight: 400, fontSize: 20, color: on ? C.onGold : C.ink.classic, cursor: 'pointer',
              }}>
                {v}
              </motion.button>
            );
          })}
        </div>
        <span style={{ fontSize: small, lineHeight: 1.2, color: C.ink.classic }}>
          First to the target wins, checked when a round ends. <span style={{ color: C.muted.classic }}>A tie at the top plays one more round.</span>
        </span>
      </div>

      {/* Opponents */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, minHeight: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={LABEL}>PICK TWO OPPONENTS</span>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: C.ink.classic }}>{picked.length} OF 2</span>
        </div>
        <div style={{display: 'grid', flex: 1, minHeight: 0, gap: 'clamp(6px, 1.25dvh, 12px)',
          gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gridTemplateRows: 'repeat(2,minmax(0,1fr))'}}>
          {BOTS.map(bot => {
            const on = picked.includes(bot.id);
            return <motion.button type="button" key={bot.id} aria-pressed={on} onClick={() => toggleBot(bot.id)}
              whileTap={{scale: 0.98}} transition={getTransition('snappy')}
              style={{background: on ? C.ground.brand : C.tile, color: on ? C.onGold : C.ink.classic,
                border: `1.5px solid ${on ? C.classicGold : C.line.classic}`, borderRadius: 14, position:'relative',
                display: 'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                gap:'clamp(2px, .55dvh, 6px)', cursor:'pointer', containerType:'size'}}>
              <span className="sr-only">{on ? 'PICKED' : 'PICK'}</span>
              {on && <span aria-hidden="true" style={{position:'absolute', top:5, right:6, borderRadius:'50%', width:20, height:20,
                fontSize:14, lineHeight:'20px', color:C.ink.classic, background:C.tile}}>✓</span>}
              <Portrait name={bot.name} size="min(49cqh, 51cqw, 88px)" />
              <strong style={{fontFamily:FONTS.display, fontWeight:400, fontSize:'clamp(16px, 16cqh, 24px)'}}>{bot.name}</strong>
              <span style={{fontWeight:700, fontSize:11, letterSpacing:'0.12em'}}>{bot.level}</span>
              <span style={{fontSize:'clamp(11px, 8cqh, 13px)'}}>{bot.desc}</span>
            </motion.button>;
          })}
        </div>
      </div>

      {/* Summary and the start button. Starting still ends a saved game without asking (App.tsx). */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
        <div style={{ fontSize: small, lineHeight: 1.15, textAlign: 'center', color: ready ? C.ink.classic : C.muted.classic }}>{summary}</div>
        <motion.button type="button" disabled={!ready} onClick={handleStart} whileTap={ready ? { scale: 0.98 } : undefined} transition={getTransition('snappy')} style={{
          height: 'clamp(44px, 6.6dvh, 56px)', borderRadius: 12, border: ready ? 'none' : `1px solid ${C.line.classic}`, background: ready ? C.classicGold : 'transparent',
          fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, letterSpacing: '0.14em', color: ready ? C.onGold : C.muted.classic,
          cursor: ready ? 'pointer' : 'default',
        }}>
          {ready ? 'DEAL ME IN' : 'PICK 2 OPPONENTS'}
        </motion.button>
      </div>
    </div>
  );
}
