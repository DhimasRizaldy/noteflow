import { Audio } from 'expo-audio';
import { Platform } from 'react-native';

export enum SoundType {
  NOTIFICATION = 'notification',
  REMINDER = 'reminder',
  SUCCESS = 'success',
  ERROR = 'error',
  GENTLE = 'gentle',
  URGENT = 'urgent'
}

export class AudioService {
  private static isInitialized = false;

  static async initialize() {
    if (this.isInitialized) return;

    try {
      // Set audio mode for better compatibility
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      this.isInitialized = true;
      console.log('AudioService initialized successfully');
    } catch (error) {
      console.warn('Failed to initialize AudioService:', error);
    }
  }

  static async preloadSounds() {
    // Simplified for Expo Go compatibility
    console.log('Preloading sounds - simplified mode');
  }

  static async playSound(soundType: SoundType, volume: number = 1.0) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Simplified sound playback for Expo Go
      console.log(`Playing sound: ${soundType} at volume ${volume}`);
      
      // For Expo Go, we'll use a simple approach
      if (Platform.OS === 'web') {
        // Web-based beep
        this.playWebSound(soundType);
      } else {
        // For mobile in Expo Go, just log (sound will work in dev build)
        console.log(`Sound played: ${soundType}`);
      }
    } catch (error) {
      console.warn(`Failed to play sound ${soundType}:`, error);
      // Silent fail - don't disrupt user experience
    }
  }

  private static playWebSound(soundType: SoundType) {
    if (typeof window !== 'undefined' && window.AudioContext) {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different sound types
        const frequencies = {
          [SoundType.NOTIFICATION]: 800,
          [SoundType.REMINDER]: 600,
          [SoundType.SUCCESS]: 1000,
          [SoundType.ERROR]: 400,
          [SoundType.GENTLE]: 300,
          [SoundType.URGENT]: 1200,
        };
        
        oscillator.frequency.setValueAtTime(frequencies[soundType] || 800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      } catch (error) {
        console.warn('Web audio not supported:', error);
      }
    }
  }

  static async playNotificationSound() {
    await this.playSound(SoundType.NOTIFICATION, 0.8);
  }

  static async playReminderSound() {
    await this.playSound(SoundType.REMINDER, 0.6);
  }

  static async playSuccessSound() {
    await this.playSound(SoundType.SUCCESS, 0.7);
  }

  static async playErrorSound() {
    await this.playSound(SoundType.ERROR, 0.8);
  }

  static async playGentleSound() {
    await this.playSound(SoundType.GENTLE, 0.5);
  }

  static async playUrgentSound() {
    await this.playSound(SoundType.URGENT, 1.0);
  }

  static async cleanup() {
    try {
      console.log('AudioService cleanup - simplified mode');
      this.isInitialized = false;
    } catch (error) {
      console.warn('Failed to cleanup AudioService:', error);
    }
  }

  // Test function untuk mencoba berbagai suara
  static async testAllSounds() {
    const soundTypes = Object.values(SoundType);
    
    for (let i = 0; i < soundTypes.length; i++) {
      const soundType = soundTypes[i];
      console.log(`Playing sound: ${soundType}`);
      await this.playSound(soundType);
      
      // Wait 1 second between sounds
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}
