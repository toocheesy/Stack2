import { type CSSProperties } from 'react';
import { motion, useReducedMotion, type Transition } from 'motion/react';
import { C } from '../config/colors';
import { FONTS } from '../config/fonts';
import { Gear } from './board/pieces';

import { Wordmark, HouseAce } from './Identity';
import { CardComponent } from './Card';

// `leaving` plays the home's part of DD2 Curtain Deal (ruling 46): Classic's
// card drops off the bottom of the screen (300ms, ease-in like a fall), the
// two layers follow 40 and 80ms behind, tipping a few degrees further, and
// the wordmark, pill, gear and link fade (160ms from 60ms). Under
// reduce-motion nothing here moves: the curtain fades the whole home instead
// (CurtainDeal). The curtain takes every tap while it plays.

interface Props {
  hasSave: boolean;
  leaving: boolean;
  onContinue: () => void;
  onQuickMatch: () => void;
  onSetTheTable: () => void;
  onOpenSettings: () => void;
  onHowToPlay: () => void;
}

const FALL: Transition = { duration: 0.3, ease: [0.55, 0, 0.9, 0.4] };
const FADE: Transition = { duration: 0.16, delay: 0.06, ease: 'linear' };

// The layers' transforms read rotate then translate, as HS15 and DD2 write them.
type Parts = { rotate?: string | number; x?: string | number; y?: string | number };
const unit = (v: string | number | undefined, u: string) => (typeof v === 'number' ? `${v}${u}` : v ?? `0${u}`);
const rotateThenTranslate = (t: Parts) => `rotate(${unit(t.rotate, 'deg')}) translate(${unit(t.x, 'px')}, ${unit(t.y, 'px')})`;

const OUTLINED: CSSProperties = {
  width: '100%', height: 'clamp(44px, 6.4dvh, 54px)', borderRadius: 'inherit', border: `1.5px solid ${C.inkOnSurface.brand}`, background: 'transparent',
  fontFamily: FONTS.sans, fontSize: 14, fontWeight: 700, letterSpacing: '0.16em', color: C.inkOnSurface.brand, cursor: 'pointer',
};

