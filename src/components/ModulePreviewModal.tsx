import { useEffect, useRef } from 'react';
import { X, Code2, Check } from 'lucide-react';
import { ErpModule } from '../data/modules';
import { ModuleIcon } from './ModuleIcon';

interface ModulePreviewModalProps {
  module: ErpModule | null;
  onClose: () => void;
  onOpenGasCode: () => void;
}

export function ModulePreviewModal({
  module,
  onClose,
  onOpenGasCode,
}: ModulePreviewModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!module) return;
    closeRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [module, onClose]);

  if (!module) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241E30]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_24px_60px_rgba(36,30,48,0.22)] border border-[#E6E2EE]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 shrink-0 rounded-[14px] bg-[#FAF9FC] border border-[#ECE8F2] flex items-center justify-center">
              <ModuleIcon id={module.id} className="w-10 h-10" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#6B627A] tabular-nums">
                Modul {String(module.order).padStart(2, '0')} · {module.code}
              </p>
              <h2
                id="module-modal-title"
                className="font-display text-lg font-bold text-[#2C2638] truncate"
              >
                {module.fullTitle}
              </h2>
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 -mr-1 -mt-1 rounded-lg text-[#6B627A] hover:text-[#2C2638] hover:bg-[#F3F0F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#4F475E]">
          {module.summary}
        </p>

        <div className="mt-5 pt-4 border-t border-[#ECE8F2]">
          <div className="flex items-center justify-between text-xs text-[#6B627A] mb-3">
            <span className="font-medium text-[#2C2638]">Cakupan fitur utama</span>
            <span className="font-mono">{module.sheetTab}</span>
          </div>

          <ul className="space-y-2">
            {module.features.map((feat) => (
              <li
                key={feat}
                className="flex items-start gap-2.5 text-sm text-[#3F384D]"
              >
                <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#139487]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#ECE8F2]">
          <span className="text-xs text-[#726982] truncate">
            Handler: <span className="font-mono text-[#4A4259]">{module.gasHandler}()</span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGasCode();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#6E3867] text-white hover:bg-[#5B2D55] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/50 focus-visible:ring-offset-1"
            >
              <Code2 className="w-3.5 h-3.5" />
              Kode GAS
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium rounded-lg text-[#4A4259] hover:bg-[#F3F0F7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
