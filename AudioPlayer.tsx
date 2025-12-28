
import React, { useEffect, useRef } from 'react';

const AudioPlayer: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (isPlaying && !audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;

      // Create a drone (religious/dark ambient feel)
      const playDrone = (freq: number, type: OscillatorType, gainVal: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + 2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
      };

      playDrone(55, 'sawtooth', 0.05); // Low rumble
      playDrone(110, 'sine', 0.1);    // Mid drone
      playDrone(165, 'triangle', 0.05); // Eerie harmonic
    }

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [isPlaying]);

  return null;
};

export default AudioPlayer;