export function HomeScreen({ hasSave, leaving, onContinue, onQuickMatch, onSetTheTable, onOpenSettings, onHowToPlay }: Props) {
  const calm = !!useReducedMotion();
  const L = {
    gearTop: 'clamp(10px, 3dvh, 24px)',
    wordTop: 'clamp(60px, calc(14dvh - 18px), 106px)',
    stackSide: 'clamp(20px, 7cqw, 35px)',
    stackTop: 'clamp(165px, calc(32dvh - 12px), 290px)',
    titleSize: 'clamp(34px, 12vw, 47px)',
    // Keep How to play clear of Privacy on a short, wide saved-game Home.
    howToGap: hasSave
      ? 'min(clamp(31px, calc(12dvh - 36px), 72px), max(16px, 100dvh - 524px))'
      : 'clamp(31px, calc(12dvh - 36px), 72px)',
    privacyBottom: 'max(0px, env(safe-area-inset-bottom))',
  };
  // The curtain moves the home only in full motion; calm fades it whole.
  const falling = leaving && !calm;
  const fade = { initial: { opacity: 1 }, animate: { opacity: falling ? 0 : 1 }, transition: FADE };

  return (
    <div style={{
      position: 'absolute', inset: 0, background: C.ground.brand, color: C.ink.brand, fontFamily: FONTS.sans, overflow: 'hidden', containerType: 'inline-size',
      pointerEvents: leaving ? 'none' : 'auto',
    }}>
      <motion.button type="button" aria-label="Settings" onClick={onOpenSettings} {...fade} style={{
        position: 'absolute', right: 14, top: L.gearTop, width: 44, height: 44, borderRadius: 22, border: `1.5px solid ${C.line.brand}`, background: 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer', color: C.ink.brand, zIndex: 3,
      }}>
        <Gear />
      </motion.button>

      <motion.div {...fade} style={{position: 'absolute', top: L.wordTop, left: L.stackSide, right: L.stackSide}}>
        <h1><span className="sr-only">STACKED</span><Wordmark width="100%" /></h1>
        <div style={{display:'flex', alignItems:'center', gap: 9, marginTop: 7}}>
          <HouseAce size={32} />
          <div style={{padding: '8px 16px', borderRadius: 99, background: C.surface.brand,
            fontSize: 13, fontWeight: 700, letterSpacing: '0.26em', color: C.inkOnSurface.brand}}>
            TAKE A SEAT
          </div>
        </div>
      </motion.div>

      {/* The Stack: the two layers fill the card's box, so they grow with it. */}
      <div style={{ position: 'absolute', left: L.stackSide, right: L.stackSide, top: L.stackTop }}>
        <div style={{ position: 'relative' }}>
          <motion.div
            aria-hidden="true"
            initial={{ rotate: -5, x: -6, y: 10 }}
            animate={falling ? { rotate: -9, x: -6, y: 660 } : { rotate: -5, x: -6, y: 10 }}
            transition={{ ...FALL, delay: 0.04 }}
            transformTemplate={rotateThenTranslate}
            style={{ position: 'absolute', inset: 0, borderRadius: 22, background: C.stackUpper }}
          />
          <motion.div
            aria-hidden="true"
            initial={{ rotate: 3, x: 6, y: 6 }}
            animate={falling ? { rotate: 7, x: 6, y: 660 } : { rotate: 3, x: 6, y: 6 }}
            transition={{ ...FALL, delay: 0.08 }}
            transformTemplate={rotateThenTranslate}
            style={{ position: 'absolute', inset: 0, borderRadius: 22, background: C.stackLower }}
          />
          <motion.section
            aria-label="Classic"
            initial={{ y: 0 }}
            animate={{ y: falling ? 640 : 0 }}
            transition={FALL}
            style={{
              position: 'relative', boxSizing: 'border-box', padding: 'clamp(12px, calc(5dvh - 16px), 26px) clamp(14px, 5vw, 22px)',
              background: C.tile, border: `1.5px solid ${C.classicGold}`, borderRadius: 22,
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'clamp(9px, 2dvh, 20px)', color: C.inkOnSurface.brand,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative' }}>
              <div aria-hidden="true" style={{position:'absolute', right: '3%', top: '14%', display:'flex', pointerEvents:'none'}}>
                {([
                  ['5','hearts',5], ['9','spades',9], ['4','clubs',4],
                ] as const).map(([rank,suit,value],i) => (
                  <div key={rank} style={{marginLeft: '-4cqw', transform: `translateY(${i===1 ? -3 : 4}px) rotate(${(i-1)*17}deg)`}}>
                    <CardComponent card={{id:rank+suit, rank,suit,value}} size="slot" width="10cqw" height="14cqw" insetRank={i < 2} />
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', color: C.classicGold }}>DEAL ME IN</div>
              <h2 style={{ margin: '2px 0 0', fontFamily: FONTS.display, fontWeight: 400, fontSize: L.titleSize, lineHeight: 1.08, color: C.inkOnSurface.brand }}>Classic</h2>
              <div style={{ fontSize: 14, lineHeight: 1.3, color: C.muted.classic }}>Race to the Score</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(5px, calc(2dvh - 6px), 12px)', borderRadius: 12 }}>
              {hasSave && (
                <button type="button" onClick={onContinue} style={OUTLINED}>CONTINUE</button>
              )}
              <button type="button" onClick={onQuickMatch} style={{
                width: '100%', height: 'clamp(44px, 7dvh, 59px)', borderRadius: 'inherit', border: 'none', background: C.classicGold,
                fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, letterSpacing: '0.18em', color: C.onGold, cursor: 'pointer',
              }}>
                QUICK MATCH
              </button>
              <button type="button" onClick={onSetTheTable} style={OUTLINED}>SET THE TABLE</button>
            </div>
          </motion.section>
        </div>

        {/* "How to play" (RP1, ruling 111): an outlined pill that opens the rules page; it fades with the rest. */}
        <motion.div {...fade} style={{ display: 'flex', justifyContent: 'center', marginTop: L.howToGap }}>
          <button type="button" onClick={onHowToPlay} style={{
            display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 22px', borderRadius: 999, border: `1.5px solid ${C.ink.brand}`, background: 'transparent',
            fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, color: C.ink.brand, cursor: 'pointer',
          }}>
            How to play
          </button>
        </motion.div>
      </div>

      {/* S-020: the privacy notice, a static page opened in a new tab. */}
      <motion.div {...fade} style={{ position: 'absolute', left: 0, right: 0, bottom: L.privacyBottom, display: 'flex', justifyContent: 'center' }}>
        <a href="/privacy.html" target="_blank" rel="noopener" style={{
          display: 'inline-flex', alignItems: 'center', height: 44, padding: '0 10px', fontSize: 13, fontWeight: 600, color: C.muted.brand,
          textDecoration: 'underline', textUnderlineOffset: 3,
        }}>
          Privacy
        </a>
      </motion.div>
    </div>
  );
}
