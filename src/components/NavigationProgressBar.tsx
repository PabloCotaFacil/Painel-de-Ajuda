'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (
        href &&
        href.startsWith('/') &&
        !href.startsWith('/#') &&
        !target.getAttribute('target') &&
        !e.ctrlKey &&
        !e.metaKey
      ) {
        if (href !== window.location.pathname + window.location.search) {
          setLoading(true);
        }
      }
    };

    window.addEventListener('click', handleAnchorClick);
    return () => window.removeEventListener('click', handleAnchorClick);
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden pointer-events-none">
      <div
        className="h-full w-1/3 bg-gradient-to-r from-transparent via-[#0071e3] dark:via-[#2997ff] to-transparent"
        style={{ animation: 'appleProgressSweep 1.1s cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
      />
    </div>
  );
}
