import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Difficulty, RoundStats, Scores } from '../engine/types';
import { SCORE_KEYS } from '../engine/types';
import { C, alpha } from '../config/colors';
import { FONTS } from '../config/fonts';
import { RaceBar } from './board/pieces';
import { CaptureCards, CaptureEquation, ResultAvatar } from './Results';
import { resultPlayers } from './resultPlayers';

const AUTO_ADVANCE_SEC = 10;

interface Props {
  visible: boolean;
  roundNumber: number;
  roundStats: [RoundStats, RoundStats, RoundStats];
  overallScores: Scores;
  targetScore: number;
  bot1Personality: Difficulty;
  bot2Personality: Difficulty;
  onContinue: () => void;
  isOvertime: boolean;
  modeWord: string;
  paused?: boolean;
}

export function RoundEndOverlay(props: Props) {
  return (
    <AnimatePresence>
      {props.visible && (
        <motion.div key="round-end" className="result-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ background: C.dim }}>
          <Sheet {...props} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// The sheet remounts for each round. Holding the countdown while paused
// leaves the same number of whole seconds on the clock.
function Sheet({
  roundNumber, roundStats, overallScores, targetScore, bot1Personality, bot2Personality, onContinue, isOvertime, modeWord, paused = false,
}: Props) {
  const calm = useReducedMotion();
  const [countdown, setCountdown] = useState(AUTO_ADVANCE_SEC);
  const onContinueRef = useRef(onContinue);
  useEffect(() => {
    onContinueRef.current = onContinue;
  }, [onContinue]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onContinueRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [paused]);

  const rows = resultPlayers(bot1Personality, bot2Personality).map(player => ({
    ...player,
    stats: roundStats[player.idx],
    total: overallScores[SCORE_KEYS[player.idx]],
  })).sort((a, b) => b.total - a.total || a.idx - b.idx);
  const topPoints = Math.max(...rows.map(r => r.stats.pointsThisRound));
  const topRound = topPoints > 0 ? rows.find(r => r.stats.pointsThisRound === topPoints) : null;
  const topTotal = rows[0].total;
  const barMax = topTotal > targetScore ? targetScore * 1.2 : targetScore;

  return (
    <motion.section aria-label="Round end" className="round-result"
      initial={calm ? { opacity: 0 } : { y: '100%' }}
      animate={calm ? { opacity: 1 } : { y: 0 }}
      exit={calm ? { opacity: 0 } : { y: '100%' }}
      transition={calm ? { duration: 0.3, ease: 'linear' } : { duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
      style={{
        background: C.classicGold, color: C.results.text,
        boxShadow: `0 -4px ${C.results.trim}, 0 -9px ${C.results.stripe}`,
      }}>
      <header>
        <div className="result-label">{modeWord} · TARGET {targetScore}</div>
        <h2 style={{ fontFamily: FONTS.display }}>
          {isOvertime ? `Tied at ${topTotal} · Overtime` : `Round ${roundNumber} is over`}
        </h2>
      </header>

      {rows.map(row => {
        const { sheetColour: colour, stats, name } = row;
        const best = stats.highestCapture;
        const long = best && best.cards.length > 6;
        return (
          <article key={row.idx} aria-label={name} className="round-row"
            style={{ background: C.results.row, borderColor: colour, boxShadow: '0 3px ' + colour }}>
            <div className="round-standing">
              <ResultAvatar name={name} size={27} />
              <div className="round-name" style={{ color: colour }}>
                <span style={{ fontFamily: FONTS.display }}>{name}</span>
                {row === topRound && <strong>TOP ROUND</strong>}
              </div>
              <strong>+{stats.pointsThisRound}</strong>
              <span className="round-total" style={{ fontFamily: FONTS.display }}>{row.total}</span>
              <span>/ {targetScore}</span>
            </div>
            <div style={{ position: 'relative', display: 'flex' }}>
              <RaceBar value={row.total} max={barMax} colour={colour} height={6} track={alpha(C.results.text, 0.15)} />
              {barMax !== targetScore && (
                <div aria-hidden="true" style={{ position: 'absolute', left: `${(targetScore / barMax) * 100}%`, top: -2, width: 2, height: 10, background: C.results.text }} />
              )}
            </div>
            <div className={long ? 'round-capture long' : 'round-capture'}>
              {best && <CaptureCards best={best} />}
              <div>
                {best ? <div><CaptureEquation best={best} /> <b style={{ color: C.tile }}>+{best.points}</b></div>
                  : <span>No captures this round</span>}
                {stats.tookTheTable && <span className="round-taker">Took the Table</span>}
              </div>
            </div>
          </article>
        );
      })}

      <div>
        <div className="round-clock">
          <span>Round {roundNumber + 1} deals in <b>{countdown}</b></span>
          <span>{AUTO_ADVANCE_SEC}s</span>
        </div>
        <div aria-hidden="true" style={{ marginTop: 4, height: 4, borderRadius: 2, background: alpha(C.results.text, 0.15), overflow: 'hidden' }}>
          <motion.div animate={{ scaleX: countdown / AUTO_ADVANCE_SEC }} transition={calm ? { duration: 0 } : { duration: 1, ease: 'linear' }}
            style={{ height: '100%', background: C.results.human, transformOrigin: 'left center' }} />
        </div>
      </div>
      <motion.button type="button" onClick={onContinue} whileTap={calm ? undefined : { scale: 0.98 }}
        style={{ background: C.results.human, color: C.results.row, boxShadow: '0 3px ' + C.tile }}>
        CONTINUE
      </motion.button>
    </motion.section>
  );
}
