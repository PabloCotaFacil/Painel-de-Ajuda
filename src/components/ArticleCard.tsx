'use client';

import Link from 'next/link';
import { Video, FileText, ChevronRight } from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  fileUrl?: string;
  fileType: string;
}

interface Article {
  id: string;
  title: string;
  summary: string;
  videoUrl?: string | null;
  updatedAt: Date | string;
  category: {
    name: string;
    slug: string;
  };
  attachments: Attachment[];
}

export default function ArticleCard({ article }: { article: Article }) {
  const formattedDate = new Date(article.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const hasPdf = article.attachments && article.attachments.length > 0;
  const categoryLabel =
    article.category.slug === 'imobiliario'
      ? 'Regras Gerais'
      : article.category.slug === 'treinamentos'
      ? 'Aulas'
      : article.category.name;

  return (
    <article className="apple-surface apple-card-hover rounded-[22px] p-5 sm:p-6 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <Link
              href={`/categorias/${article.category.slug}`}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/[0.045] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] transition-colors truncate"
            >
              {categoryLabel}
            </Link>
            {article.videoUrl && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                <Video className="w-3 h-3" />
                <span>Vídeo</span>
              </span>
            )}
          </div>
          <time className="text-[11px] text-[#8e8e93] shrink-0">{formattedDate}</time>
        </div>

        <Link href={`/artigos/${article.id}`} className="block focus:outline-none">
          <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors duration-200 line-clamp-2 leading-snug mb-2">
            {article.title}
          </h3>
        </Link>

        <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6] line-clamp-2 leading-relaxed">
          {article.summary}
        </p>
      </div>

      <div className="pt-4 mt-4 border-t border-black/[0.05] dark:border-white/[0.07] flex items-center justify-between gap-3">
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
          <span>Abrir</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
        </Link>
      </div>
    </article>
  );
}
