import { motion, useReducedMotion } from 'motion/react';
import type { GameState, PlayerIndex } from '../engine/types';
import { SCORE_KEYS } from '../engine/types';
import { C, alpha } from '../config/colors';
import { FONTS } from '../config/fonts';
import { Wordmark } from './Identity';
import { CaptureCards, CaptureEquation, ResultAvatar } from './Results';
import { resultPlayers } from './resultPlayers';

interface Props {
  winner: { winner: PlayerIndex } | null;
  state: GameState;
  onPlayAgain: () => void;
  onHome: () => void;
}

const palette = C.results;

export function GameOverOverlay({ winner, state, onPlayAgain, onHome }: Props) {
  const calm = useReducedMotion();
  if (!winner) return null;

  const { targetScore, bot1Personality, bot2Personality } = state.settings;
  const players = resultPlayers(bot1Personality, bot2Personality);
  const champion = players[winner.winner];
  const best = state.gameStats[winner.winner].highestCapture;
  const score = (idx: PlayerIndex) => state.overallScores[SCORE_KEYS[idx]];
  const [second, third] = players.filter(p => p !== champion).sort((a, b) => score(b.idx) - score(a.idx) || a.idx - b.idx);

  function step(player: typeof champion, place: '1ST' | '2ND' | '3RD') {
    const win = place === '1ST';
    const { colour, name } = player;
    return (
      <div className="podium-place" key={player.idx} style={{ color: colour }}>
        <div style={{ borderRadius: '50%', boxShadow: win ? `0 0 0 3px ${colour}, 0 0 22px ${alpha(colour, 0.28)}` : '0 0 0 1px ' + colour }}>
          <ResultAvatar name={name} size={win ? 47 : 37} />
        </div>
        <strong>{name}</strong>
        <span style={{ fontFamily: FONTS.display }}>{score(player.idx)}</span>
        <div className="podium-step" style={{ background: win ? colour : palette.stage, borderColor: colour, color: win ? palette.step : colour }}>
          {place}
        </div>
      </div>
    );
  }

  return (
    <motion.section aria-label="Game over" className="result-screen game-result"
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        color: palette.ivory,
        background: `radial-gradient(circle at 50% 31%, transparent 4%, ${palette.ground} 62%),
          repeating-conic-gradient(at 50% 31%, ${palette.ray} 0deg 9deg, ${palette.ground} 9deg 18deg)`,
      }}>
      <div className="game-frame" style={{ borderColor: palette.gold }}>
        <Wordmark dark width={120} />
        <div className="result-label">GAME OVER · {state.currentRound} {state.currentRound === 1 ? 'ROUND' : 'ROUNDS'}</div>
        <svg className="result-crown" viewBox="0 0 54 38" aria-hidden="true" fill={palette.gold}>
          <path fillRule="evenodd" d="M1 6 16 17 27 1 38 17 53 6 46 28H8ZM27 11l-5 6 5 6 5-6ZM9 32h36v4H9Z" />
        </svg>
        <h2 style={{ fontFamily: FONTS.display, color: champion.colour, textShadow: '0 3px ' + palette.ink }}>
          {champion.idx === 0 ? 'You win!' : champion.name + ' wins!'}
        </h2>
        {best && (
          <>
            <CaptureCards best={best} fan />
            <div className="result-label">
              <span>{champion.idx === 0 ? 'YOUR' : champion.name.toUpperCase() + "'S"} BEST CAPTURE</span> · WHOLE GAME
            </div>
            <div className={best.cards.length > 6 ? 'winner-equation long' : 'winner-equation'}>
              <CaptureEquation best={best} /> <span style={{ fontFamily: FONTS.display }}>+{best.points}</span>
            </div>
          </>
        )}
        <div className="podium" style={{ borderColor: palette.gold }}>
          {step(second, '2ND')}
          {step(champion, '1ST')}
          {step(third, '3RD')}
        </div>
        <div className="result-label" style={{ textTransform: 'uppercase' }}>Target {targetScore}</div>
        <motion.button type="button" onClick={onPlayAgain} whileTap={calm ? undefined : { scale: 0.98 }}
          style={{
            color: palette.ink, boxShadow: '0 3px ' + palette.ink,
            background: `linear-gradient(110deg, ${palette.buttonStart}, ${palette.buttonMid}, ${palette.buttonEnd})`,
          }}>
          <span>PLAY AGAIN</span>
          <span>{players[1].name} and {players[2].name} · to {targetScore}</span>
        </motion.button>
        <motion.button type="button" onClick={onHome} whileTap={calm ? undefined : { scale: 0.98 }}
          style={{ border: '1px solid ' + palette.ivory }}>
          HOME
        </motion.button>
      </div>
    </motion.section>
  );
}
