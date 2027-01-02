import { PauseAction, PausePanel, SharingPreference } from './PausePanel';

interface Props {
  open: boolean;
  /** "CLASSIC". */
  modeWord: string;
  round: number;
  hand: number;
  onDone: () => void;
  onTutorial: () => void;
}

export function GameSettingsSheet({ open, modeWord, round, hand, onDone, onTutorial }: Props) {
  return (
    <PausePanel open={open} title="Settings" context={`PAUSED · ${modeWord} · ROUND ${round} · HAND ${hand}`}>
      <PauseAction onClick={onTutorial}>
        <span>Tutorial</span>
        <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 4, letterSpacing: 0 }}>A tour of the table, one part at a time.</span>
      </PauseAction>
      <SharingPreference />
      <PauseAction primary onClick={onDone}>Done</PauseAction>
    </PausePanel>
  );
}
