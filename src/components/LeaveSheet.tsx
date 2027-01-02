import { PauseAction, PausePanel } from './PausePanel';

interface Props {
  open: boolean;
  onKeepPlaying: () => void;
  onLeave: () => void;
}

export function LeaveSheet({ open, onKeepPlaying, onLeave }: Props) {
  return (
    <PausePanel open={open} title="Leave this game?" context="CLASSIC · PAUSED">
      <p style={{ margin: '0 0 6px' }}>Your game is saved. Tap CONTINUE on the home screen to pick it up right where you left off.</p>
      <PauseAction primary onClick={onKeepPlaying}>Keep playing</PauseAction>
      <PauseAction onClick={onLeave}>Leave game</PauseAction>
    </PausePanel>
  );
}
