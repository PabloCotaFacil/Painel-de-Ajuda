import CategoryCards from '@/components/CategoryCards';
import ArticleCard from '@/components/ArticleCard';
import HeroMedia from '@/components/HeroMedia';
import SearchResultsAnchor from '@/components/SearchResultsAnchor';
import { getOrSeedCategories } from '@/lib/categories';
import { getFastArticlesList, getFastHeroBanner } from '@/lib/cache';
import { smartSearchArticles } from '@/lib/search';
import Link from 'next/link';
import { ChevronRight, X } from 'lucide-react';

export const revalidate = 30;

export default async function HomePage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q || '';

  const [categories, heroBanner, allArticles] = await Promise.all([
    getOrSeedCategories(),
    getFastHeroBanner(),
    getFastArticlesList(),
  ]);

  const rawArticles = query.trim()
    ? smartSearchArticles(allArticles, query)
    : allArticles.slice(0, 12);

  const articles = rawArticles.map(({ content, ...rest }: any) => rest);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Apple Editorial Hero */}
      <section className="gradient-hero rounded-[28px] px-6 sm:px-10 py-8 sm:py-11 text-white relative overflow-hidden shadow-apple-float border border-white/[0.08]">
        {/* Subtle ambient lighting */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#2997ff]/15 blur-[100px]" />
          <div className="absolute -bottom-32 -left-20 w-[340px] h-[340px] rounded-full bg-emerald-400/10 blur-[100px]" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            {heroBanner.badgeText && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium tracking-wide bg-white/[0.1] backdrop-blur-md text-white/90 border border-white/[0.12]">
                {heroBanner.badgeText}
              </span>
            )}

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
              {heroBanner.title || 'Como podemos ajudar?'}
            </h1>

            {heroBanner.subtitle && (
              <p className="text-sm sm:text-[15px] text-white/70 max-w-xl leading-relaxed font-normal">
                {heroBanner.subtitle}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <HeroMedia
              mediaType={heroBanner.mediaType}
              videoUrl={heroBanner.videoUrl}
              videoTitle={heroBanner.videoTitle}
              cardsJson={heroBanner.cardsJson}
            />
          </div>
        </div>
      </section>

      <SearchResultsAnchor query={query} />

      {/* Categories Bento Grid */}
      <CategoryCards initialCategories={categories} />

      {/* Recent Updates / Search Results */}
      <section id="materiais-section" className="space-y-5 scroll-mt-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl sm:text-[28px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em]">
              {query ? `Resultados para "${query}"` : 'Atualizações recentes'}
            </h2>
            {query && (
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white bg-black/[0.05] dark:bg-white/[0.08] px-3 py-1 rounded-full transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpar</span>
              </Link>
            )}
          </div>

          <Link
            href="/categorias/all"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline transition-colors shrink-0 group"
          >
            <span>Ver biblioteca</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="apple-surface rounded-3xl p-12 text-center">
            <p className="text-sm font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
              {query
                ? `Nenhum material encontrado para "${query}".`
                : 'Nenhum material publicado ainda.'}
            </p>
            {query && (
              <Link
                href="/"
                className="inline-flex items-center mt-3 text-[13px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
              >
                Limpar busca
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
