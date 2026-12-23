import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { SkipForward } from 'lucide-react';

interface LoadingIntroScreenProps {
  onComplete: (withAudio?: boolean) => void;
}

export function LoadingIntroScreen({ onComplete }: LoadingIntroScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const policyBlockedRef = useRef(false);
  const unmutedByGestureRef = useRef(false);
  const [pointerBottom, setPointerBottom] = useState(false);

  const finishIntro = (withAudio = true) => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete(withAudio);
  };

  const unlockIntroAudio = () => {
    const video = videoRef.current;
    if (!video) return;
    unmutedByGestureRef.current = true;
    policyBlockedRef.current = false;
    video.defaultMuted = false;
    video.muted = false;
    video.volume = 1.0;
    if (video.paused) {
      void video.play().catch(() => {});
    }
  };

  // Never block page scrolling: scrolling down dismisses the intro smoothly; non-Escape keys unmute audio
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 24) {
        finishIntro(true);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro(true);
      } else {
        unlockIntroAudio();
      }
    };
    const onWindowTouch = () => unlockIntroAudio();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onWindowTouch, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onWindowTouch);
    };
  }, []);

  // Highlight Skip Intro when pointer moves toward bottom edge
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      setPointerBottom(e.clientY >= window.innerHeight * 0.58);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Play intro once through (~6.92s) with sound when permitted; avoid canplay mute-flicker when policy blocks cold unmuted audio
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    let inFlight = false;
    let safetyTimer: number | undefined;

    const armSafetyFallback = () => {
      window.clearTimeout(safetyTimer);
      const fallbackMs =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.ceil(video.duration * 1000) + 2500
          : 13000;
      safetyTimer = window.setTimeout(() => {
        if (!cancelled) finishIntro(true);
      }, fallbackMs);
    };

    const ensurePlay = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;
      video.loop = false;
      try {
        if (policyBlockedRef.current && !unmutedByGestureRef.current) {
          if (video.paused) {
            video.muted = true;
            await video.play().catch(() => {});
          }
          return;
        }
        if (!video.paused && !video.muted) return;
        video.defaultMuted = false;
        video.muted = false;
        video.volume = 1.0;
        await video.play();
      } catch (err) {
        if (cancelled) return;
        const isPolicyBlock =
          err instanceof DOMException && err.name === 'NotAllowedError';
        if (isPolicyBlock) {
          policyBlockedRef.current = true;
          video.muted = true;
          if (video.paused) {
            void video.play().catch(() => {});
          }
        }
      } finally {
        inFlight = false;
      }
    };

    armSafetyFallback();
    void ensurePlay();
    const onCanPlay = () => void ensurePlay();
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('loadedmetadata', armSafetyFallback);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('loadedmetadata', armSafetyFallback);
    };
  }, []);

  const handleTouchScreen = () => {
    unlockIntroAudio();
  };

  return (
    <motion.div
      key="local-loading-intro"
      data-intro-overlay="true"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      onPointerDown={handleTouchScreen}
      className="fixed inset-0 z-[60] touch-pan-y overflow-hidden bg-[#121624]"
    >
      {/* One-Shot Intro Video (~9s): Automatically Opens Portfolio on End, Skip, or Scroll */}
      <video
        ref={videoRef}
        src="/media/loading-intro.mp4"
        poster="/media/loading-intro-poster.webp"
        autoPlay
        playsInline
        preload="auto"
        onEnded={() => finishIntro(true)}
        onError={() => finishIntro(true)}
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Blended Twilight-Indigo Atmospheric Mist Glow Matching Video Palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
        style={{
          background:
            'linear-gradient(to top, rgba(16, 20, 34, 0.72) 0%, rgba(22, 27, 46, 0.25) 55%, transparent 100%)',
        }}
      />

      {/* Blended Bottom Skip Intro Control */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center pb-7">
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            finishIntro(true);
          }}
          onClick={(e) => {
            e.stopPropagation();
            finishIntro(true);
          }}
          className={`inline-flex items-center gap-2 rounded-sm border px-5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] backdrop-blur-md transition-all duration-300 ${
            pointerBottom
              ? 'border-[#C7D2FE]/45 bg-[#202740]/55 text-[#F1F5F9] opacity-100 shadow-[0_4px_24px_rgba(12,16,30,0.45)]'
              : 'border-[#94A3B8]/25 bg-[#181E32]/35 text-[#CBD5E1]/80 opacity-65 hover:border-[#C7D2FE]/45 hover:bg-[#202740]/55 hover:text-white hover:opacity-100'
          }`}
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5 opacity-80" />
        </button>
      </div>
    </motion.div>
  );
}
