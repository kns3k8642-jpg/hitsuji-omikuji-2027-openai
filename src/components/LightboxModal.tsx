import { useEffect, useRef } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { canShareFile, downloadBlob, shareBlobFile } from '../utils/fileActions';

export interface LightboxPayload {
  blob: Blob;
  mimeType: string;
  title: string;
  filename: string;
  url: string;
}

interface LightboxModalProps {
  item: LightboxPayload | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const shareable = canShareFile(item.blob, item.filename, item.mimeType);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-dialog-title"
      className="fixed inset-0 z-50 flex flex-col bg-[#0f1728]/95 p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 pb-3 text-white">
        <p id="lightbox-dialog-title" className="truncate font-serif text-base font-bold sm:text-lg">
          {item.title}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[44px] min-w-[84px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/50 bg-white/10 px-4 text-sm font-bold text-white transition-colors hover:bg-white/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          閉じる
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 items-center justify-center overflow-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={item.url}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full rounded-lg bg-[#f6f0e3] object-contain shadow-2xl"
        />
      </div>

      <div className="flex shrink-0 items-center justify-center gap-3 pt-3">
        <button
          type="button"
          onClick={() => downloadBlob(item.blob, item.filename)}
          className="inline-flex min-h-[46px] min-w-[160px] items-center justify-center gap-2 rounded-xl bg-[#b43427] px-6 text-sm font-bold text-white transition-colors hover:bg-[#8f2419]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          画像を保存
        </button>
        {shareable && (
          <button
            type="button"
            onClick={() => shareBlobFile(item.blob, item.filename, item.mimeType, item.title)}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/50 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            共有
          </button>
        )}
      </div>
    </div>
  );
}
