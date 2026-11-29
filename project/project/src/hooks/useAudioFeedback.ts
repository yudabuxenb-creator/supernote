import { useCallback, useRef } from 'react';

type SoundType = 'success' | 'error' | 'offer' | 'click';

function createBeep(frequency: number, duration: number, volume: number, type: OscillatorType = 'sine'): void {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close(), duration * 1000 + 100);
  } catch {
    // Audio not available
  }
}

function vibrate(pattern: number | number[]): void {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Vibration not available
  }
}

export function useAudioFeedback() {
  const unlockedRef = useRef(false);

  const unlock = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    // Play a silent beep to unlock audio on mobile
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        if (ctx.state === 'suspended') ctx.resume();
        ctx.close();
      }
    } catch {
      // ignore
    }
  }, []);

  const playSound = useCallback((type: SoundType) => {
    switch (type) {
      case 'success':
        createBeep(880, 0.15, 0.2, 'sine');
        setTimeout(() => createBeep(1320, 0.1, 0.15, 'sine'), 80);
        vibrate([60, 40, 60]);
        break;
      case 'error':
        createBeep(200, 0.3, 0.2, 'square');
        vibrate([200]);
        break;
      case 'offer':
        createBeep(660, 0.1, 0.15, 'sine');
        setTimeout(() => createBeep(880, 0.1, 0.15, 'sine'), 60);
        setTimeout(() => createBeep(1100, 0.15, 0.15, 'sine'), 120);
        vibrate([50, 30, 50, 30, 80]);
        break;
      case 'click':
        createBeep(600, 0.05, 0.08, 'sine');
        vibrate(20);
        break;
    }
  }, []);

  return { playSound, unlock };
}
