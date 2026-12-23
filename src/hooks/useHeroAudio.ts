import { useCallback, useEffect, useRef, useState } from 'react';

export function useHeroAudio(themeSrc?: string, ready = true) {
  const themeRef = useRef<HTMLAudioElement | null>(null);
  const userDisabledThemeRef = useRef(false);

  // Background Senya soundtrack defaults ON; visitors can toggle OFF anytime
  const [themeEnabled, setThemeEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const ensureElement = useCallback(() => {
    if (themeSrc && !themeRef.current) {
      const bgm = new Audio(themeSrc);
      bgm.loop = true;
      bgm.preload = 'auto';
      bgm.volume = 0.24;
      bgm.addEventListener('play', () => setIsPlaying(true));
      bgm.addEventListener('pause', () => setIsPlaying(false));
      themeRef.current = bgm;
    }
  }, [themeSrc]);

  const setThemeOn = useCallback(async () => {
    ensureElement();
    userDisabledThemeRef.current = false;
    setThemeEnabled(true);
    try {
      if (themeRef.current) {
        themeRef.current.volume = 0.24;
        await themeRef.current.play();
      }
    } catch {
      setIsPlaying(false);
    }
  }, [ensureElement]);

  const setThemeOff = useCallback(() => {
    userDisabledThemeRef.current = true;
    setThemeEnabled(false);
    if (themeRef.current) {
      themeRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const enableAndPlay = useCallback(async () => {
    if (userDisabledThemeRef.current) return;
    ensureElement();
    setThemeEnabled(true);
    try {
      if (themeRef.current && themeRef.current.paused) {
        themeRef.current.volume = 0.24;
        await themeRef.current.play();
      }
    } catch {
      setIsPlaying(false);
    }
  }, [ensureElement]);

  // Auto-start Senya theme once intro clears or keep retrying on user gestures until actually playing
  useEffect(() => {
    if (!ready) return;
    void enableAndPlay();

    const detach = () => {
      window.removeEventListener('pointerdown', resumeOnGesture);
      window.removeEventListener('touchstart', resumeOnGesture);
      window.removeEventListener('keydown', resumeOnGesture);
    };

    const resumeOnGesture = async () => {
      if (userDisabledThemeRef.current) {
        detach();
        return;
      }
      await enableAndPlay();
      if (themeRef.current && !themeRef.current.paused) {
        detach();
      }
    };

    window.addEventListener('pointerdown', resumeOnGesture, { passive: true });
    window.addEventListener('touchstart', resumeOnGesture, { passive: true });
    window.addEventListener('keydown', resumeOnGesture);
    return detach;
  }, [ready, enableAndPlay]);

  useEffect(() => {
    return () => {
      if (themeRef.current) {
        themeRef.current.pause();
        themeRef.current.src = '';
      }
    };
  }, []);

  return {
    themeEnabled,
    isPlaying,
    enableAndPlay,
    setThemeOn,
    setThemeOff,
  };
}
