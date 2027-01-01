import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { AMBIENT_AUDIO_STREAM_URL } from '../config/portfolioConfig';
import { ambientAudio, PORTFOLIO_TRACKS, TrackId } from '../utils/ambientAudio';

interface AudioControllerProps {
  preloaderDone: boolean;
}

export function AudioController({ preloaderDone }: AudioControllerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.36);
  const [trackId, setTrackId] = useState<TrackId>('sunset-groove');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const currentIndex = Math.max(
    0,
    PORTFOLIO_TRACKS.findIndex((t) => t.id === trackId),
  );
  const currentTrack = PORTFOLIO_TRACKS[currentIndex];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!preloaderDone) return;
    const t = window.setTimeout(() => {
      setShowPrompt(true);
    }, 900);
    return () => window.clearTimeout(t);
  }, [preloaderDone]);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!popoverOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        window.innerWidth >= 1024 &&
        containerRef.current &&
        target &&
        !containerRef.current.contains(target)
      ) {
        setPopoverOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [popoverOpen]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const togglePlay = async () => {
    setShowPrompt(false);
    if (isPlaying) {
      ambientAudio.stop();
      setIsPlaying(false);
    } else {
      const ok = await ambientAudio.start(AMBIENT_AUDIO_STREAM_URL, trackId);
      setIsPlaying(ok);
    }
  };

  const handleSelectTrack = async (nextId: TrackId) => {
    setShowPrompt(false);
    setTrackId(nextId);
    if (isPlaying) {
      ambientAudio.setTrack(nextId);
    } else {
      const ok = await ambientAudio.start(AMBIENT_AUDIO_STREAM_URL, nextId);
      setIsPlaying(ok);
    }
  };

  const handleStepTrack = async (delta: number) => {
    const next =
      PORTFOLIO_TRACKS[(currentIndex + delta + PORTFOLIO_TRACKS.length) % PORTFOLIO_TRACKS.length];
    await handleSelectTrack(next.id);
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    ambientAudio.setVolume(next);
  };

  const playlistContent = (
    <>
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <p className="text-sm lg:text-xs font-semibold text-white truncate">
            {currentTrack.title}
          </p>
          <p className="text-xs lg:text-[11px] text-[#A69F99] truncate">
            {currentTrack.mood} · {isPlaying ? 'Playing' : 'Paused'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleStepTrack(-1)}
            aria-label="Previous song"
            className="w-9 h-9 lg:w-7 lg:h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
          </button>
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            className="w-10 h-10 lg:w-8 lg:h-8 rounded-full bg-[#E05A2B] hover:bg-[#EA6534] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
            ) : (
              <Play className="w-4 h-4 lg:w-3.5 lg:h-3.5 ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void handleStepTrack(1)}
            aria-label="Next song"
            className="w-9 h-9 lg:w-7 lg:h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
          </button>
        </div>
      </div>

      {/* Song selector */}
      <div className="mt-3 space-y-1.5 lg:space-y-1">
        <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#A69F99] mb-1.5">
          Choose a Track
        </p>
        {PORTFOLIO_TRACKS.map((track) => {
          const active = track.id === trackId;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => void handleSelectTrack(track.id)}
              className={`w-full min-h-[46px] lg:min-h-0 px-3 py-2.5 lg:px-2.5 lg:py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#E05A2B]/20 border border-[#EA6534]/50 text-white'
                  : 'hover:bg-white/5 border border-transparent text-[#F5F0EB]/85'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm lg:text-xs font-medium truncate">{track.title}</p>
                <p className="text-xs lg:text-[10px] text-[#A69F99] truncate">{track.mood}</p>
              </div>
              {active && isPlaying && (
                <span className="w-2 h-2 rounded-full bg-[#EA6534] shrink-0 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 lg:mt-3.5 pt-3 border-t border-white/10">
        <div className="flex items-center justify-between text-xs lg:text-[11px] text-[#A69F99] mb-2 lg:mb-1.5">
          <span>Volume</span>
          <span className="font-mono tabular-nums">{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          aria-label="Music volume"
          className="w-full h-2 accent-[#EA6534] cursor-pointer"
        />
      </div>
    </>
  );

  const renderEqualizerBars = () => (
    <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
      {[0.4, 0.9, 0.6, 1.0].map((height, i) => (
        <motion.span
          key={i}
          className="w-[2px] rounded-full bg-white"
          animate={
            isPlaying
              ? { height: [`${height * 30}%`, `${height * 100}%`, `${height * 40}%`] }
              : { height: '25%' }
          }
          transition={
            isPlaying
              ? { duration: 0.7 + i * 0.14, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.25 }
          }
        />
      ))}
    </span>
  );

  return (
    <div ref={containerRef} className="relative">
      {/* Main nav audio toggle + playlist button (accessible on mobile, tablet & desktop) */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
          className="inline-flex items-center gap-2 min-h-[36px] sm:min-h-[34px] px-3 py-1.5 rounded-full bg-black/25 hover:bg-black/40 border border-white/20 backdrop-blur-md text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          {renderEqualizerBars()}
          <span className="hidden sm:inline max-w-[130px] truncate">
            {isPlaying ? currentTrack.title : 'Music'}
          </span>
          {isPlaying ? (
            <Volume2 className="w-3.5 h-3.5 sm:hidden" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 sm:hidden" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setPopoverOpen((p) => !p)}
          aria-label="Choose songs and audio controls"
          aria-expanded={popoverOpen}
          className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-black/25 hover:bg-black/40 border border-white/20 text-white/95 transition-colors cursor-pointer shrink-0"
        >
          {popoverOpen ? <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <Music className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
        </button>
      </div>

      {/* Desktop anchored dropdown (lg+) */}
      <AnimatePresence>
        {popoverOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="hidden lg:block absolute right-0 mt-2 w-72 rounded-xl bg-[#0E0E10]/96 border border-[#EA6534]/40 backdrop-blur-xl p-4 shadow-2xl z-50 text-left"
          >
            {playlistContent}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portal-mounted viewport overlays so header transform/overflow never traps or clips them */}
      {mounted &&
        createPortal(
          <>
            {/* Mobile & Tablet Playlist Bottom Sheet / Centered Modal (< lg) */}
            <AnimatePresence>
              {popoverOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setPopoverOpen(false)}
                    className="absolute inset-0 bg-black/65 backdrop-blur-sm"
                    aria-hidden="true"
                  />
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Audio controls and track selector"
                    initial={{ opacity: 0, y: 40, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 32, scale: 0.98 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="relative w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl bg-[#0E0E10]/98 border-t sm:border border-[#EA6534]/40 backdrop-blur-xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-5 shadow-2xl text-left"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#EA6534]">
                        <Music className="w-3.5 h-3.5" />
                        Portfolio Audio
                      </span>
                      <button
                        type="button"
                        onClick={() => setPopoverOpen(false)}
                        aria-label="Close audio controls"
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {playlistContent}
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Mobile & Tablet scroll-aware mini audio button so music is reachable after scrolling past hero */}
            <AnimatePresence>
              {scrolledPastHero && !popoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.9 }}
                  transition={{ duration: 0.22 }}
                  className="lg:hidden fixed bottom-[76px] right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0E0E10]/95 border border-[#EA6534]/50 text-white shadow-2xl backdrop-blur-xl cursor-pointer"
                  >
                    {isPlaying ? renderEqualizerBars() : <Music className="w-4 h-4 text-[#EA6534]" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen(true)}
                    aria-label="Open track selector"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0E0E10]/95 border border-white/15 text-[#F5F0EB] shadow-2xl backdrop-blur-xl cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Polite welcome prompt — cleanly positioned above mobile SocialDock, bottom-left on tablet & desktop */}
            <AnimatePresence>
              {showPrompt && !isPlaying && !popoverOpen && !scrolledPastHero && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="fixed bottom-[82px] left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-6 md:left-6 z-40 w-max max-w-[calc(100vw-2rem)] flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 rounded-full bg-[#0E0E10]/95 border border-[#EA6534]/40 backdrop-blur-xl shadow-2xl"
                >
                  <Music className="w-4 h-4 text-[#EA6534] shrink-0" />
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    className="text-xs font-medium text-[#F5F0EB] hover:text-[#FFA96E] transition-colors cursor-pointer truncate"
                  >
                    Play chill groove while browsing
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrompt(false)}
                    aria-label="Dismiss music prompt"
                    className="text-[#A69F99] hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}
    </div>
  );
}
