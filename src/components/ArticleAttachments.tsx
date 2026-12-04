'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  Maximize2,
  Minimize2,
  ExternalLink,
  X,
} from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  fileUrl: string;
}

interface ArticleAttachmentsProps {
  attachments: Attachment[];
}

export default function ArticleAttachments({ attachments }: ArticleAttachmentsProps) {
  const [selectedFile, setSelectedFile] = useState<Attachment | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  const getEmbedUrl = (rawUrl: string): string => {
    if (!rawUrl) return '';
    const gdriveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (gdriveMatch && gdriveMatch[1]) {
      return `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`;
    }
    if (rawUrl.startsWith('/api/files/')) {
      return `${rawUrl}#toolbar=1&navpanes=1`;
    }
    return rawUrl;
  };

  useEffect(() => {
    if (!selectedFile) {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
      return;
    }

    const url = selectedFile.fileUrl;
    if (
      url.startsWith('data:application/pdf;base64,') ||
      url.startsWith('data:application/octet-stream;base64,')
    ) {
      try {
        const base64 = url.split(',')[1];
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const newBlobUrl = URL.createObjectURL(blob);
        setBlobUrl(newBlobUrl);
      } catch {
        setBlobUrl(url);
      }
    } else {
      setBlobUrl(getEmbedUrl(url));
    }

    return () => {
      if (blobUrl && blobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [selectedFile]);

  if (!attachments || attachments.length === 0) return null;

  const handleOpenViewer = (file: Attachment) => {
    setSelectedFile(file);
    setTimeout(() => {
      const viewerEl = document.getElementById('pdf-viewer-section');
      if (viewerEl) {
        viewerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleCloseViewer = () => {
    setSelectedFile(null);
    setIsFullscreen(false);
  };

  const handleDownloadFile = (e: React.MouseEvent, file: Attachment) => {
    e.preventDefault();
    if (!file?.fileUrl) return;

    if (file.fileUrl.startsWith('data:')) {
      try {
        const parts = file.fileUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/pdf';
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = file.name || 'documento.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
        return;
      } catch (err) {
        console.error('Erro no download do arquivo:', err);
      }
    }

    const a = document.createElement('a');
    a.href = file.fileUrl;
    a.download = file.name || 'documento.pdf';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const currentEmbedUrl = blobUrl || (selectedFile ? getEmbedUrl(selectedFile.fileUrl) : '');

  return (
    <div className="space-y-4">
      <div className="bg-[#f5f5f7] dark:bg-[#2c2c2e]/60 rounded-2xl p-4 sm:p-5 border border-black/[0.05] dark:border-white/[0.08] space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] dark:text-[#a1a1a6]">
            Documentos ({attachments.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {attachments.map((file) => {
            const isViewingThis = selectedFile?.id === file.id;

            return (
              <div
                key={file.id}
                className={`bg-white dark:bg-[#1c1c1e] rounded-2xl p-3.5 border transition-all duration-200 flex flex-col justify-between gap-3 ${
                  isViewingThis
                    ? 'border-[#0071e3] dark:border-[#2997ff] ring-2 ring-[#0071e3]/15'
                    : 'border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.14] dark:hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#0071e3]/10 dark:bg-[#2997ff]/15 text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0">
                    <FileText className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] leading-snug break-words">
                      {file.name}
                    </p>
                    <span className="text-[11px] text-[#8e8e93]">PDF</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenViewer(file)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.98] ${
                      isViewingThis
                        ? 'bg-[#0071e3] text-white'
                        : 'bg-[#0071e3]/10 dark:bg-[#2997ff]/15 hover:bg-[#0071e3] text-[#0071e3] dark:text-[#2997ff] hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{isViewingThis ? 'Aberto' : 'Visualizar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDownloadFile(e, file)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full text-xs font-medium bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-[#1d1d1f] dark:text-[#f5f5f7] transition-all duration-200 active:scale-[0.98]"
                    aria-label="Baixar PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Baixar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inline PDF Viewer */}
      {selectedFile && !isFullscreen && (
        <div
          id="pdf-viewer-section"
          className="animate-apple-pop rounded-2xl overflow-hidden bg-[#1c1c1e] border border-black/[0.1] dark:border-white/[0.1] shadow-apple-float"
        >
          <div className="bg-[#161617] px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] text-white">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <FileText className="w-4 h-4 text-[#2997ff] shrink-0" />
              <span className="text-xs font-medium truncate text-white/90">
                {selectedFile.name}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white/90 text-xs font-medium transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Expandir</span>
              </button>

              <a
                href={selectedFile.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white/90 text-xs font-medium transition-colors"
                aria-label="Abrir em nova aba"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={(e) => handleDownloadFile(e, selectedFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Baixar</span>
              </button>

              <button
                type="button"
                onClick={handleCloseViewer}
                className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white/70 hover:text-white transition-colors"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative w-full h-[600px] sm:h-[720px] bg-black">
            <iframe
              src={currentEmbedUrl}
              title={selectedFile.name}
              className="w-full h-full border-0"
              allow="autoplay; encrypted-media; fullscreen"
            />
          </div>
        </div>
      )}

      {/* Fullscreen Immersive Reader */}
      {selectedFile && isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex flex-col p-2 sm:p-4 animate-apple-pop">
          <div className="bg-[#1c1c1e] rounded-2xl overflow-hidden border border-white/[0.1] flex flex-col flex-1 shadow-2xl">
            <div className="bg-[#161617] px-5 py-3 flex items-center justify-between border-b border-white/[0.08] text-white">
              <div className="flex items-center gap-2.5 min-w-0 pr-3">
                <FileText className="w-4 h-4 text-[#2997ff] shrink-0" />
                <h4 className="text-sm font-medium text-white truncate">
                  {selectedFile.name}
                </h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white/90 text-xs font-medium transition-colors"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reduzir</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => handleDownloadFile(e, selectedFile)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Baixar</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseViewer}
                  className="p-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white/70 hover:text-white transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full bg-black relative">
              <iframe
                src={currentEmbedUrl}
                title={selectedFile.name}
                className="w-full h-full border-0"
                allow="autoplay; encrypted-media; fullscreen"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
