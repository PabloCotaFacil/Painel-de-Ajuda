'use client';

import Image from 'next/image';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'inverted';
  showSubtitle?: boolean;
  subtitle?: string;
}

const SIZE_MAP = {
  sm: {
    px: 30,
    box: 'w-[30px] h-[30px]',
    title: 'text-[15px]',
    subtitle: 'text-[10px]',
    gap: 'gap-2.5',
  },
  md: {
    px: 38,
    box: 'w-[38px] h-[38px]',
    title: 'text-[17px]',
    subtitle: 'text-[11px]',
    gap: 'gap-3',
  },
  lg: {
    px: 56,
    box: 'w-14 h-14',
    title: 'text-[22px]',
    subtitle: 'text-xs',
    gap: 'gap-3.5',
  },
};

export default function BrandLogo({
  size = 'md',
  variant = 'default',
  showSubtitle = true,
  subtitle = 'Painel Operacional',
}: BrandLogoProps) {
  const s = SIZE_MAP[size];
  const isInverted = variant === 'inverted';

  return (
    <div className={`inline-flex items-center ${s.gap} select-none`}>
      <div
        className={`relative ${s.box} shrink-0 transition-transform duration-300 ease-apple group-hover:scale-[1.04]`}
      >
        <Image
          src="/cotafacil-icon.png"
          alt="CotaFácil"
          width={s.px * 2}
          height={s.px * 2}
          priority={size !== 'sm'}
          className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.14)]"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`${s.title} font-semibold tracking-[-0.025em] ${
            isInverted ? 'text-white' : 'text-[#1d1d1f] dark:text-[#f5f5f7]'
          }`}
        >
          Cota
          <span className={isInverted ? 'text-[#2997ff]' : 'text-[#0071e3] dark:text-[#2997ff]'}>
            Fácil
          </span>
        </span>
        {showSubtitle && (
          <span
            className={`${s.subtitle} font-medium tracking-[-0.01em] mt-0.5 ${
              isInverted ? 'text-white/60' : 'text-[#6e6e73] dark:text-[#a1a1a6]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
