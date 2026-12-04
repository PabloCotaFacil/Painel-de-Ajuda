'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Building2,
  Sprout,
  Video,
  FileText,
  DollarSign,
  Sparkles,
  ExternalLink,
  Layers,
  ChevronRight,
  Play,
} from 'lucide-react';
import { getEmbedInfo } from './VideoPlayer';

export interface HeroCardItem {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  icon?: string;
  color?: string;
}

interface HeroMediaProps {
  mediaType?: string;
  videoUrl?: string | null;
  videoTitle?: string | null;
  cardsJson?: string | null;
}

const defaultCards: HeroCardItem[] = [
  {
    id: '1',
    title: 'Regras Gerais',
    subtitle: 'Esteiras Caixa, Itaú, BB e Santander',
    url: '/categorias/imobiliario',
    icon: 'home',
    color: 'blue',
  },
];

function isRemovedPJOrAgroCard(card: HeroCardItem): boolean {
  const text = `${card.title || ''} ${card.subtitle || ''} ${card.url || ''}`.toLowerCase();
  return (
    text.includes('credito-pj') ||
    text.includes('credito-agro') ||
    text.includes('crédito pj') ||
    text.includes('credito pj') ||
    text.includes('crédito agro') ||
    text.includes('credito agro') ||
    text.includes('capital de giro')
  );
}

function getIconComponent(iconName?: string) {
  switch (iconName?.toLowerCase()) {
    case 'home':
      return <Home className="w-[18px] h-[18px]" />;
    case 'building':
      return <Building2 className="w-[18px] h-[18px]" />;
    case 'sprout':
      return <Sprout className="w-[18px] h-[18px]" />;
    case 'video':
      return <Video className="w-[18px] h-[18px]" />;
    case 'file':
      return <FileText className="w-[18px] h-[18px]" />;
    case 'dollar':
      return <DollarSign className="w-[18px] h-[18px]" />;
    case 'star':
      return <Sparkles className="w-[18px] h-[18px]" />;
    case 'link':
      return <ExternalLink className="w-[18px] h-[18px]" />;
    default:
      return <Layers className="w-[18px] h-[18px]" />;
  }
}

function getColorClasses(colorName?: string) {
  switch (colorName?.toLowerCase()) {
    case 'emerald':
    case 'green':
      return 'bg-emerald-400/20 text-emerald-300';
    case 'cyan':
      return 'bg-sky-400/20 text-sky-300';
    case 'purple':
      return 'bg-violet-400/20 text-violet-300';
    case 'amber':
    case 'yellow':
      return 'bg-amber-400/20 text-amber-300';
    case 'rose':
    case 'red':
      return 'bg-rose-400/20 text-rose-300';
    case 'blue':
    default:
      return 'bg-[#2997ff]/20 text-[#66b8ff]';
  }
}

export default function HeroMedia({
  mediaType = 'cards',
  videoUrl,
  videoTitle,
  cardsJson,
}: HeroMediaProps) {
  let cards: HeroCardItem[] = defaultCards;
  if (cardsJson) {
    try {
      const parsed = JSON.parse(cardsJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const filtered = parsed.filter((c: HeroCardItem) => !isRemovedPJOrAgroCard(c));
        if (filtered.length > 0) {
          cards = filtered;
        }
      }
    } catch {
      // fallback
    }
  }

  if (mediaType === 'video' && videoUrl?.trim()) {
    const rawUrl = videoUrl.trim();
    const embedInfo = getEmbedInfo(rawUrl);
    const embedSrc = embedInfo.src;
    const isIframe = embedInfo.type === 'iframe';

    return (
      <div className="w-full flex flex-col justify-center max-w-[440px] mx-auto">
        <div className="bg-black/60 backdrop-blur-2xl border border-white/[0.14] rounded-2xl overflow-hidden shadow-2xl">
          {videoTitle && (
            <div className="bg-white/[0.06] px-3.5 py-2 flex items-center gap-2 border-b border-white/[0.08] text-xs text-white/90 font-medium">
              <Play className="w-3 h-3 shrink-0 fill-current text-[#2997ff]" />
              <span className="truncate">{videoTitle}</span>
            </div>
          )}

          <div className="relative w-full aspect-video bg-black">
            {isIframe ? (
              <iframe
                src={embedSrc}
                title={videoTitle || 'Vídeo CotaFácil'}
                loading="eager"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
              />
            ) : (
              <video
                src={embedSrc}
                controls
                playsInline
                className="w-full h-full object-contain"
                preload="metadata"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-2.5 justify-center">
      {cards.map((card, idx) => {
        const isExternal = card.url?.startsWith('http://') || card.url?.startsWith('https://');
        const href = card.url?.trim() || '#';

        const content = (
          <div className="group bg-white/[0.08] hover:bg-white/[0.14] active:scale-[0.99] backdrop-blur-xl border border-white/[0.12] hover:border-white/[0.22] rounded-2xl px-4 py-3 flex items-center justify-between transition-all duration-300 ease-apple cursor-pointer">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl ${getColorClasses(
                  card.color
                )} flex items-center justify-center shrink-0 transition-transform duration-300 ease-apple group-hover:scale-105`}
              >
                {getIconComponent(card.icon)}
              </div>
              <div className="min-w-0 text-left">
                <h4 className="text-[13px] font-semibold text-white tracking-[-0.01em] truncate">
                  {card.title}
                </h4>
                {card.subtitle && (
                  <p className="text-[11px] text-white/65 truncate mt-0.5">
                    {card.subtitle}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center text-white/40 group-hover:text-white/90 shrink-0 ml-2 transition-all duration-300">
              {isExternal ? (
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              ) : (
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              )}
            </div>
          </div>
        );

        if (isExternal) {
          return (
            <a
              key={card.id || idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="block focus:outline-none"
            >
              {content}
            </a>
          );
        }

        return (
          <Link key={card.id || idx} href={href} className="block focus:outline-none">
            {content}
          </Link>
        );
      })}
    </div>
  );
}
