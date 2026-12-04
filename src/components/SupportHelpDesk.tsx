'use client';

import { useState, useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import NotebookAssistant from './NotebookAssistant';

function WhatsAppIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.414z" />
    </svg>
  );
}

interface SupportHelpDeskProps {
  initialWhatsappNumber?: string;
  initialDefaultMessage?: string;
  initialHelpDeskUrl?: string;
}

export default function SupportHelpDesk({
  initialWhatsappNumber = '5517997750058',
  initialDefaultMessage = 'Olá! Estou consultando o Painel Operacional CotaFácil e gostaria de tirar uma dúvida.',
  initialHelpDeskUrl = '',
}: SupportHelpDeskProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState(initialWhatsappNumber);
  const [defaultMessage, setDefaultMessage] = useState(initialDefaultMessage);
  const [helpDeskUrl, setHelpDeskUrl] = useState(initialHelpDeskUrl);

  useEffect(() => {
    fetch('/api/support-config')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.whatsappNumber) {
          setWhatsappNumber(data.whatsappNumber);
          if (data.defaultMessage) setDefaultMessage(data.defaultMessage);
          if (data.helpDeskUrl !== undefined) setHelpDeskUrl(data.helpDeskUrl);
        }
      })
      .catch(() => {});
  }, []);

  const cleanPhone = whatsappNumber.replace(/\D/g, '');
  const encodedMessage = encodeURIComponent(defaultMessage);
  const waLink = `https://wa.me/${cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`}?text=${encodedMessage}`;

  return (
    <div className="fixed bottom-5 right-5 z-50 select-none flex flex-col items-end gap-2.5">
      <NotebookAssistant
        isOpen={isAiOpen}
        onToggle={() => {
          setIsAiOpen((prev) => !prev);
          setIsOpen(false);
        }}
        onClose={() => setIsAiOpen(false)}
      />

      {isOpen && (
        <div className="animate-apple-pop mb-1 w-80 bg-white/95 dark:bg-[#1c1c1e]/95 backdrop-blur-2xl rounded-[24px] p-5 border border-black/[0.08] dark:border-white/[0.12] shadow-apple-float space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#25D366]" />
              <span className="text-[14px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                Suporte Operacional
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
            Fale diretamente com a equipe da Matriz CotaFácil.
          </p>

          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full text-[13px] font-medium flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Abrir WhatsApp</span>
          </a>

          {helpDeskUrl && (
            <a
              href={helpDeskUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-[#1d1d1f] dark:text-[#f5f5f7] rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir chamado</span>
            </a>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setIsAiOpen(false);
        }}
        className="group relative w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-apple-float hover:scale-105 active:scale-95 transition-all duration-300 ease-apple flex items-center justify-center"
        aria-label="Suporte no WhatsApp"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <WhatsAppIcon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
        )}
        {!isOpen && (
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 ease-apple absolute right-14 bg-[#1d1d1f] dark:bg-[#2c2c2e] text-white text-xs font-medium px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap hidden sm:block">
            WhatsApp
          </span>
        )}
      </button>
    </div>
  );
}
