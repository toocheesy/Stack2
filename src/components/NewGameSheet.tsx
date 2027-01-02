import { PauseAction, PausePanel } from './PausePanel';

interface Props {
  open: boolean;
  onKeepPlaying: () => void;
  onNewGame: () => void;
}

export function NewGameSheet({ open, onKeepPlaying, onNewGame }: Props) {
  return (
    <PausePanel open={open} title="Start a new game?" context="QUICK MATCH">
      <p style={{ margin: '0 0 6px' }}>Your saved game will end.</p>
      <PauseAction primary onClick={onKeepPlaying}>Keep playing</PauseAction>
      <PauseAction onClick={onNewGame}>New game</PauseAction>
    </PausePanel>
  );
}
