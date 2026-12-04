import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import Header from '@/components/Header';
import NavigationProgressBar from '@/components/NavigationProgressBar';
import SupportHelpDesk from '@/components/SupportHelpDesk';
import BrandLogo from '@/components/BrandLogo';

export const metadata: Metadata = {
  title: 'Painel Operacional | CotaFácil',
  description: 'Portal de conhecimento, regras de crédito imobiliário, esteiras operacionais e materiais de treinamento.',
  icons: {
    icon: '/painel-icon.png',
    shortcut: '/painel-icon.png',
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://player.vimeo.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://i.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://f.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://vod-progressive.akamaized.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://vumbnail.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://img.youtube.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://player.vimeo.com" />
        <link rel="dns-prefetch" href="https://i.vimeocdn.com" />
        <link rel="dns-prefetch" href="https://f.vimeocdn.com" />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="bg-[#f5f5f7] dark:bg-black text-[#1d1d1f] dark:text-[#f5f5f7] antialiased min-h-screen flex flex-col justify-between relative">
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>

        <div className="flex-1 flex flex-col">
          <Header />
          <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 animate-apple-in">
            {children}
          </main>
        </div>

        <SupportHelpDesk />

        <footer className="border-t border-black/[0.06] dark:border-white/[0.08] bg-white/60 dark:bg-[#111113]/80 backdrop-blur-xl mt-16 transition-colors duration-300">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <BrandLogo size="sm" />
            <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93]">
              © {new Date().getFullYear()} CotaFácil Soluções Financeiras. Todos os direitos reservados.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
