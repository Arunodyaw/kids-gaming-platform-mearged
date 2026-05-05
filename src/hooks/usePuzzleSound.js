import { useCallback, useEffect, useState } from 'react';
import { soundManager } from '../utils/PuzzleSoundManager';

/**
 * Custom Hook: usePuzzleSound
 * 
 * Usage in your puzzle game component:
 * const { playCelebration, setSoundEnabled, isSoundEnabled, setVolume } = usePuzzleSound();
 * 
 * When puzzle is completed:
 * playCelebration();
 */
export function usePuzzleSound() {
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [volume, setVolumeState] = useState(1);

  // Play celebration sound
  const playCelebration = useCallback(() => {
    soundManager.playCelebration();
  }, []);

  // Enable/disable sound
  const setSoundEnabled = useCallback((enabled) => {
    soundManager.setSoundEnabled(enabled);
    setSoundEnabledState(enabled);
  }, []);

  // Check if sound is enabled
  const isSoundEnabled = useCallback(() => {
    return soundManager.isSoundEnabled();
  }, []);

  // Set volume (0 to 1)
  const setVolume = useCallback((vol) => {
    soundManager.setVolume(vol);
    setVolumeState(vol);
  }, []);

  // Stop sound
  const stopSound = useCallback(() => {
    soundManager.stop();
  }, []);

  // Get volume
  const getVolume = useCallback(() => {
    return soundManager.getVolume();
  }, []);

  return {
    playCelebration,
    setSoundEnabled,
    isSoundEnabled,
    setVolume,
    stopSound,
    getVolume,
    soundEnabled,
    volume
  };
}

export default usePuzzleSound;
