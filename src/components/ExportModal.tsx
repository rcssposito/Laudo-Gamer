import { useEffect, useState } from 'react';
import { Copy, Download, Image as ImageIcon, Loader2, Share2, X } from 'lucide-react';
import {
  canSharePngFiles,
  copyLaudoPngToClipboard,
  downloadLaudoPng,
  exportLaudoPngBlob,
  shareLaudoPng,
} from '../lib/exportCanvas';
import type { ExportFormat, LaudoResult } from '../types/laudo';

interface ExportModalProps {
  open: boolean;
  result: LaudoResult;
  onClose: () => void;
  onNotify: (text: string, tone?: 'success' | 'error') => void;
}

export function ExportModal({ open, result, onClose, onNotify }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('story');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [busyAction, setBusyAction] = useState<'download' | 'copy' | 'share' | null>(null);
  const canShareImage = canSharePngFiles();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let localUrl: string | null = null;
    setRendering(true);

    exportLaudoPngBlob(result, format)
      .then((blob) => {
        if (cancelled) return;
        localUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return localUrl;
        });
      })
      .catch(() => {
        if (!cancelled) {
          onNotify('Não foi possível renderizar a prévia PNG.', 'error');
        }
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, result, format, onNotify]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open) return null;

  const handleDownload = async () => {
    setBusyAction('download');
    try {
      await downloadLaudoPng(result, format);
      onNotify(
        format === 'story'
          ? 'PNG 9:16 baixado para Instagram Stories!'
          : 'Card 4:5 baixado para WhatsApp / Discord!',
      );
    } catch {
      onNotify('Erro ao baixar imagem PNG.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyImage = async () => {
    setBusyAction('copy');
    try {
      await copyLaudoPngToClipboard(result, format);
      onNotify('Imagem copiada para a área de transferência!');
    } catch {
      onNotify('Seu navegador bloqueou copiar imagem; use "Baixar PNG".', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleShareImage = async () => {
    setBusyAction('share');
    try {
      const status = await shareLaudoPng(result, format);
      if (status === 'shared') {
        onNotify('Laudo PNG compartilhado!');
      }
    } catch {
      onNotify('Não foi possível compartilhar direto; use "Baixar PNG".', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="paper-dossier rounded-sm w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 border-b border-dashed border-[#B8AA92] flex items-center justify-between gap-3">
          <div>
            <h3
              id="export-modal-title"
              className="text-lg sm:text-xl font-bold text-[#1E1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Exportar Laudo para Redes
            </h3>
            <p className="text-xs font-mono text-[#5C544B]">
              Geração local em alta resolução (1080px) pronta para compartilhar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de exportação"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-sm border border-[#D3C7B2] bg-[#FAF6EE] hover:bg-[#EFE8D8] text-[#1E1B18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector */}
        <div className="px-4 py-3 sm:px-6 bg-[#F6EFE2] border-b border-dashed border-[#D3C7B2] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFormat('story')}
            className={`min-h-[40px] px-3 py-1.5 rounded-sm font-mono text-xs font-semibold border cursor-pointer transition-colors ${
              format === 'story'
                ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C]'
                : 'bg-[#FAF6EE] text-[#1E1B18] border-[#B8AA92] hover:bg-[#EDE3D0]'
            }`}
          >
            Instagram Stories (9:16 · 1080×1920)
          </button>
          <button
            type="button"
            onClick={() => setFormat('card')}
            className={`min-h-[40px] px-3 py-1.5 rounded-sm font-mono text-xs font-semibold border cursor-pointer transition-colors ${
              format === 'card'
                ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C]'
                : 'bg-[#FAF6EE] text-[#1E1B18] border-[#B8AA92] hover:bg-[#EDE3D0]'
            }`}
          >
            WhatsApp / Discord Card (4:5 · 1080×1350)
          </button>
        </div>

        {/* Preview Stage */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#E5DCCB] flex items-center justify-center min-h-[280px]">
          {rendering ? (
            <div className="flex flex-col items-center gap-2 font-mono text-xs text-[#5C544B]">
              <Loader2 className="w-6 h-6 animate-spin text-[#A81C1C]" />
              <span>Imprimindo prontuário clínico...</span>
            </div>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt={`Prévia do Laudo Gamer em formato ${format === 'story' ? 'Stories 9:16' : 'Card 4:5'}`}
              className="max-h-[54vh] w-auto rounded-sm shadow-xl border border-[#B8AA92]"
            />
          ) : (
            <div className="flex items-center gap-2 font-mono text-xs text-[#5C544B]">
              <ImageIcon className="w-5 h-5" />
              <span>Prévia indisponível</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-4 py-3.5 sm:px-6 border-t border-dashed border-[#B8AA92] bg-[#FAF6EE] flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleCopyImage}
            disabled={rendering || busyAction !== null}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#F6EFE2] hover:bg-[#EDE3D0] border border-[#B8AA92] rounded-sm font-mono text-xs font-semibold uppercase tracking-wider text-[#1E1B18] cursor-pointer disabled:opacity-50"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>{busyAction === 'copy' ? 'Copiando...' : 'Copiar Imagem'}</span>
          </button>

          {canShareImage && (
            <button
              type="button"
              onClick={handleShareImage}
              disabled={rendering || busyAction !== null}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#F6EFE2] hover:bg-[#EDE3D0] border border-[#B8AA92] rounded-sm font-mono text-xs font-semibold uppercase tracking-wider text-[#1E1B18] cursor-pointer disabled:opacity-50"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{busyAction === 'share' ? 'Abrindo...' : 'Compartilhar'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            disabled={rendering || busyAction !== null}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 bg-[#A81C1C] hover:bg-[#881414] rounded-sm font-mono text-xs font-bold uppercase tracking-wider text-[#FAF6EE] shadow-sm cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{busyAction === 'download' ? 'Gerando...' : 'Baixar PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
