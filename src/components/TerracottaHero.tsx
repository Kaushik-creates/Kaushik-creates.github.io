import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
} from 'framer-motion';
import { ArrowUpRight, Asterisk, Menu, X } from 'lucide-react';
import { AVATAR_PORTRAIT_URL, HERO_PORTRAIT_URL } from '../config/portfolioConfig';
import { PortfolioProfile } from '../types/portfolio';
import { AudioController } from './AudioController';

interface TerracottaHeroProps {
  profile: PortfolioProfile;
  projectCount: number;
  preloaderDone: boolean;
  hasOwnerBar: boolean;
}

const PARTICLES = [
  { x: '12%', y: '24%', size: 3, dur: 7, delay: 0 },
  { x: '22%', y: '68%', size: 2, dur: 9, delay: 1.2 },
  { x: '34%', y: '18%', size: 3, dur: 8, delay: 0.4 },
  { x: '68%', y: '22%', size: 2, dur: 10, delay: 2.0 },
  { x: '78%', y: '56%', size: 3, dur: 7.5, delay: 0.8 },
  { x: '86%', y: '32%', size: 2, dur: 9.5, delay: 1.6 },
  { x: '52%', y: '14%', size: 2, dur: 8.5, delay: 0.3 },
  { x: '14%', y: '48%', size: 2, dur: 11, delay: 2.4 },
];

const CROSSHAIRS = [
  { top: '12%', left: '7%' },
  { top: '12%', left: '36%' },
  { top: '12%', left: '64%' },
  { top: '12%', left: '93%' },
  { top: '42%', left: '7%' },
  { top: '42%', left: '93%' },
  { top: '70%', left: '7%' },
  { top: '70%', left: '93%' },
  { top: '94%', left: '7%' },
  { top: '94%', left: '93%' },
];

