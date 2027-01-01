import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const isTouchViewport = window.innerWidth < 1024;
    const duration = isTouchViewport ? 380 : 540;
    let raf = 0;
    let hideTimer = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        hideTimer = window.setTimeout(() => {
          setVisible(false);
          doneTimer = window.setTimeout(onComplete, 180);
        }, 60);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
          className="fixed inset-0 z-[100] bg-[#0B0B0D] flex flex-col items-center justify-center cursor-pointer overflow-hidden"
        >
          {/* Animated crosshair grid lines */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-8 sm:inset-14 border border-[#E05A2B]/25 pointer-events-none"
          >
            <span className="absolute -top-2.5 -left-2 text-[#EA6534] font-mono text-sm">+</span>
            <span className="absolute -top-2.5 -right-2 text-[#EA6534] font-mono text-sm">+</span>
            <span className="absolute -bottom-2.5 -left-2 text-[#EA6534] font-mono text-sm">+</span>
            <span className="absolute -bottom-2.5 -right-2 text-[#EA6534] font-mono text-sm">+</span>
            <div className="absolute inset-x-0 top-1/2 h-px bg-[#E05A2B]/15" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-[#E05A2B]/15" />
          </motion.div>

          {/* Center wireframe emblem */}
          <motion.div
            initial={{ opacity: 0, rotate: -15, scale: 0.85 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-16 h-16 mb-8 flex items-center justify-center"
          >
            <div className="absolute inset-0 border border-[#EA6534]/70 rotate-45" />
            <div className="absolute inset-2 border border-[#F5F0EB]/40" />
            <span className="font-mono text-xs text-[#EA6534] tracking-widest">KJ</span>
          </motion.div>

          <p className="font-mono text-[11px] sm:text-xs tracking-[0.22em] text-[#F5F0EB]/85 text-center px-6">
            LOADING KAUSHIK JAIN // PORTFOLIO ©2026
          </p>

          <div className="mt-5 w-52 sm:w-64 h-px bg-white/15 relative overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#D64F22] to-[#FFA96E]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-3 font-mono text-xs text-[#EA6534] tabular-nums">{progress}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
