import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, Presentation } from 'lucide-react';

const PPT_MIME =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';

export interface HiddenPptDownloadProps {
  url?: string;
  filename?: string;
  title?: string;
  subtitle?: string;
  sectionTitle?: string;
  items?: string[];
  buttonLabel?: string;
  buttonClassName?: string;
}

const DEFAULT_ITEMS = [
  'Cover resmi dengan Logo UNIS & identitas penyusun lengkap',
  'Penjelasan mudah dipahami untuk 8 poin Agile Scrum + keterkaitan ke Toko Bells',
  'Semua diagram asli (Alur Scrum, Roadmap, Arsitektur 8 Tab & Flowchart)',
  'Manual Book bergambar lengkap dari Login hingga 6 Laporan Resmi berstempel',
];

export function HiddenPptDownloadPage({
  url = '/PPT_Agile_Scrum_ERP_Purchasing_Toko_Bells.pptx',
  filename = 'PPT_Agile_Scrum_ERP_Purchasing_Toko_Bells.pptx',
  title = 'Unduh Presentasi PowerPoint (.pptx)',
  subtitle = 'Agile Scrum & Sistem ERP Purchasing Toko Bells',
  sectionTitle = 'Isi Slide Presentasi (24 Slide):',
  items = DEFAULT_ITEMS,
  buttonLabel = 'Unduh File PowerPoint (.pptx)',
  buttonClassName = 'bg-[#6E3867] hover:bg-[#5B2E55]',
}: HiddenPptDownloadProps) {
  const [status, setStatus] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const triggerDownload = useCallback(async () => {
    setStatus('downloading');
    setErrorMsg('');
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const rawBuf = await res.arrayBuffer();
      const blob = new Blob([rawBuf], { type: PPT_MIME });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      setStatus('done');
    } catch {
      setStatus('error');
      setErrorMsg('Gagal mengunduh file. Silakan klik tombol di bawah untuk mencoba lagi.');
    }
  }, [url, filename]);

  useEffect(() => {
    triggerDownload();
  }, [triggerDownload]);

  return (
    <div className="erp-canvas min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-[0_18px_50px_rgba(31,26,41,0.16)] border border-[#E6E2EE] overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#1B315E] to-[#146C3B] text-white flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Presentation className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold leading-snug">
              {title}
            </h1>
            <p className="text-xs text-white/85 mt-0.5">{subtitle}</p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-[#F7F5FA] border border-[#E6E0F0] p-4 space-y-2 text-xs text-[#3D354C]">
            <p className="font-semibold text-[#1B315E]">{sectionTitle}</p>
            <ul className="space-y-1.5">
              {items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#146C3B] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {status === 'done' && (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46]">
              Unduhan otomatis telah dikirim ke browser Anda. Jika belum tersimpan, klik tombol di bawah.
            </div>
          )}

          {status === 'error' && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={triggerDownload}
            disabled={status === 'downloading'}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl text-white font-semibold text-sm py-3 px-4 shadow-sm transition-colors disabled:opacity-60 ${buttonClassName}`}
          >
            {status === 'downloading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengunduh...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{buttonLabel}</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-[#6B627A] text-center">
            Halaman unduh ini terpisah dan tidak ditampilkan di menu website ERP Toko Bells.
          </p>
        </div>
      </div>
    </div>
  );
}
