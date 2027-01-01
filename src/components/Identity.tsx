import { C } from '../config/colors';
import calvin from '../assets/portraits/calvin.webp';
import nina from '../assets/portraits/nina.webp';
import rex from '../assets/portraits/rex.webp';
import jett from '../assets/portraits/jett.webp';

// The same spade cutout is used in the mark and the human player's badge.
const ACE = 'M11 100C-3 100 -4 86 6 80Q11 77 15 65L33 14Q37 0 52 0H65Q78 0 82 14L101 68Q104 77 109 81C116 87 115 100 104 100H70C57 100 56 88 65 83Q69 80 65 77H43Q38 80 43 84C50 90 47 100 36 100ZM56 20C51 31 36 38 36 50C36 60 48 63 54 56Q54 62 47 68H65Q58 62 58 56C65 63 76 60 76 50C76 38 61 31 56 20Z';

export function Wordmark({ width, dark = false }: {width: number | string; dark?: boolean}) {
  return (
    <svg viewBox="-2 -4 696 108" aria-label="STACKED" role="img" width={width} style={{ display: 'block', maxWidth: '100%' }} fill={dark ? C.ground.brand : C.ink.brand} fillRule="evenodd">
      <path d="M46 -2C73 -2 88 7 88 21C88 31 81 36 72 36C55 36 60 16 44 16C36 16 33 21 34 26C36 38 90 33 90 68C90 90 71 102 44 102C21 102 0 95 0 77C0 67 6 61 16 61C34 61 27 83 45 83C54 83 58 78 56 72C53 60 2 65 2 31C2 11 20 -2 46 -2Z"/>
<path transform="translate(92)" d="M10 0H87C101 0 103 42 88 42C73 42 79 19 67 19Q65 19 65 26V69C65 82 75 78 75 90Q75 100 62 100H35Q22 100 22 90C22 78 32 82 32 69V26Q32 19 30 19C18 19 24 42 9 42C-6 42 -4 0 10 0Z"/>
<path transform="translate(178)" fill={dark ? C.classicGold : C.accent.brand} d={ACE}/>
<path transform="translate(286)" d="M92 28C92 41 85 47 74 47C55 47 66 18 50 18C28 18 33 74 61 74C75 74 76 64 86 64C103 64 91 102 49 102C19 102 0 81 0 51C0 21 21 -2 52 -2C75 -2 92 9 92 28Z"/>
<path transform="translate(383)" d="M11 0H39C51 0 52 12 45 18Q40 22 40 29V43Q66 20 59 16C52 11 56 0 67 0H92C106 0 107 16 95 20Q84 24 67 43L91 74C96 81 105 79 105 90Q105 100 93 100H63C52 100 51 91 54 85Q57 80 40 61V72Q40 79 46 83C53 89 50 100 39 100H11C-2 100 -3 87 4 81Q9 77 9 68V32Q9 22 4 19C-3 13 -2 0 11 0Z"/>
<path transform="translate(491)" d="M11 0H78C91 0 95 34 82 34C68 34 74 18 49 18Q41 18 41 25V40H45C56 40 52 29 62 29Q70 29 70 48T62 67C52 67 56 56 45 56H41V75Q41 82 49 82C76 82 70 63 84 63C99 63 92 100 79 100H11C-2 100 -3 87 4 81Q9 77 9 68V32Q9 22 4 19C-3 13 -2 0 11 0Z"/>
<path transform="translate(588)" d="M11 0H49C84 0 104 17 104 50Q104 100 49 100H11C-2 100 -3 87 4 81Q9 77 9 68V32Q9 22 4 19C-3 13 -2 0 11 0ZM42 26V74Q42 82 49 82C72 82 72 18 49 18Q42 18 42 26Z"/>
    </svg>
  );
}

export function HouseAce({ size }: {size: number | string}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{flexShrink: 0}}>
      <circle cx="50" cy="50" r="50" fill={C.ground.classic} />
      <circle cx="50" cy="50" r="45" fill="none" stroke={C.classicGold} strokeWidth="2" />
      <path fill={C.classicGold} fillRule="evenodd" transform="translate(18 21) scale(.57)" d={ACE} />
    </svg>
  );
}

const portraits: Record<string, [string, string]> = {
  Calvin: [calvin, C.bot.beginner], Nina: [nina, C.bot.intermediate],
  Rex: [rex, C.bot.advanced], Jett: [jett, C.bot.expert],
};

export function Portrait({ name, size }: {name: string; size: number | string}) {
  const [src, color] = portraits[name.split(' ')[0]] ?? ['', C.line.classic];
  return <span aria-hidden="true" style={{
    display: 'inline-block', flexShrink: 0, width: size, height: size,
    borderRadius: '50%', backgroundColor: color, backgroundImage: src ? `url("${src}")` : undefined,
    backgroundPosition: 'center', backgroundSize: 'cover', boxShadow: `0 0 0 1px ${color}`,
  }} />;
}
