/**
 * Sound Utility for Puzzle Games
 * Plays celebration sound when puzzle is completed
 */

class PuzzleSoundManager {
  constructor() {
    this.celebrationAudio = null;
    this.soundPath = '/sounds/celebration.mp3';
    this.isEnabled = true;
    
    // Initialize audio on first load
    this.initializeAudio();
  }

  /**
   * Initialize the audio element
   */
  initializeAudio() {
    if (typeof window === 'undefined') return; // SSR safety

    try {
      this.celebrationAudio = new Audio(this.soundPath);
      this.celebrationAudio.preload = 'auto';
    } catch (error) {
      console.warn('Could not initialize celebration audio:', error);
    }
  }

  /**
   * Play celebration sound on puzzle completion
   */
  playCelebration() {
    if (!this.isEnabled || !this.celebrationAudio) {
      return;
    }

    try {
      // Reset audio to beginning
      this.celebrationAudio.currentTime = 0;
      
      // Play the audio
      const playPromise = this.celebrationAudio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('✨ Celebration sound playing');
          })
          .catch((error) => {
            console.warn('Could not play celebration sound:', error);
          });
      }
    } catch (error) {
      console.warn('Error playing celebration sound:', error);
    }
  }

  /**
   * Enable/disable sound
   */
  setSoundEnabled(enabled) {
    this.isEnabled = enabled;
  }

  /**
   * Check if sound is enabled
   */
  isSoundEnabled() {
    return this.isEnabled;
  }

  /**
   * Stop currently playing sound
   */
  stop() {
    if (this.celebrationAudio) {
      this.celebrationAudio.pause();
      this.celebrationAudio.currentTime = 0;
    }
  }

  /**
   * Set volume (0 to 1)
   */
  setVolume(volume) {
    if (this.celebrationAudio) {
      this.celebrationAudio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  /**
   * Get current volume
   */
  getVolume() {
    return this.celebrationAudio ? this.celebrationAudio.volume : 1;
  }
}

// Export singleton instance
export const soundManager = new PuzzleSoundManager();

export default PuzzleSoundManager;
