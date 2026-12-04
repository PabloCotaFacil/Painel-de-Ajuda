import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import AdminArticleEditButton from '@/components/AdminArticleEditButton';
import ArticleAttachments from '@/components/ArticleAttachments';
import ArticleShareButton from '@/components/ArticleShareButton';
import ArticleReadingProgress from '@/components/ArticleReadingProgress';

export const revalidate = 60;

function adaptArticleHtmlForTheme(rawHtml: string): string {
  if (!rawHtml) return '';

  return rawHtml
    .replace(
      /<font([^>]*?)\scolor=["']?(?:#000000|#000|#0f172a|#1e293b|#334155|#475569|#111827|#1f2937|#374151|#222222|#222|#333333|#333|black|windowtext)["']?([^>]*?)>/gi,
      '<font$1$2>'
    )
    .replace(/style=(["'])([\s\S]*?)\1/gi, (fullMatch, quote, styleContent: string) => {
      if (/border-left/i.test(styleContent)) {
        return fullMatch;
      }

      const cleanedStyle = styleContent
        .replace(
          /(?:^|;)\s*color\s*:\s*(?:#000000|#000|#0f172a|#1e293b|#334155|#475569|#111827|#1f2937|#374151|#4b5563|#111111|#111|#222222|#222|#333333|#333|#444444|#444|black|windowtext| currentColor|rgb\(\s*(?:[0-9]|[1-8][0-9]|9[0-9]|100)\s*,\s*(?:[0-9]|[1-8][0-9]|9[0-9]|105)\s*,\s*(?:[0-9]|[1-8][0-9]|9[0-9]|120)\s*\)|rgba\(\s*(?:[0-9]|[1-8][0-9]|9[0-9]|100)\s*,\s*(?:[0-9]|[1-8][0-9]|9[0-9]|105)\s*,\s*(?:[0-9]|[1-8][0-9]|9[0-9]|120)\s*,[^)]+\))\s*(?:!important)?\s*(?=;|$)/gi,
          ''
        )
        .replace(
          /(?:^|;)\s*background(?:-color)?\s*:\s*(?:#ffffff|#fff|#f8fafc|#f1f5f9|#f9fafb|#f3f4f6|white|rgb\(\s*2[45]\d\s*,\s*2[45]\d\s*,\s*2[45]\d\s*\)|rgba\(\s*2[45]\d\s*,\s*2[45]\d\s*,\s*2[45]\d\s*,[^)]+\))\s*(?:!important)?\s*(?=;|$)/gi,
          ''
        )
        .trim();

      if (!cleanedStyle || cleanedStyle === ';') {
        return '';
      }
      return `style=${quote}${cleanedStyle}${quote}`;
    });
}

function calculateReadingTime(text: string): number {
  if (!text) return 1;
  const clean = text.replace(/<[^>]*>/g, ' ');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const article = await prisma.article.findUnique({
    where: { id: params.id },
    include: {
      category: true,
      attachments: true,
    },
  });

  if (!article) {
    notFound();
  }

  const formattedDate = new Date(article.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const readingTime = calculateReadingTime(article.content);
  const videoType = (article as any).videoType || 'training';
  const isHtmlContent = article.content.includes('<') && article.content.includes('>');
  const adaptedHtml = isHtmlContent ? adaptArticleHtmlForTheme(article.content) : '';
  const categoryLabel =
    article.category.slug === 'imobiliario'
      ? 'Regras Gerais'
      : article.category.slug === 'treinamentos'
      ? 'Aulas'
      : article.category.name;

  return (
    <div className="max-w-[820px] mx-auto space-y-6 relative">
      <ArticleReadingProgress />

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/categorias/${article.category.slug}`}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>{categoryLabel}</span>
        </Link>

        <div className="flex items-center gap-2">
          <ArticleShareButton title={article.title} summary={article.summary} />
          <AdminArticleEditButton articleId={article.id} />
        </div>
      </div>

      {/* Editorial Article Surface */}
      <article className="apple-surface rounded-[28px] p-6 sm:p-10 space-y-7">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
            <Link
              href={`/categorias/${article.category.slug}`}
              className="font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              {categoryLabel}
            </Link>
            <span>·</span>
            <time>{formattedDate}</time>
            <span>·</span>
            <span>{readingTime} min de leitura</span>
          </div>

          <h1 className="text-2xl sm:text-[34px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] leading-[1.15] tracking-[-0.03em]">
            {article.title}
          </h1>

          {article.summary && (
            <p className="text-[15px] sm:text-base text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed font-normal">
              {article.summary}
            </p>
          )}
        </header>

        {article.videoUrl && (
          <VideoPlayer url={article.videoUrl} title={article.title} videoType={videoType} />
        )}

        {article.attachments.length > 0 && (
          <ArticleAttachments attachments={article.attachments} />
        )}

        {isHtmlContent ? (
          <div
            className="max-w-none pt-6 border-t border-black/[0.06] dark:border-white/[0.08] article-body"
            dangerouslySetInnerHTML={{ __html: adaptedHtml }}
          />
        ) : (
          <div className="max-w-none whitespace-pre-wrap pt-6 border-t border-black/[0.06] dark:border-white/[0.08] article-body">
            {article.content}
          </div>
        )}
      </article>
    </div>
  );
}
