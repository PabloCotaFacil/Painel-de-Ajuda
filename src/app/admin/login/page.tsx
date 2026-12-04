'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, User, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Usuário ou senha incorretos');
        setLoading(false);
      } else {
        router.push('/admin/materiais');
        router.refresh();
      }
    } catch {
      setError('Erro ao conectar ao servidor');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto py-14 sm:py-20 px-4">
      <div className="apple-surface rounded-[28px] p-8 sm:p-10 space-y-7">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="w-16 h-16">
              <Image
                src="/cotafacil-icon.png"
                alt="CotaFácil"
                width={128}
                height={128}
                priority
                className="w-full h-full object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.18)]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Acesso Administrativo
            </h1>
            <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
              Painel Operacional CotaFácil
            </p>
          </div>
        </div>

        {error && (
          <div className="animate-apple-pop bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium px-4 py-3 rounded-2xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6] block pl-1">
              Usuário
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#f5f5f7] dark:bg-[#2c2c2e] border border-transparent focus:border-[#0071e3]/40 dark:focus:border-[#2997ff]/50 rounded-2xl text-[14px] text-[#1d1d1f] dark:text-[#f5f5f7] placeholder-[#8e8e93] focus:bg-white dark:focus:bg-[#1c1c1e] focus:outline-none focus:ring-4 focus:ring-[#0071e3]/10 transition-all"
                required
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#6e6e73] dark:text-[#a1a1a6] block pl-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#f5f5f7] dark:bg-[#2c2c2e] border border-transparent focus:border-[#0071e3]/40 dark:focus:border-[#2997ff]/50 rounded-2xl text-[14px] text-[#1d1d1f] dark:text-[#f5f5f7] placeholder-[#8e8e93] focus:bg-white dark:focus:bg-[#1c1c1e] focus:outline-none focus:ring-4 focus:ring-[#0071e3]/10 transition-all"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-60 text-white font-medium rounded-full transition-all duration-200 active:scale-[0.98] text-[14px] flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? 'Entrando...' : 'Entrar'}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
