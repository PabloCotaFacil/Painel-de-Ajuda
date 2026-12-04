'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layers, Home, Video, FolderOpen, FileText, ChevronRight } from 'lucide-react';

interface CategoryCardsProps {
  activeSlug?: string;
  floating?: boolean;
  initialCategories?: DynamicCategory[];
}

interface DynamicCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
}

export default function CategoryCards({
  activeSlug,
  initialCategories = [],
}: CategoryCardsProps) {
  const [dbCategories, setDbCategories] = useState<DynamicCategory[]>(initialCategories);

  useEffect(() => {
    if (initialCategories.length === 0) {
      fetch('/api/categories')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setDbCategories(data);
          }
        })
        .catch(console.error);
    }
  }, [initialCategories]);

  const allCard = {
    name: 'Biblioteca Completa',
    slug: 'all',
    description: 'Todas as esteiras, regras e manuais em um só lugar.',
    icon: Layers,
    accent: 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]',
  };

  const visibleDbCategories = dbCategories.filter((c) => c.icon !== 'bank-pdf');

  const dynamicCards = (visibleDbCategories.length > 0
    ? visibleDbCategories
    : [
        {
          name: 'Regras Gerais',
          slug: 'imobiliario',
          description: 'Financiamento habitacional, Home Equity e repasse bancário.',
          icon: 'home',
        },
        {
          name: 'Materiais em PDF',
          slug: 'materiais-pdf',
          description: 'Manuais completos e documentos em PDF por banco.',
          icon: 'file',
        },
        {
          name: 'Aulas',
          slug: 'treinamentos',
          description: 'Videoaulas e pílulas rápidas operacionais.',
          icon: 'video',
        },
      ]
  ).map((cat) => {
    const isVideo = cat.slug === 'treinamentos';
    const isHome = cat.slug === 'imobiliario' || cat.icon === 'home';
    const isPdf = cat.slug.includes('pdf') || cat.icon === 'file';

    return {
      name: isVideo ? 'Aulas' : cat.slug === 'imobiliario' ? 'Regras Gerais' : cat.name,
      slug: cat.slug,
      description: cat.description || 'Regras e procedimentos operacionais.',
      icon: isVideo ? Video : isHome ? Home : isPdf ? FileText : FolderOpen,
      accent: isVideo
        ? 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
        : isPdf
        ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
        : 'bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]',
    };
  });

  const cards = [allCard, ...dynamicCards];

  return (
    <section>
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          cards.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } gap-4`}
      >
        {cards.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeSlug === cat.slug;
          const targetUrl = `/categorias/${cat.slug}`;

          return (
            <Link
              key={cat.slug}
              href={targetUrl}
              className={`group apple-surface apple-card-hover rounded-[22px] p-5 sm:p-6 flex flex-col justify-between min-h-[164px] active:scale-[0.99] ${
                isSelected ? 'ring-2 ring-[#0071e3] dark:ring-[#2997ff]' : ''
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 transition-transform duration-300 ease-apple group-hover:scale-105 ${cat.accent}`}
                  >
                    <Icon className="w-[19px] h-[19px]" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8e8e93] opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-300 ease-apple" />
                </div>

                <div>
                  <h3 className="font-semibold text-[15px] tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7] leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] mt-1 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
