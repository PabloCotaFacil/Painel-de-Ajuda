'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { getEmbedInfo, getVideoThumbnail } from './VideoPlayer';
import {
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  Play,
  MonitorPlay,
  Search,
  ChevronRight,
} from 'lucide-react';
import type { ShortReelItem } from '@/lib/reels';

export interface ReelFeedItem extends ShortReelItem {
  isArticle?: boolean;
}

interface TreinamentosReelsFeedProps {
  reels: ReelFeedItem[];
  catalogSectionId?: string;
  trainingsCount?: number;
  latestTrainingTitle?: string | null;
  latestTrainingId?: string | null;
}

export default function TreinamentosReelsFeed({
  reels,
  catalogSectionId = 'catalog-videoaulas',
  trainingsCount = 0,
  latestTrainingTitle = null,
  latestTrainingId = null,
}: TreinamentosReelsFeedProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'up' | 'down' | null>(null);
  const [reelFilter, setReelFilter] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const touchEndY = useRef<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
    if (reels && reels.length > 0) {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const reelIdParam = params.get('reel');
        if (reelIdParam) {
          const foundIdx = reels.findIndex((r) => r.id === reelIdParam);
          if (foundIdx >= 0) {
            setCurrentIndex(foundIdx);
            return;
          }
        }
      }
      setCurrentIndex(0);
    }
  }, [reels]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        ['input', 'textarea', 'select'].includes(
          (e.target as HTMLElement)?.tagName?.toLowerCase()
        )
      ) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reels.length]);

  if (!reels || reels.length === 0) {
    return null;
  }

  const currentReel = reels[currentIndex] || reels[0];

  const triggerSlide = (dir: 'up' | 'down') => {
    setSlideDirection(dir);
    setTimeout(() => setSlideDirection(null), 240);
  };

  const handleNext = () => {
    triggerSlide('up');
    setCurrentIndex((prev) => (prev + 1) % reels.length);
  };

  const handlePrev = () => {
    triggerSlide('down');
    setCurrentIndex((prev) => (prev - 1 + reels.length) % reels.length);
  };

  const handleSelectReel = (idx: number) => {
    if (idx === currentIndex) return;
    triggerSlide(idx > currentIndex ? 'up' : 'down');
    setCurrentIndex(idx);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.targetTouches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchEnd = () => {
    if (touchStartY.current === null || touchEndY.current === null) return;
    const distance = touchStartY.current - touchEndY.current;
    if (distance > 45) {
      handleNext();
    } else if (distance < -45) {
      handlePrev();
    }
    touchStartY.current = null;
    touchEndY.current = null;
  };

  const scrollToCatalog = () => {
    const target = document.getElementById(catalogSectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const embed = getEmbedInfo(currentReel.videoUrl, {
    autoplay: true,
    muted: isMuted,
    loop: true,
  });
  const isIframe = embed.type === 'iframe';
  const embedSrc = embed.src;

  const filteredReelsWithIndex = reels
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (!reelFilter.trim()) return true;
      const q = reelFilter.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.categoryTag || '').toLowerCase().includes(q)
      );
    });

  return (
    <div ref={containerRef} className="apple-surface rounded-[28px] p-5 sm:p-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: iPhone-style Vertical Player */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col items-center justify-between bg-[#f5f5f7] dark:bg-black/40 rounded-[22px] p-4 border border-black/[0.05] dark:border-white/[0.06]">
          <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <h2 className="text-sm font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Pílulas rápidas
            </h2>
            <span className="text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
              {currentIndex + 1} / {reels.length}
            </span>
          </div>

          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative w-full max-w-[295px] h-[480px] sm:h-[505px] bg-black rounded-[32px] border-[5px] border-[#1d1d1f] dark:border-[#2c2c2e] shadow-apple-float overflow-hidden flex flex-col justify-between transition-transform duration-300 ease-apple ${
              slideDirection === 'up'
                ? '-translate-y-1.5'
                : slideDirection === 'down'
                ? 'translate-y-1.5'
                : 'translate-y-0'
            }`}
          >
            <div className="absolute inset-0 w-full h-full bg-black">
              {isMounted && (
                <>
                  {isIframe ? (
                    <iframe
                      key={`${currentReel.id}-${currentIndex}-${isMuted}`}
                      src={embedSrc}
                      title={currentReel.title}
                      loading="eager"
                      className="w-full h-full border-0 object-cover"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      key={`${currentReel.id}-${currentIndex}`}
                      src={embedSrc}
                      autoPlay
                      loop
                      playsInline
                      muted={isMuted}
                      controls
                      className="w-full h-full object-cover"
                    />
                  )}
                </>
              )}
            </div>

            {/* Top Audio Toggle */}
            <div className="relative z-20 p-3 flex items-center justify-end bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-200 inline-flex items-center gap-1 backdrop-blur-xl ${
                  isMuted
                    ? 'bg-black/55 hover:bg-black/75 text-white/90 border border-white/15'
                    : 'bg-[#0071e3] text-white'
                }`}
                aria-label={isMuted ? 'Ativar som' : 'Silenciar'}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Sem som</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Com som</span>
                  </>
                )}
              </button>
            </div>

            {/* Bottom Caption + Progress */}
            <div className="relative z-20 p-3.5 pb-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-auto">
              {currentReel.categoryTag && (
                <span className="text-[10px] font-medium text-white/75 block mb-0.5 truncate">
                  {currentReel.categoryTag}
                </span>
              )}
              <h3 className="text-[13px] font-semibold text-white leading-snug line-clamp-2">
                {currentReel.title}
              </h3>

              <div className="w-full bg-white/20 h-[3px] rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-white h-full transition-all duration-300 ease-apple"
                  style={{ width: `${((currentIndex + 1) / reels.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-3.5 w-full max-w-[295px] flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="flex-1 py-2 px-3 rounded-full bg-white dark:bg-[#1c1c1e] hover:bg-black/[0.04] dark:hover:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-1"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="flex-1 py-2 px-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-1"
            >
              <span>Próximo</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Now Playing + Playlist + Videoaulas Link */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-between space-y-5">
          <div className="gradient-hero text-white rounded-[22px] p-5 sm:p-6 border border-white/[0.08] space-y-2.5">
            {currentReel.categoryTag && (
              <span className="inline-flex items-center text-[11px] font-medium bg-white/[0.1] text-white/90 px-2.5 py-0.5 rounded-full border border-white/[0.12]">
                {currentReel.categoryTag}
              </span>
            )}

            <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-white leading-snug">
              {currentReel.title}
            </h3>

            {currentReel.description && (
              <p className="text-[13px] text-white/75 leading-relaxed">
                {currentReel.description}
              </p>
            )}

            {currentReel.isArticle && (
              <div className="pt-2">
                <Link
                  href={`/artigos/${currentReel.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#66b8ff] hover:underline"
                >
                  <span>Abrir página completa</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Playlist */}
          <div className="bg-[#f5f5f7] dark:bg-black/40 rounded-[22px] p-4 sm:p-5 border border-black/[0.05] dark:border-white/[0.06] flex-1 flex flex-col justify-between space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-baseline gap-2">
                <h4 className="text-sm font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Playlist
                </h4>
                <span className="text-xs text-[#8e8e93]">{reels.length}</span>
              </div>

              {reels.length > 3 && (
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#8e8e93] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filtrar..."
                    value={reelFilter}
                    onChange={(e) => setReelFilter(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#1c1c1e] border border-black/[0.06] dark:border-white/[0.08] rounded-full text-xs text-[#1d1d1f] dark:text-[#f5f5f7] placeholder-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
              {filteredReelsWithIndex.map(({ item, idx }) => {
                const isSelected = idx === currentIndex;
                const itemThumb = getVideoThumbnail(item.videoUrl);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectReel(idx)}
                    className={`p-2.5 rounded-2xl border text-left transition-all duration-200 flex items-center gap-3 group ${
                      isSelected
                        ? 'bg-[#0071e3] text-white border-transparent shadow-sm'
                        : 'bg-white dark:bg-[#1c1c1e] hover:bg-black/[0.03] dark:hover:bg-[#2c2c2e] text-[#1d1d1f] dark:text-[#f5f5f7] border-black/[0.05] dark:border-white/[0.07]'
                    }`}
                  >
                    <div className="w-10 h-14 rounded-xl bg-black overflow-hidden shrink-0 relative flex items-center justify-center">
                      {itemThumb ? (
                        <img
                          src={itemThumb}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-white" />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <Play className="w-3 h-3 fill-white text-white" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span
                        className={`text-[10px] font-medium truncate block ${
                          isSelected ? 'text-white/75' : 'text-[#6e6e73] dark:text-[#a1a1a6]'
                        }`}
                      >
                        {item.categoryTag || `#${idx + 1}`}
                      </span>
                      <p
                        className={`text-xs font-semibold line-clamp-2 mt-0.5 leading-snug ${
                          isSelected ? 'text-white' : 'text-[#1d1d1f] dark:text-[#f5f5f7]'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shortcut to 16:9 Videoaulas */}
          {trainingsCount > 0 && (
            <div className="bg-[#f5f5f7] dark:bg-black/40 rounded-[22px] p-4 sm:p-5 border border-black/[0.05] dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[14px] bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <MonitorPlay className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    Videoaulas ({trainingsCount})
                  </h4>
                  {latestTrainingTitle && (
                    <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] truncate">
                      {latestTrainingTitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {latestTrainingId && (
                  <Link
                    href={`/artigos/${latestTrainingId}`}
                    className="text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] bg-white dark:bg-[#1c1c1e] hover:bg-black/[0.04] dark:hover:bg-[#2c2c2e] px-3.5 py-2 rounded-full border border-black/[0.06] dark:border-white/[0.08] transition-colors"
                  >
                    Última aula
                  </Link>
                )}
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="inline-flex items-center gap-1 bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] hover:opacity-90 text-xs font-medium px-4 py-2 rounded-full transition-all duration-200 active:scale-[0.98]"
                >
                  <span>Ver todas</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
