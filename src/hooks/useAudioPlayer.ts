/**
 * Custom hook for audio playback
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { UseAudioPlayerReturn, APIError } from '../types';

interface UseAudioPlayerOptions {
  apiUrl?: string;
  autoPlay?: boolean;
  volume?: number;
}

export function useAudioPlayer(
  options: UseAudioPlayerOptions = {}
): UseAudioPlayerReturn {
  const {
    apiUrl = 'http://192.168.4.54:3001',
    autoPlay = false,
    volume: initialVolume = 0.8,
  } = options;

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [volume, setVolumeState] = useState<number>(initialVolume);
  const [error, setError] = useState<APIError | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  /**
   * Initialize audio element
   */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
      audioRef.current.volume = volume;

      // Event listeners
      const handleEnded = () => {
        setIsPlaying(false);
        setCurrentFile(null);
      };

      const handleError = (e: Event) => {
        const audioError = new Error('Audio playback failed') as APIError;
        audioError.status = 500;
        setError(audioError);
        setIsPlaying(false);
      };

      audioRef.current.addEventListener('ended', handleEnded);
      audioRef.current.addEventListener('error', handleError);

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener('ended', handleEnded);
          audioRef.current.removeEventListener('error', handleError);
          audioRef.current.pause();
          audioRef.current = null;
        }
      };
    }
  }, []);

  /**
   * Update volume when it changes
   */
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  /**
   * Play audio file
   */
  const play = useCallback(
    async (soundFile: string): Promise<void> => {
      if (!audioRef.current) return;

      setError(null);

      try {
        // Stop current playback if any
        if (isPlaying) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }

        // Set new audio source
        const audioUrl = `${apiUrl}/api/media/${soundFile}`;
        audioRef.current.src = audioUrl;
        
        setCurrentFile(soundFile);
        setIsPlaying(true);

        // Play audio
        await audioRef.current.play();
      } catch (err) {
        const playError = new Error('Failed to play audio') as APIError;
        playError.status = 500;
        setError(playError);
        setIsPlaying(false);
        setCurrentFile(null);
      }
    },
    [apiUrl, isPlaying]
  );

  /**
   * Pause audio playback
   */
  const pause = useCallback(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [isPlaying]);

  /**
   * Stop audio playback
   */
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentFile(null);
    }
  }, []);

  /**
   * Set volume
   */
  const setVolume = useCallback((newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolumeState(clampedVolume);
  }, []);

  return {
    play,
    pause,
    stop,
    isPlaying,
    currentFile,
    volume,
    setVolume,
    error,
  };
}
