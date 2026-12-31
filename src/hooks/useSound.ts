import { useCallback } from 'react';
import { useSystem } from '@/stores/useSystem';
import { sound } from '@/utils/sound';

export function useSound(): [boolean, () => void] {
  const enabled = useSystem((state) => state.sound);
  const toggle = useCallback(async () => {
    const { sound: current, phase, toggleSound } = useSystem.getState();
    toggleSound();
    await sound.setEnabled(!current);
    if (current) return;
    if (phase === 'intro') sound.power();
    else sound.click();
  }, []);
  return [enabled, toggle];
}
