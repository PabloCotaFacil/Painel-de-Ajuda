import TrainingVideoCard from '@/components/TrainingVideoCard';
import TreinamentosReelsFeed, { type ReelFeedItem } from '@/components/TreinamentosReelsFeed';
import CategoryMaterialsTabs from '@/components/CategoryMaterialsTabs';
import { getOrSeedCategories } from '@/lib/categories';
import { getFastArticlesList } from '@/lib/cache';
import { getActiveShortReels } from '@/lib/reels';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Landmark,
  MonitorPlay,
} from 'lucide-react';

export const revalidate = 60;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { subcat?: string };
}) {
  const isTreinamentos = params.slug === 'treinamentos';
  const [categories, allArticles, shortReels] = await Promise.all([
    getOrSeedCategories(),
    getFastArticlesList(),
    isTreinamentos ? getActiveShortReels() : Promise.resolve([]),
  ]);

  const bankPdfCategories = categories.filter((c: any) => c.icon === 'bank-pdf');
  const mainPdfCategories = categories.filter(
    (c: any) =>
      c.slug !== 'treinamentos' &&
      c.slug !== 'imobiliario' &&
      c.icon !== 'bank-pdf' &&
      (c.slug.includes('pdf') || c.icon === 'file')
  );
  const mainPdfHub =
    mainPdfCategories[0] || categories.find((c: any) => c.slug === 'materiais-pdf');
  const pdfCategories = mainPdfCategories.length > 0 ? mainPdfCategories : bankPdfCategories;

  if (params.slug === 'all') {
    return (
      <div className="space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Início</span>
          </Link>
        </div>

        <div className="apple-surface rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Biblioteca Completa
            </h1>
            <p className="text-[13px] sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6]">
              Todos os manuais, regras de crédito imobiliário, PDFs e treinamentos.
            </p>
          </div>

          {pdfCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {pdfCategories.map((pdfCat: any) => (
                <Link
                  key={pdfCat.id}
                  href={`/categorias/${pdfCat.slug}`}
                  className="inline-flex items-center gap-1.5 bg-[#0071e3] hover:bg-[#0077ed] text-white px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.98]"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{pdfCat.name}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <CategoryMaterialsTabs
          articles={allArticles}
          categoryName="Biblioteca"
          isTreinamentos={false}
        />
      </div>
    );
  }

  const foundCategory = categories.find((c: any) => c.slug === params.slug);
  if (!foundCategory) {
    notFound();
  }

  const isArticleReel = (art: any): boolean => {
    if (!art.videoUrl) return false;
    if (art.videoType === 'training') return false;
    if (art.videoType === 'reel') return true;
    return art.videoUrl.includes('/shorts/');
  };

  const selectedSubcatSlug = searchParams?.subcat || 'all';

  const sourceArticles = isTreinamentos
    ? selectedSubcatSlug === 'all'
      ? allArticles
      : allArticles.filter((a: any) => a.category?.slug === selectedSubcatSlug)
    : allArticles.filter((a: any) => a.category?.slug === params.slug);

  const category = {
    ...foundCategory,
    articles: sourceArticles,
  };

  const articleReels: ReelFeedItem[] = sourceArticles
    .filter((art) => isArticleReel(art))
    .map((art) => ({
      id: art.id,
      title: art.title,
      description: art.summary,
      videoUrl: art.videoUrl!,
      categoryTag: art.category?.name || 'Dica Rápida',
      order: 0,
      isActive: true,
      isArticle: true,
    }));

  const training16x9Articles = sourceArticles.filter(
    (art) => Boolean(art.videoUrl) && !isArticleReel(art)
  );

  const trainingVideoUrls = new Set(
    training16x9Articles.map((a) => a.videoUrl?.trim()).filter(Boolean)
  );

  const reels: ReelFeedItem[] = (
    isTreinamentos ? [...shortReels, ...articleReels] : articleReels
  )
    .filter((r) => !trainingVideoUrls.has(r.videoUrl?.trim()))
    .filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.videoUrl.trim() === item.videoUrl.trim())
    );

  const manualArticles = sourceArticles.filter((art) => !art.videoUrl);
  const otherCategories = categories.filter(
    (c: any) => c.slug !== 'treinamentos' && c.icon !== 'bank-pdf'
  );
  const isPdfHub = category.slug === 'materiais-pdf' || category.icon === 'file';
  const isBankPdfPage = category.icon === 'bank-pdf';

  return (
    <div className="space-y-8">
      {/* Clean Breadcrumb */}
      <div className="flex items-center gap-2 text-[13px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Início</span>
        </Link>

        {isBankPdfPage && mainPdfHub && (
          <>
            <span className="text-[#8e8e93]">/</span>
            <Link
              href={`/categorias/${mainPdfHub.slug}`}
              className="font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              {mainPdfHub.name}
            </Link>
          </>
        )}
      </div>

      {/* Category Header */}
      <div className="apple-surface rounded-[28px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1d1d1f] dark:text-[#f5f5f7]">
            {isTreinamentos ? 'Aulas' : category.name}
          </h1>
          {category.description && (
            <p className="text-[13px] sm:text-sm text-[#6e6e73] dark:text-[#a1a1a6] max-w-2xl leading-relaxed">
              {category.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {category.slug === 'imobiliario' &&
            pdfCategories.map((pdfCat: any) => (
              <Link
                key={pdfCat.id}
                href={`/categorias/${pdfCat.slug}`}
                className="inline-flex items-center gap-1.5 bg-[#0071e3] hover:bg-[#0077ed] text-white px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.98]"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{pdfCat.name}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            ))}

          {training16x9Articles.length > 0 && (
            <a
              href="#catalog-videoaulas"
              className="inline-flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-[#1d1d1f] dark:text-[#f5f5f7] px-3.5 py-2 rounded-full text-xs font-medium transition-colors"
            >
              <MonitorPlay className="w-3.5 h-3.5 text-rose-500" />
              <span>{training16x9Articles.length} videoaulas</span>
            </a>
          )}
        </div>
      </div>

      {/* Subcategory filter pills for Treinamentos */}
      {isTreinamentos && otherCategories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <Link
            href="/categorias/treinamentos"
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
              selectedSubcatSlug === 'all'
                ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
            }`}
          >
            Todos
          </Link>

          {otherCategories.map((c: any) => (
            <Link
              key={c.id}
              href={`/categorias/treinamentos?subcat=${c.slug}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                selectedSubcatSlug === c.slug
                  ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {/* Reels Feed */}
      {reels.length > 0 && (
        <section>
          <TreinamentosReelsFeed
            reels={reels}
            catalogSectionId="catalog-videoaulas"
            trainingsCount={training16x9Articles.length}
            latestTrainingTitle={training16x9Articles[0]?.title || null}
            latestTrainingId={training16x9Articles[0]?.id || null}
          />
        </section>
      )}

      {/* Videoaulas 16:9 */}
      {training16x9Articles.length > 0 && (
        <section id="catalog-videoaulas" className="space-y-5 scroll-mt-24">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {isTreinamentos ? 'Videoaulas' : `Videoaulas — ${category.name}`}
            </h2>
            <span className="text-xs font-medium text-[#8e8e93]">
              {training16x9Articles.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {training16x9Articles.map((art) => (
              <TrainingVideoCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {/* Bank Switcher when viewing a specific bank PDF folder */}
      {isBankPdfPage && bankPdfCategories.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {bankPdfCategories.map((bankCat: any) => (
            <Link
              key={bankCat.id}
              href={`/categorias/${bankCat.slug}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 inline-flex items-center gap-1.5 ${
                bankCat.slug === category.slug
                  ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
              }`}
            >
              <span>{bankCat.name}</span>
              <span className="opacity-60">{bankCat._count?.articles ?? 0}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Bank Folders Grid inside Materiais em PDF Hub */}
      {isPdfHub && (
        <section className="space-y-5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Bancos Parceiros
            </h2>
            <span className="text-xs font-medium text-[#8e8e93]">
              {bankPdfCategories.length}
            </span>
          </div>

          {bankPdfCategories.length === 0 ? (
            <div className="apple-surface rounded-[22px] p-10 text-center">
              <Landmark className="w-8 h-8 text-[#8e8e93] mx-auto mb-2.5 opacity-60" />
              <p className="text-sm font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                Nenhum banco cadastrado ainda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bankPdfCategories.map((bankCat: any) => {
                const count = bankCat._count?.articles ?? 0;
                return (
                  <Link
                    key={bankCat.id}
                    href={`/categorias/${bankCat.slug}`}
                    className="group apple-surface apple-card-hover rounded-[22px] p-5 flex items-center justify-between gap-4 active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-[14px] bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 transition-transform duration-300 ease-apple group-hover:scale-105">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors truncate">
                          {bankCat.name}
                        </h3>
                        <span className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] block mt-0.5">
                          {count === 1 ? '1 PDF' : `${count} PDFs`}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8e8e93] opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(!isPdfHub || manualArticles.length > 0) && (
        <CategoryMaterialsTabs
          articles={manualArticles}
          categoryName={category.name}
          isTreinamentos={isTreinamentos}
          hasVideosAbove={training16x9Articles.length > 0 || reels.length > 0}
        />
      )}
    </div>
  );
}
