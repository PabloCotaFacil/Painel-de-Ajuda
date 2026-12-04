'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  X,
  ArrowUp,
  FileText,
  BookOpen,
  RotateCcw,
  Loader2,
  ChevronRight,
} from 'lucide-react';

export interface AssistantSource {
  index: number;
  id: string;
  title: string;
  categoryName: string;
  hasPdf: boolean;
  url: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: AssistantSource[];
  mode?: 'gemini' | 'openai' | 'local';
  needsApiKey?: boolean;
}

interface NotebookAssistantProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const STARTER_QUESTIONS = [
  'Qual a taxa de juros do Santander?',
  'Quais documentos são exigidos no crédito imobiliário?',
  'Quais são as regras do FGTS no financiamento?',
];

function renderFormattedLine(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-[#1d1d1f] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-[#2c2c2e] dark:text-[#e5e5ea]">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0071e3] dark:bg-[#2997ff]" />
              <span>{renderFormattedLine(trimmed.slice(2), `li-${i}`)}</span>
            </div>
          );
        }
        return <p key={i}>{renderFormattedLine(line, `p-${i}`)}</p>;
      })}
    </div>
  );
}

export default function NotebookAssistant({
  isOpen,
  onToggle,
  onClose,
}: NotebookAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: historyPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro ao consultar os materiais.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.answer || 'Não foi possível gerar uma resposta no momento.',
        sources: Array.isArray(data.sources) ? data.sources : [],
        mode: data.mode,
        needsApiKey: Boolean(data.needsApiKey),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro de conexão ao consultar a IA.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    askQuestion(input);
  }

  function handleReset() {
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col items-end">
      {isOpen && (
        <div className="animate-apple-pop mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[72vh] flex flex-col bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.12] rounded-[26px] shadow-apple-float overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0">
                <Image
                  src="/cotafacil-icon.png"
                  alt="CotaFácil IA"
                  width={64}
                  height={64}
                  className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.14)]"
                />
              </div>
              <div>
                <h4 className="font-semibold text-[14px] tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7] leading-tight">
                  CotaFácil IA
                </h4>
                <p className="text-[11px] text-[#6e6e73] dark:text-[#a1a1a6] leading-tight">
                  Base oficial de manuais e PDFs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Nova conversa"
                  className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#f5f5f7]/60 dark:bg-black/30 select-text">
            {messages.length === 0 ? (
              <div className="space-y-2 py-2">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askQuestion(q)}
                    className="w-full text-left text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] bg-white dark:bg-[#2c2c2e]/80 hover:bg-black/[0.02] dark:hover:bg-[#3a3a3c] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 transition-all duration-200 flex items-center justify-between gap-2 group"
                  >
                    <span>{q}</span>
                    <ChevronRight className="w-4 h-4 text-[#8e8e93] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[85%] bg-[#0071e3] text-white text-[13px] leading-relaxed px-3.5 py-2.5 rounded-2xl rounded-br-md">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="w-full bg-white dark:bg-[#2c2c2e]/90 border border-black/[0.06] dark:border-white/[0.08] rounded-2xl rounded-bl-md p-3.5 space-y-3">
                      <FormattedAnswer text={msg.content} />

                      {msg.needsApiKey && (
                        <div className="text-[11px] leading-snug text-amber-800 dark:text-amber-200 bg-amber-500/10 rounded-xl px-3 py-2">
                          Configure a chave Gemini em <strong>Admin → Assistente IA</strong> para leitura completa dos PDFs.
                        </div>
                      )}

                      {msg.sources && msg.sources.length > 0 && (
                        <div className="pt-2.5 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8e8e93]">
                            Fontes
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src) => (
                              <Link
                                key={src.id}
                                href={src.url}
                                onClick={onClose}
                                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors"
                              >
                                {src.hasPdf ? (
                                  <FileText className="w-3 h-3 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                                ) : (
                                  <BookOpen className="w-3 h-3 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                                )}
                                <span className="truncate max-w-[190px]">{src.title}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="inline-flex items-center gap-2 text-xs text-[#6e6e73] dark:text-[#a1a1a6] bg-white dark:bg-[#2c2c2e] border border-black/[0.06] dark:border-white/[0.08] rounded-full px-3.5 py-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0071e3] dark:text-[#2997ff]" />
                <span>Consultando...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white dark:bg-[#1c1c1e] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre bancos, regras ou PDFs..."
              disabled={loading}
              className="flex-1 text-[13px] bg-black/[0.05] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-[#0071e3]/35 disabled:opacity-60 transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar"
              className="w-8 h-8 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:bg-black/10 dark:disabled:bg-white/10 text-white flex items-center justify-center transition-all duration-200 active:scale-95 disabled:cursor-not-allowed shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Minimalist Floating Trigger */}
      <button
        type="button"
        onClick={onToggle}
        className="group relative w-12 h-12 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] shadow-apple-float hover:scale-105 active:scale-95 transition-all duration-300 ease-apple flex items-center justify-center ring-1 ring-black/[0.08] dark:ring-white/[0.15]"
        aria-label="CotaFácil IA"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <Sparkles className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
        )}
        {!isOpen && (
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 ease-apple absolute right-14 bg-[#1d1d1f] dark:bg-[#2c2c2e] text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap hidden sm:block">
            CotaFácil IA
          </span>
        )}
      </button>
    </div>
  );
}
