import { useState, useEffect } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    let frame: number;
    let start: number | null = null;
    const duration = 2000; // 2 seconds to load

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const raw = Math.min(elapsed / duration, 1);
      // Ease out for slowing at end
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(Math.round(eased * 100));

      if (raw < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        // Loading complete — begin exit
        setTimeout(() => {
          setIsExiting(true);
          setTimeout(() => {
            onComplete();
          }, 600); // match fadeOut animation duration
        }, 300);
      }
    };

    // Small delay before starting to let the page settle
    const timeout = setTimeout(() => {
      frame = requestAnimationFrame(animate);
    }, 200);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[10000] flex items-center justify-center bg-white ${
        isExiting ? 'loading-exit' : ''
      }`}
      style={{ pointerEvents: isExiting ? 'none' : 'auto' }}
    >
      {/* Center dot */}
      <div className="loading-dot w-3 h-3 rounded-full bg-black" />

      {/* Progress counter — top right */}
      <span
        className="absolute top-6 right-6 text-black font-bold text-lg tracking-tight tabular-nums"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {progress}%
      </span>
    </div>
  );
}
