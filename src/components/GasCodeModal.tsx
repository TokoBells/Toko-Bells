import { useEffect, useState } from 'react';
import { X, Copy, Check, Download } from 'lucide-react';
import {
  GAS_CODE_GS,
  GAS_INDEX_HTML,
  GAS_DEPLOY_STEPS,
} from '../data/gasTemplates';
import { GAS_PURCHASING_GS } from '../data/gasPurchasingCode';
import { GAS_MODULES_GS } from '../data/gasAllModulesCode';

export type GasTabKey = 'code' | 'purchasing' | 'modules' | 'html' | 'guide';

interface GasCodeModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: GasTabKey;
}

export function GasCodeModal({
  open,
  onClose,
  initialTab = 'code',
}: GasCodeModalProps) {
  const [tab, setTab] = useState<GasTabKey>(initialTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [tab, open]);

  if (!open) return null;

  const activeContent =
    tab === 'code'
      ? GAS_CODE_GS
      : tab === 'purchasing'
        ? GAS_PURCHASING_GS
        : tab === 'modules'
          ? GAS_MODULES_GS
          : GAS_INDEX_HTML;
  const activeFilename =
    tab === 'code'
      ? 'Code.gs'
      : tab === 'purchasing'
        ? 'Purchasing.gs'
        : tab === 'modules'
          ? 'Modules.gs'
          : 'Index.html';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = activeContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const mime = tab === 'html' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([activeContent], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241E30]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gas-modal-title"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-3xl max-h-[86vh] rounded-2xl bg-white shadow-[0_24px_64px_rgba(36,30,48,0.24)] border border-[#E6E2EE] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#ECE8F2]">
          <div className="min-w-0">
            <h2
              id="gas-modal-title"
              className="font-display text-base font-bold text-[#2C2638] truncate"
            >
              Kode Google Apps Script
            </h2>
            <p className="text-xs text-[#6B627A] truncate">
              Siap disalin ke script.google.com sebagai Web App
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 -mr-1 rounded-lg text-[#6B627A] hover:text-[#2C2638] hover:bg-[#F3F0F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#FAF9FC] border-b border-[#ECE8F2]">
          <div className="flex items-center gap-1 p-1 bg-[#EDE9F3] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('code')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'code'
                  ? 'bg-white text-[#2C2638] shadow-sm'
                  : 'text-[#5E556E] hover:text-[#2C2638]'
              }`}
            >
              Code.gs
            </button>
            <button
              type="button"
              onClick={() => setTab('purchasing')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'purchasing'
                  ? 'bg-white text-[#2C2638] shadow-sm'
                  : 'text-[#5E556E] hover:text-[#2C2638]'
              }`}
            >
              Purchasing.gs
            </button>
            <button
              type="button"
              onClick={() => setTab('modules')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'modules'
                  ? 'bg-white text-[#2C2638] shadow-sm'
                  : 'text-[#5E556E] hover:text-[#2C2638]'
              }`}
            >
              Modules.gs
            </button>
            <button
              type="button"
              onClick={() => setTab('html')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'html'
                  ? 'bg-white text-[#2C2638] shadow-sm'
                  : 'text-[#5E556E] hover:text-[#2C2638]'
              }`}
            >
              Index.html
            </button>
            <button
              type="button"
              onClick={() => setTab('guide')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'guide'
                  ? 'bg-white text-[#2C2638] shadow-sm'
                  : 'text-[#5E556E] hover:text-[#2C2638]'
              }`}
            >
              Panduan Deploy
            </button>
          </div>

          {tab !== 'guide' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DCD6E6] bg-white text-[#3B3349] hover:bg-[#F4F1F8] transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#139487]" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Salin {activeFilename}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#6E3867] text-white hover:bg-[#5B2D55] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto bg-[#F8F6FB]">
          {tab === 'guide' ? (
            <div className="p-6 space-y-5 bg-white">
              {GAS_DEPLOY_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 pb-5 border-b border-[#EFEBF5] last:border-b-0 last:pb-0"
                >
                  <div className="w-7 h-7 shrink-0 rounded-lg bg-[#F1ECF6] text-[#6E3867] font-display text-xs font-bold flex items-center justify-center tabular-nums">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2C2638]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#574E66]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}

              <div className="mt-4 p-4 rounded-xl bg-[#FFF0F6] border border-[#F4CFE0] space-y-2 text-xs text-[#5B2E45]">
                <h3 className="text-sm font-bold text-[#3A1F2D]">
                  Pisahkan Link Pembeli (Vercel) &amp; Karyawan (Google Apps Script)
                </h3>
                <p className="leading-relaxed">
                  Untuk <strong>Karyawan</strong>, bagikan link Web App Google Apps Script (berakhiran <code>/exec</code>) — sudah dilengkapi Login Sandi Unik, RBAC per jobdesk, 7 Modul ERP, dan <strong>Kasir Toko (POS Offline)</strong>.
                </p>
                <p className="leading-relaxed">
                  Untuk <strong>Pembeli</strong>, deploy proyek ini ke <strong>Vercel</strong> lalu tambahkan 2 Environment Variables berikut di Vercel Dashboard → <em>Settings → Environment Variables</em>:
                </p>
                <pre className="p-2.5 rounded-lg bg-white border border-[#F4D5E2] font-mono text-[11px] text-[#3A1F2D] overflow-x-auto">
{`VITE_PUBLIC_STORE_ONLY=true
VITE_GAS_WEBHOOK_URL=https://script.google.com/macros/s/ID_ANDA/exec`}
                </pre>
                <p className="text-[11px] text-[#785266] leading-relaxed">
                  Dengan pengaturan itu, pembeli di Vercel hanya melihat <strong>Toko Online Cute Pink</strong> murni (tanpa tombol Portal ERP/login karyawan), dan setiap pesanan online otomatis tersimpan ke tab <strong>DB_Online_Orders</strong> di Google Sheets &amp; muncul di menu <strong>Sales → Transaksi → Pesanan Online (Vercel)</strong>!
                </p>
              </div>
            </div>
          ) : (
            <pre className="p-5 text-xs leading-relaxed font-mono text-[#2F293D] overflow-x-auto select-all">
              <code>{activeContent}</code>
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
