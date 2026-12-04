import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto py-20 px-4 text-center">
      <div className="apple-surface rounded-[28px] p-10 space-y-6">
        <div className="w-14 h-14 bg-black/[0.04] dark:bg-white/[0.08] text-[#6e6e73] dark:text-[#a1a1a6] rounded-2xl flex items-center justify-center mx-auto">
          <FileQuestion className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
            Página não encontrada
          </h1>
          <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
            O material ou categoria pode ter sido movido ou removido.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-[#0071e3] hover:bg-[#0077ed] text-white font-medium px-5 py-2.5 rounded-full transition-all duration-200 active:scale-[0.98] text-[13px]"
          >
            Ir para o Início
          </Link>
          <Link
            href="/categorias/all"
            className="inline-flex items-center justify-center bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-[#1d1d1f] dark:text-[#f5f5f7] font-medium px-5 py-2.5 rounded-full transition-all duration-200 active:scale-[0.98] text-[13px]"
          >
            Biblioteca
          </Link>
        </div>
      </div>
    </div>
  );
}
