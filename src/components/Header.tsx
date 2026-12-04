'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import {
  Search,
  Video,
  FileText,
  X,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import BrandLogo from '@/components/BrandLogo';

interface SearchArticleResult {
  id: string;
  title: string;
  summary: string;
  videoUrl?: string | null;
  videoType?: string | null;
  categoryName: string;
  categorySlug: string;
  attachmentsCount: number;
  firstAttachmentName?: string | null;
}

interface SearchReelResult {
  id: string;
  title: string;
  description?: string | null;
  categoryTag?: string | null;
  videoUrl: string;
}

export default function Header({ initialSearch = '' }: { initialSearch?: string }) {
  const [navCategories, setNavCategories] = useState<
    Array<{ id: string; name: string; slug: string; icon?: string | null }>
  >([
    { id: 'default-imobiliario', name: 'Regras Gerais', slug: 'imobiliario', icon: 'home' },
  ]);

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNavCategories(
            data.filter((c: any) => c.slug !== 'treinamentos' && c.icon !== 'bank-pdf')
          );
        }
      })
      .catch(console.error);
  }, []);

  const [search, setSearch] = useState(initialSearch);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<{
    articles: SearchArticleResult[];
    reels: SearchReelResult[];
  }>({ articles: [], reels: [] });

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed.length < 2) {
      setResults({ articles: [], reels: [] });
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults({
            articles: data.articles || [],
            reels: data.reels || [],
          });
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Erro na busca rápida:', err);
        }
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsOpen(false);
    if (search.trim()) {
      router.push(`/?q=${encodeURIComponent(search.trim())}#materiais-section`);
      setTimeout(() => {
        const target = document.getElementById('materiais-section');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      router.push('/');
    }
  };

  const handleClearSearch = () => {
    setSearch('');
    setResults({ articles: [], reels: [] });
    setIsOpen(false);
    router.push('/');
  };

  const totalResults = results.articles.length + results.reels.length;

  const navItems = [
    { href: '/', label: 'Início' },
    { href: '/categorias/all', label: 'Biblioteca' },
    { href: '/categorias/treinamentos', label: 'Aulas' },
    ...navCategories.map((c) => ({
      href: `/categorias/${c.slug}`,
      label: c.slug === 'imobiliario' ? 'Regras Gerais' : c.name,
    })),
  ];

  return (
    <header className="apple-glass sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.08] transition-colors duration-300">
      {/* Main Bar */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 sm:gap-5">
        <Link href="/" className="group shrink-0 focus:outline-none">
          <BrandLogo size="md" />
        </Link>

        {/* Spotlight Search */}
        <div ref={searchContainerRef} className="order-3 md:order-2 w-full md:max-w-[460px] relative">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar manuais, bancos ou aulas..."
              value={search}
              onFocus={() => {
                if (search.trim().length >= 2) setIsOpen(true);
              }}
              onChange={(e) => {
                setSearch(e.target.value);
                setIsOpen(e.target.value.trim().length >= 2);
              }}
              className="w-full pl-10 pr-10 py-2 rounded-full bg-black/[0.05] dark:bg-white/[0.09] text-[#1d1d1f] dark:text-[#f5f5f7] placeholder-[#8e8e93] text-[13px] border border-transparent focus:bg-white dark:focus:bg-[#1c1c1e] focus:border-[#0071e3]/40 dark:focus:border-[#2997ff]/50 focus:outline-none focus:ring-4 focus:ring-[#0071e3]/10 transition-all duration-300 ease-apple"
            />

            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {isSearching && <Loader2 className="w-3.5 h-3.5 text-[#0071e3] animate-spin" />}
              {search && !isSearching && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="p-0.5 text-[#8e8e93] hover:text-[#1d1d1f] dark:hover:text-white rounded-full transition-colors"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          {/* Spotlight Results Dropdown */}
          {isOpen && search.trim().length >= 2 && (
            <div className="animate-apple-pop absolute left-0 right-0 mt-2.5 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-2xl rounded-2xl border border-black/[0.08] dark:border-white/[0.12] shadow-apple-float overflow-hidden z-50 max-h-[70vh] flex flex-col">
              <div className="px-4 py-2.5 border-b border-black/[0.05] dark:border-white/[0.07] flex items-center justify-between text-[11px] text-[#6e6e73] dark:text-[#a1a1a6]">
                <span className="truncate">
                  Resultados para <strong className="text-[#1d1d1f] dark:text-white font-semibold">&ldquo;{search.trim()}&rdquo;</strong>
                </span>
                <span className="shrink-0 ml-2">
                  {isSearching ? 'Buscando...' : `${totalResults}`}
                </span>
              </div>

              <div className="overflow-y-auto divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {!isSearching && totalResults === 0 ? (
                  <div className="py-8 px-4 text-center">
                    <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Nenhum resultado encontrado
                    </p>
                    <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] mt-1">
                      Tente termos como Caixa, LTV, FGTS ou Itaú.
                    </p>
                  </div>
                ) : (
                  <>
                    {results.articles.length > 0 && (
                      <div className="p-2 space-y-0.5">
                        <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8e8e93]">
                          Materiais
                        </div>
                        {results.articles.map((art) => {
                          const isReel =
                            art.videoType === 'reel' ||
                            (art.videoUrl?.includes('/shorts/') && art.videoType !== 'training');
                          return (
                            <Link
                              key={art.id}
                              href={`/artigos/${art.id}`}
                              onClick={() => setIsOpen(false)}
                              className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors duration-200 group"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] truncate transition-colors">
                                  {art.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
                                  <span className="truncate">{art.categoryName}</span>
                                  {art.videoUrl && (
                                    <span className="inline-flex items-center gap-1 shrink-0">
                                      <Video className="w-3 h-3" />
                                      {isReel ? 'Pílula' : 'Vídeo'}
                                    </span>
                                  )}
                                  {art.attachmentsCount > 0 && (
                                    <span className="inline-flex items-center gap-1 shrink-0">
                                      <FileText className="w-3 h-3" />
                                      {art.attachmentsCount} PDF
                                    </span>
                                  )}
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-[#8e8e93] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    {results.reels.length > 0 && (
                      <div className="p-2 space-y-0.5">
                        <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8e8e93]">
                          Pílulas
                        </div>
                        {results.reels.map((reel) => (
                          <Link
                            key={reel.id}
                            href={`/categorias/treinamentos?reel=${encodeURIComponent(reel.id)}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors duration-200 group"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] truncate transition-colors">
                                {reel.title}
                              </p>
                              <span className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93] block truncate">
                                {reel.categoryTag || 'Treinamento rápido'}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#8e8e93] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {totalResults > 0 && (
                <button
                  type="button"
                  onClick={() => handleSearchSubmit()}
                  className="w-full py-2.5 px-4 bg-[#f5f5f7] dark:bg-[#2c2c2e] hover:bg-[#e8e8ed] dark:hover:bg-[#3a3a3c] text-[#0071e3] dark:text-[#2997ff] text-xs font-medium flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Ver todos os {totalResults} resultados</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          <ThemeToggle />
        </div>
      </div>

      {/* Slim Navigation Bar */}
      <nav
        aria-label="Navegação principal"
        className="border-t border-black/[0.04] dark:border-white/[0.06]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 ease-apple ${
                  isActive
                    ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                    : 'text-[#6e6e73] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.07]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
