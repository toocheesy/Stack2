import { PauseAction, PausePanel, SharingPreference } from './PausePanel';

interface Props {
  open: boolean;
  onDone: () => void;
}

export function HomeSettingsSheet({ open, onDone }: Props) {
  return (
    <PausePanel open={open} title="Settings" context="HOME">
      <SharingPreference />
      <PauseAction primary onClick={onDone}>Done</PauseAction>
    </PausePanel>
  );
}
