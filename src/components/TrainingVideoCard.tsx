'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Play,
  FileText,
  MonitorPlay,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { getEmbedInfo, getVideoThumbnail } from './VideoPlayer';

interface Attachment {
  id: string;
  name: string;
  fileUrl?: string;
  fileType: string;
}

interface TrainingArticle {
  id: string;
  title: string;
  summary: string;
  videoUrl?: string | null;
  videoType?: string | null;
  updatedAt: Date | string;
  category: {
    name: string;
    slug: string;
  };
  attachments: Attachment[];
}

export default function TrainingVideoCard({ article }: { article: TrainingArticle }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const formattedDate = new Date(article.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const videoUrl = (article.videoUrl || '').trim();
  const thumbnailUrl = getVideoThumbnail(videoUrl);
  const embed = getEmbedInfo(videoUrl, { autoplay: true });
  const hasPdf = article.attachments && article.attachments.length > 0;

  return (
    <article className="apple-surface apple-card-hover rounded-[22px] overflow-hidden flex flex-col justify-between group">
      <div>
        <div className="relative w-full aspect-video bg-black overflow-hidden">
          {isPlaying && videoUrl ? (
            embed.type === 'iframe' ? (
              <div className="relative w-full h-full">
                {!iframeLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black z-10 pointer-events-none">
                    <Loader2 className="w-6 h-6 text-white/70 animate-spin" />
                  </div>
                )}
                <iframe
                  src={embed.src}
                  title={article.title}
                  loading="eager"
                  onLoad={() => setIframeLoaded(true)}
                  className="w-full h-full border-0 relative z-20"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                src={embed.src}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain bg-black"
              />
            )
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label={`Reproduzir ${article.title}`}
              className="w-full h-full relative flex items-center justify-center group/play focus:outline-none"
            >
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={article.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-90 group-hover/play:scale-[1.03] group-hover/play:opacity-100 transition-all duration-500 ease-apple"
                />
              ) : (
                <div className="w-full h-full gradient-hero flex items-center justify-center">
                  <MonitorPlay className="w-10 h-10 text-white/40" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

              <div className="relative z-10 w-14 h-14 rounded-full bg-white/25 hover:bg-white/35 backdrop-blur-xl text-white flex items-center justify-center shadow-2xl border border-white/30 group-hover/play:scale-105 active:scale-95 transition-all duration-300 ease-apple">
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </div>

              <time className="absolute bottom-3 right-3 text-[11px] font-medium text-white/90 bg-black/45 backdrop-blur-md px-2.5 py-0.5 rounded-full">
                {formattedDate}
              </time>
            </button>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/[0.045] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {article.category.name}
            </span>
            {hasPdf && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                <FileText className="w-3 h-3" />
                {article.attachments.length} PDF
              </span>
            )}
          </div>

          <Link href={`/artigos/${article.id}`} className="block focus:outline-none">
            <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors line-clamp-2 mb-1.5 leading-snug">
              {article.title}
            </h3>
          </Link>

          <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6] line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-black/[0.05] dark:border-white/[0.07] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          {hasPdf ? (
            <Link
              href={`/artigos/${article.id}#pdf-viewer-section`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] bg-black/[0.04] dark:bg-white/[0.07] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] px-2.5 py-1 rounded-full transition-colors max-w-full"
            >
              <FileText className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
              <span className="truncate">{article.attachments[0].name}</span>
            </Link>
          ) : (
            <span />
          )}
        </div>

        <Link
          href={`/artigos/${article.id}`}
          className="inline-flex items-center gap-0.5 text-xs font-medium text-[#0071e3] dark:text-[#2997ff] shrink-0 whitespace-nowrap"
        >
          <span>Abrir aula</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
        </Link>
      </div>
    </article>
  );
}
