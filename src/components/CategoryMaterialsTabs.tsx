'use client';

import { useState, useMemo } from 'react';
import ArticleCard from '@/components/ArticleCard';

interface Attachment {
  id: string;
  name: string;
  fileUrl?: string;
  fileType: string;
}

interface MaterialArticle {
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

type MaterialFilter = 'summaries' | 'pdfs' | 'all';

export default function CategoryMaterialsTabs({
  articles,
  categoryName,
  isTreinamentos = false,
  hasVideosAbove = false,
}: {
  articles: MaterialArticle[];
  categoryName: string;
  isTreinamentos?: boolean;
  hasVideosAbove?: boolean;
}) {
  const summaries = useMemo(
    () => articles.filter((a) => !a.attachments || a.attachments.length === 0),
    [articles]
  );

  const withPdfs = useMemo(
    () => articles.filter((a) => a.attachments && a.attachments.length > 0),
    [articles]
  );

  const defaultTab: MaterialFilter =
    summaries.length > 0 && withPdfs.length > 0 ? 'summaries' : 'all';

  const [filter, setFilter] = useState<MaterialFilter>(defaultTab);

  const visibleArticles = useMemo(() => {
    if (filter === 'summaries') return summaries;
    if (filter === 'pdfs') return withPdfs;
    return articles;
  }, [filter, summaries, withPdfs, articles]);

  const showSeparationTabs = !isTreinamentos && summaries.length > 0 && withPdfs.length > 0;

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {isTreinamentos
              ? 'Materiais de apoio'
              : showSeparationTabs && filter === 'summaries'
              ? 'Resumos & Regras'
              : showSeparationTabs && filter === 'pdfs'
              ? 'Materiais em PDF'
              : categoryName}
          </h2>
          <span className="text-xs font-medium text-[#8e8e93]">
            {visibleArticles.length}
          </span>
        </div>

        {/* Apple Segmented Control */}
        {showSeparationTabs && (
          <div className="inline-flex items-center p-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilter('summaries')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ease-apple ${
                filter === 'summaries'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white shadow-sm'
                  : 'text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              Resumos ({summaries.length})
            </button>

            <button
              type="button"
              onClick={() => setFilter('pdfs')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ease-apple ${
                filter === 'pdfs'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white shadow-sm'
                  : 'text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              PDFs ({withPdfs.length})
            </button>

            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ease-apple ${
                filter === 'all'
                  ? 'bg-white dark:bg-[#2c2c2e] text-[#1d1d1f] dark:text-white shadow-sm'
                  : 'text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              Todos ({articles.length})
            </button>
          </div>
        )}
      </div>

      {visibleArticles.length === 0 ? (
        <div className="apple-surface rounded-[22px] p-10 text-center">
          <p className="text-sm text-[#6e6e73] dark:text-[#a1a1a6]">
            {hasVideosAbove
              ? 'Os conteúdos desta categoria estão nos vídeos acima.'
              : 'Nenhum material publicado nesta categoria.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleArticles.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      )}
    </section>
  );
}
