import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const ITEMS = [
  'BUSINESS ANALYTICS',
  'POWER BI',
  'POWER QUERY',
  'MICROSOFT EXCEL',
  'MIS REPORTING',
  'PYTHON & PANDAS',
  'DATA STORYTELLING',
  'STATISTICAL ANALYSIS',
];

export function MotionBanner() {
  const bandRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });
  const skewX = useTransform(scrollYProgress, [0, 0.5, 1], [-2, 0, 2]);
  const shiftX = useTransform(scrollYProgress, [0, 1], ['0%', '-6%']);

  return (
    <div
      ref={bandRef}
      aria-hidden="true"
      className="relative z-10 overflow-hidden bg-[#0E0E10] border-y border-[#EA6534]/30 py-4 select-none"
    >
      <motion.div style={{ x: shiftX, skewX }} className="flex w-max">
        {[0, 1, 2].map((copy) => (
          <motion.div
            key={copy}
            animate={{ x: ['0%', '-100%'] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="flex items-center shrink-0 gap-8 pr-8"
          >
            {ITEMS.map((label) => (
              <span key={`${copy}-${label}`} className="inline-flex items-center gap-8">
                <span
                  className="text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#F5F0EB]/80 uppercase whitespace-nowrap"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {label}
                </span>
                <span className="text-[#EA6534] text-sm font-mono">+</span>
              </span>
            ))}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
