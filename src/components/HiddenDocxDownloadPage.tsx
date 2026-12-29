import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Loader2 } from 'lucide-react';

const DOCX_URL = '/Laporan_Akhir_Agile_Scrum_Toko_Bells.docx';
const DOCX_FILENAME = 'Laporan_Akhir_Agile_Scrum_Toko_Bells.docx';

export function HiddenDocxDownloadPage() {
  const [status, setStatus] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const triggerDownload = useCallback(async () => {
    setStatus('downloading');
    setErrorMsg('');
    try {
      const res = await fetch(DOCX_URL, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const rawBuf = await res.arrayBuffer();
      const blob = new Blob([rawBuf], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = DOCX_FILENAME;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus('done');
    } catch {
      setStatus('error');
      setErrorMsg('Gagal mengunduh file. Silakan klik tombol di bawah untuk mencoba lagi.');
    }
  }, []);

  useEffect(() => {
    triggerDownload();
  }, [triggerDownload]);

  return (
    <div className="erp-canvas min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-[0_18px_50px_rgba(31,26,41,0.16)] border border-[#E6E2EE] overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#1F3864] to-[#6E3867] text-white flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold leading-snug">
              Unduh Laporan Akhir (Word .docx)
            </h1>
            <p className="text-xs text-white/85 mt-0.5">
              Agile Scrum & Dokumentasi Sistem ERP Purchasing Toko Bells
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-[#F7F5FA] border border-[#E6E0F0] p-4 space-y-2 text-xs text-[#3D354C]">
            <p className="font-semibold text-[#1F3864]">Spesifikasi Dokumen:</p>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] shrink-0 mt-0.5" />
                <span>Kertas A4 · Margin Kiri 4 cm, Atas/Bawah/Kanan 3 cm</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] shrink-0 mt-0.5" />
                <span>Times New Roman (Judul 14 pt tebal, Isi 12 pt, Tabel 10 pt)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] shrink-0 mt-0.5" />
                <span>Spasi 1,5 & perataan Justify + Daftar Isi, Daftar Gambar & Tabel</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] shrink-0 mt-0.5" />
                <span>Materi 8 poin Agile Scrum + keterkaitan + 3 diagram + Manual Book</span>
              </li>
            </ul>
          </div>

          {status === 'done' && (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46]">
              Unduhan otomatis telah dikirim ke browser Anda. Jika belum tersimpan, klik tombol biru di bawah.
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
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F3864] hover:bg-[#172B4D] text-white font-semibold text-sm py-3 px-4 shadow-sm transition-colors disabled:opacity-60"
          >
            {status === 'downloading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengunduh...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Unduh File Word (.docx)</span>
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
