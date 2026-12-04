'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Edit2 } from 'lucide-react';

export default function AdminArticleEditButton({ articleId }: { articleId: string }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch('/api/auth/credentials', {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then(async (res) => {
        if (!res.ok) {
          setIsAdmin(false);
          return;
        }
        const data = await res.json().catch(() => null);
        setIsAdmin(Boolean(data && data.isAdmin === true && data.username));
      })
      .catch(() => {
        setIsAdmin(false);
      });
  }, []);

  if (!isAdmin) return null;

  return (
    <Link
      href={`/admin/materiais?edit=${articleId}`}
      className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] hover:opacity-90 px-3.5 py-1.5 rounded-full transition-all duration-200 active:scale-[0.97]"
    >
      <Edit2 className="w-3.5 h-3.5" />
      <span>Editar</span>
    </Link>
  );
}