export function TerracottaHero({
  profile,
  projectCount,
  preloaderDone,
  hasOwnerBar,
}: TerracottaHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cursorGlow, setCursorGlow] = useState({ x: 50, y: 50 });

  // Scroll-linked editorial parallax depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const scrollPortraitY = useTransform(scrollYProgress, [0, 1], [0, 68]);
  const scrollPortraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const scrollWatermarkX = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const scrollTitleY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const scrollCardY = useTransform(scrollYProgress, [0, 1], [0, -48]);

  // Subtle smooth mouse parallax springs (clean 2D drift, no 3D distortion)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 95, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 95, damping: 24 });
  const portraitX = useTransform(springX, [-0.5, 0.5], [-14, 14]);
  const portraitY = useTransform(springY, [-0.5, 0.5], [-8, 8]);
  const watermarkMouseX = useTransform(springX, [-0.5, 0.5], [16, -16]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
    setCursorGlow({ x: (nx + 0.5) * 100, y: (ny + 0.5) * 100 });
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: `Work (${String(projectCount).padStart(2, '0')})`, href: '#projects' },
    { label: 'Services (03)', href: '#services' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <section
      ref={sectionRef}
      id="home"
      className={`relative min-h-[100svh] bg-[#08080A] px-2.5 sm:px-6 lg:px-10 ${
        hasOwnerBar ? 'pt-3 pb-6' : 'py-2.5 sm:py-6 lg:py-8'
      } flex items-stretch overflow-hidden`}
    >
      {/* Ambient dark amber-red diagonal glowing streaks behind hero frame (desktop only for snappy mobile GPUs) */}
      <div aria-hidden="true" className="hidden lg:block pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-32 -left-40 w-[160%] h-72 rotate-[26deg] amber-streak opacity-45 blur-xl" />
        <div className="absolute bottom-10 -right-40 w-[130%] h-56 rotate-[-18deg] amber-streak opacity-30 blur-2xl" />
      </div>

      {/* Main Terracotta Framed Canvas */}
      <div
        ref={heroRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          mouseX.set(0);
          mouseY.set(0);
        }}
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto rounded-xl sm:rounded-2xl overflow-hidden border border-[#EA6534]/50 shadow-[0_0_90px_rgba(214,79,34,0.28)] flex flex-col justify-between min-h-[calc(100svh-1.25rem)] sm:min-h-[680px]"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #EA6534 0%, #E05A2B 44%, #C84419 100%)',
        }}
      >
        {/* Subtle cursor warm spotlight glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(480px circle at ${cursorGlow.x}% ${cursorGlow.y}%, rgba(255, 200, 148, 0.22), transparent 65%)`,
          }}
        />

        {/* Animated subtle architectural grid lines */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: preloaderDone ? 1 : 0 }}
          transition={{ duration: 0.9 }}
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute inset-y-0 left-[7%] w-px bg-white/15" />
          <div className="absolute inset-y-0 left-[36%] hidden md:block w-px bg-white/12" />
          <div className="absolute inset-y-0 left-[64%] hidden md:block w-px bg-white/12" />
          <div className="absolute inset-y-0 left-[93%] w-px bg-white/15" />
          <div className="absolute inset-x-0 top-[12%] h-px bg-white/18" />
          <div className="absolute inset-x-0 top-[42%] h-px bg-white/10" />
          <div className="absolute inset-x-0 top-[70%] h-px bg-white/10" />
          <div className="absolute inset-x-0 top-[94%] h-px bg-white/15" />

          {/* Crosshairs (+) */}
          {CROSSHAIRS.map((pos, idx) => (
            <motion.span
              key={idx}
              style={{ top: pos.top, left: pos.left }}
              animate={{ opacity: [0.45, 0.95, 0.45], scale: [1, 1.18, 1] }}
              transition={{ duration: 3.5 + (idx % 3), repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-sm text-white/75 select-none"
            >
              +
            </motion.span>
          ))}
        </motion.div>

        {/* Floating glowing ambient dust motes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
              className={`${i >= 4 ? 'hidden sm:block ' : ''}absolute rounded-full bg-[#FFE2C6]/80 shadow-[0_0_8px_rgba(255,226,198,0.85)]`}
              animate={{ y: [-12, 16, -12], x: [-6, 6, -6], opacity: [0.25, 0.85, 0.25] }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Top Navigation Bar inside Terracotta Frame */}
        <motion.header
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: preloaderDone ? 0 : -24, opacity: preloaderDone ? 1 : 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-30 flex items-center justify-between gap-4 px-5 sm:px-10 lg:px-14 h-[74px]"
        >
          <a
            href="#home"
            className="text-base sm:text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Portfolio<sup className="text-[10px] font-normal ml-0.5">®</sup>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-xs font-medium text-white/90"
          >
            {navLinks.map((item, idx) => (
              <motion.a
                key={item.href}
                href={item.href}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: preloaderDone ? 1 : 0, y: preloaderDone ? 0 : -10 }}
                transition={{ duration: 0.45, delay: 0.12 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative hover:text-white transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-white hover:after:w-full after:transition-all after:duration-300"
              >
                {item.label}
              </motion.a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <AudioController preloaderDone={preloaderDone} />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="inline-flex flex-col items-end justify-center gap-1.5 w-10 h-10 rounded-lg hover:bg-black/15 transition-colors cursor-pointer"
            >
              {menuOpen ? (
                <X className="w-5 h-5 text-white mx-auto" />
              ) : (
                <span className="flex flex-col items-end gap-1.5 w-7 mx-auto" aria-hidden="true">
                  <span className="block h-[2px] w-7 bg-white rounded-full" />
                  <span className="block h-[2px] w-5 bg-white rounded-full" />
                </span>
              )}
            </button>
          </div>
        </motion.header>

        {/* Full-screen / Slide-down Navigation Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-x-0 top-[74px] z-40 mx-4 sm:mx-10 rounded-2xl bg-[#0E0E10]/96 border border-[#EA6534]/40 backdrop-blur-xl p-6 shadow-2xl"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="py-3 px-3 text-base font-medium text-[#F5F0EB] hover:text-[#EA6534] border-b border-white/10 last:border-b-0 flex items-center justify-between transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-60" />
                  </a>
                ))}
              </div>
              <div className="mt-4 pt-3 flex items-center gap-2 text-xs text-[#A69F99]">
                <Menu className="w-3.5 h-3.5" />
                <span>Kaushik Jain · Aspiring Business Analyst</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Kinetic background display watermark gliding smoothly on scroll */}
        <motion.div
          aria-hidden="true"
          style={{ x: scrollWatermarkX }}
          className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[16%] flex justify-center overflow-hidden select-none"
        >
          <motion.p
            style={{
              x: watermarkMouseX,
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(4.8rem, 16vw, 14.5rem)',
            }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: preloaderDone ? 1 : 0, y: preloaderDone ? 0 : 24 }}
            transition={{ duration: 1.0, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="font-extrabold uppercase tracking-[-0.04em] leading-none text-white/[0.11] whitespace-nowrap"
          >
            {(profile.fullName || 'KAUSHIK').split(' ')[0]}
          </motion.p>
        </motion.div>

        {/* Subtle slow-rotating geometric orbital arc behind portrait */}
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] lg:w-[680px] lg:h-[680px] rounded-full border border-dashed border-white/[0.12]"
        />

        {/* Center Portrait — crisp bold editorial scale with smooth mouse + scroll parallax */}
        <div className="pointer-events-none absolute inset-x-0 top-[44px] sm:top-[28px] lg:top-[22px] bottom-0 flex items-end justify-center overflow-hidden">
          <motion.div
            style={{ y: scrollPortraitY, scale: scrollPortraitScale }}
            className="relative w-full max-w-[540px] sm:max-w-[700px] lg:max-w-[820px] h-full flex items-end justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{
                opacity: preloaderDone ? 1 : 0,
                y: preloaderDone ? 0 : 36,
                scale: preloaderDone ? 1 : 0.96,
              }}
              transition={{ duration: 0.95, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              style={{ x: portraitX, y: portraitY }}
              className="relative w-full h-full flex items-end justify-center"
            >
              <img
                src={
                  !profile.heroImageUrl ||
                  profile.heroImageUrl.includes('kaushik_side_hero_') ||
                  profile.heroImageUrl.includes('kaushik_hero_cutout.png')
                    ? HERO_PORTRAIT_URL
                    : profile.heroImageUrl
                }
                alt={profile.heroImageAlt || 'Kaushik Jain portrait'}
                width={896}
                height={1200}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain object-bottom origin-bottom scale-[1.16] sm:scale-[1.14] lg:scale-[1.18] select-none"
                style={{
                  filter: 'saturate(1.04) contrast(1.02)',
                }}
              />
            </motion.div>
          </motion.div>

          {/* Subtle bottom readability fade keeping suit sharp and clear */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24 bg-gradient-to-t from-[#D64F22]/45 via-[#E05A2B]/15 to-transparent"
          />
        </div>

        {/* Bottom Overlay Row: Balanced Medium Typography (Left) + Let's Talk Card (Right) */}
        <div className="relative z-20 px-5 sm:px-10 lg:px-14 pb-7 sm:pb-10 pt-56 sm:pt-72 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          {/* Bottom Left: ©2026 + Animated Mask Reveal Wordmark */}
          <motion.div style={{ y: scrollTitleY }} className="max-w-full">
            <motion.p
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: preloaderDone ? 1 : 0, x: preloaderDone ? 0 : -12 }}
              transition={{ duration: 0.6, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm font-medium text-white/90 tracking-wide mb-1 font-mono"
            >
              ©2026
            </motion.p>
            <h1
              className="flex flex-wrap gap-x-[0.26em] wordmark-shimmer font-extrabold uppercase tracking-[-0.03em] leading-[0.94] select-none overflow-hidden"
              style={{ fontSize: 'clamp(2.1rem, 4.9vw, 4.35rem)' }}
            >
              {(profile.fullName || 'KAUSHIK JAIN')
                .toUpperCase()
                .split(' ')
                .map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden">
                    <motion.span
                      className="inline-block"
                      initial={{ y: '105%', opacity: 0 }}
                      animate={{
                        y: preloaderDone ? '0%' : '105%',
                        opacity: preloaderDone ? 1 : 0,
                      }}
                      transition={{
                        duration: 0.72,
                        delay: 0.28 + idx * 0.1,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
            </h1>
          </motion.div>

          {/* Bottom Right: Matte Black Let's Talk Card with Animated Border Glow & Scroll Drift */}
          <motion.div style={{ y: scrollCardY }} className="self-start lg:self-end shrink-0">
          <motion.a
            href="#contact"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{
              opacity: preloaderDone ? 1 : 0,
              y: preloaderDone ? 0 : 24,
              scale: preloaderDone ? 1 : 0.96,
            }}
            transition={{ duration: 0.75, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -5, rotateX: 3, rotateY: -3 }}
            whileTap={{ scale: 0.98 }}
            className="pointer-events-auto group relative p-[1.5px] rounded-xl overflow-hidden self-start lg:self-end shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 glow-border-trace opacity-60 group-hover:opacity-100 transition-opacity"
            />
            <div className="relative bg-[#0E0E10] rounded-[11px] p-3.5 sm:p-4 flex items-center gap-3.5 min-w-[270px] sm:min-w-[300px]">
              <img
                src={AVATAR_PORTRAIT_URL}
                alt="Kaushik Jain"
                width={72}
                height={72}
                decoding="async"
                className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-lg object-cover object-top bg-[#C85328] shrink-0"
              />
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#A69F99]">Let&apos;s Talk</span>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                    className="text-white/60 group-hover:text-[#EA6534] transition-colors"
                  >
                    <Asterisk className="w-3.5 h-3.5" />
                  </motion.span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white truncate">
                  {profile.fullName}
                </p>
                <p className="text-[11px] text-[#A69F99] truncate">Aspiring Business Analyst</p>
              </div>
              <span className="w-9 h-9 rounded-md bg-white text-[#0E0E10] group-hover:bg-[#EA6534] group-hover:text-white flex items-center justify-center transition-colors shrink-0 self-end">
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </div>
          </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
