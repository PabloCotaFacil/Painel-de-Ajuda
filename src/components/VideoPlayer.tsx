'use client';

import { useState } from 'react';
import { Play, Loader2 } from 'lucide-react';

interface VideoPlayerProps {
  url: string;
  title?: string;
  videoType?: 'reel' | 'training' | string | null;
}

export function extractYouTubeId(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const regExp = /(?:youtube(?:-nocookie)?\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=|(?:shorts|live)\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = rawUrl.match(regExp);
  return match ? match[1] : null;
}

export function extractVimeoInfo(rawUrl: string): { id: string; hash?: string } | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed.includes('vimeo.com')) return null;

  const queryHashMatch = trimmed.match(/[?&]h=([a-zA-Z0-9]+)/);
  const queryHash = queryHashMatch ? queryHashMatch[1] : undefined;

  const pathMatch = trimmed.match(
    /vimeo\.com\/(?:manage\/videos\/|video\/|channels\/[^\/]+\/|groups\/[^\/]+\/videos\/|album\/\d+\/video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?/
  );

  if (pathMatch && pathMatch[1]) {
    return {
      id: pathMatch[1],
      hash: pathMatch[2] || queryHash,
    };
  }

  return null;
}

export function getVideoThumbnail(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const ytId = extractYouTubeId(rawUrl);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  const vimeo = extractVimeoInfo(rawUrl);
  if (vimeo) {
    return `https://vumbnail.com/${vimeo.id}.jpg`;
  }
  return null;
}

export function getEmbedInfo(
  rawUrl: string,
  options?: { autoplay?: boolean; muted?: boolean; loop?: boolean }
): { type: 'iframe' | 'video'; src: string; provider: 'youtube' | 'vimeo' | 'other' } {
  const trimmed = (rawUrl || '').trim();

  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
      enablejsapi: '1',
    });
    if (options?.autoplay) params.set('autoplay', '1');
    if (options?.muted !== undefined) params.set('mute', options.muted ? '1' : '0');
    if (options?.loop) {
      params.set('loop', '1');
      params.set('playlist', ytId);
    }
    return {
      type: 'iframe',
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${ytId}?${params.toString()}`,
    };
  }

  const vimeo = extractVimeoInfo(trimmed);
  if (vimeo) {
    const params = new URLSearchParams();
    if (vimeo.hash) params.set('h', vimeo.hash);
    params.set('dnt', '1');
    params.set('title', '0');
    params.set('byline', '0');
    params.set('portrait', '0');
    params.set('badge', '0');
    params.set('autopause', '0');
    params.set('preload', 'auto');
    if (options?.autoplay) params.set('autoplay', '1');
    if (options?.muted !== undefined) params.set('muted', options.muted ? '1' : '0');
    if (options?.loop) params.set('loop', '1');

    return {
      type: 'iframe',
      provider: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeo.id}?${params.toString()}`,
    };
  }

  return {
    type: 'video',
    provider: 'other',
    src: trimmed,
  };
}

export default function VideoPlayer({ url, title, videoType }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!url) return null;

  const isReel = videoType === 'reel';
  const embed = getEmbedInfo(url, { autoplay: true });
  const poster = getVideoThumbnail(url);

  const handleStartPlay = () => {
    setIsLoading(true);
    setIsPlaying(true);
  };

  return (
    <div
      className={`relative mx-auto overflow-hidden bg-black rounded-2xl shadow-apple-float border border-black/[0.08] dark:border-white/[0.1] ${
        isReel ? 'max-w-xs aspect-[9/16] w-full' : 'w-full aspect-video'
      }`}
    >
      {!isPlaying && (
        <button
          type="button"
          onClick={handleStartPlay}
          aria-label={title ? `Reproduzir ${title}` : 'Reproduzir vídeo'}
          className="absolute inset-0 z-20 cursor-pointer group flex items-center justify-center bg-[#1c1c1e] w-full h-full focus:outline-none"
        >
          {poster ? (
            <img
              src={poster}
              alt={title || 'Capa do vídeo'}
              className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500 ease-apple"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 gradient-hero" />
          )}

          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors duration-300" />

          <div className="relative z-10 w-16 h-16 rounded-full bg-white/25 hover:bg-white/35 backdrop-blur-xl text-white flex items-center justify-center shadow-2xl border border-white/30 group-hover:scale-105 active:scale-95 transition-all duration-300 ease-apple">
            <Play className="w-7 h-7 ml-1 fill-white" />
          </div>
        </button>
      )}

      {isPlaying && (
        <>
          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black">
              <Loader2 className="w-7 h-7 text-white/70 animate-spin" />
            </div>
          )}

          {embed.type === 'iframe' ? (
            <iframe
              src={embed.src}
              title={title || 'Vídeo'}
              onLoad={() => setIsLoading(false)}
              className="w-full h-full border-0 absolute inset-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              src={embed.src}
              controls
              autoPlay
              onLoadedData={() => setIsLoading(false)}
              className="w-full h-full object-contain absolute inset-0"
            />
          )}
        </>
      )}
    </div>
  );
}
