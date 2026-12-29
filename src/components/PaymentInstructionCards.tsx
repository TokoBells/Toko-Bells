import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Building2,
  Check,
  Clock,
  Copy,
  Download,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { formatRupiah } from '../data/purchasingTypes';
import {
  BankAccountOption,
  TOKO_BELLS_BANK_ACCOUNTS,
  TOKO_BELLS_QRIS_INFO,
  buildDynamicQrisPayload,
} from '../lib/storefrontTypes';

interface TokoBellsQrisCardProps {
  amount: number;
  orderRef?: string;
  compact?: boolean;
  showDeadline?: boolean;
}

export function TokoBellsQrisCard({
  amount,
  orderRef = 'TOKO-BELLS',
  compact = false,
  showDeadline = false,
}: TokoBellsQrisCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedAmount, setCopiedAmount] = useState(false);

  const safeAmount = Math.max(1, Math.round(amount));

  useEffect(() => {
    let active = true;
    const payload = buildDynamicQrisPayload(safeAmount, orderRef);
    QRCode.toDataURL(payload, {
      width: 260,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#23131C',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [safeAmount, orderRef]);

  const handleCopyAmount = () => {
    navigator.clipboard?.writeText(String(safeAmount)).catch(() => {});
    setCopiedAmount(true);
    window.setTimeout(() => setCopiedAmount(false), 1800);
  };

  return (
    <div className="rounded-2xl border border-[#F0C9DA] bg-white overflow-hidden shadow-[0_6px_18px_rgba(201,59,114,0.08)]">
      {/* Header ala QRIS merchant */}
      <div className="px-4 py-2.5 bg-[#C93B72] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="w-4 h-4" />
          <div className="leading-tight">
            <p className="text-xs font-extrabold tracking-wide">QRIS TOKO BELLS</p>
            <p className="text-[10px] text-white/85">
              {TOKO_BELLS_QRIS_INFO.merchantName} · {TOKO_BELLS_QRIS_INFO.city}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded-md">
          Otomatis
        </span>
      </div>

      <div className={`p-4 ${compact ? 'space-y-2.5' : 'space-y-3'} text-center`}>
        {showDeadline && (
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#9A6300] bg-[#FEF7E0] border border-[#F5DDA0] rounded-xl px-3 py-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Selesaikan pembayaran dalam 24 jam</span>
          </div>
        )}

        <div className="inline-flex flex-col items-center p-2.5 rounded-2xl border border-[#F4D5E2] bg-white">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QRIS Toko Bells untuk nominal ${formatRupiah(safeAmount)}`}
              className={compact ? 'w-38 h-38' : 'w-44 h-44'}
            />
          ) : (
            <div
              className={`${compact ? 'w-38 h-38' : 'w-44 h-44'} flex items-center justify-center bg-[#FFF7FA] rounded-xl text-xs text-[#9B7287]`}
            >
              Menyiapkan QRIS...
            </div>
          )}
          <span className="mt-1 text-[10px] font-mono text-[#8B6076]">
            NMID: {TOKO_BELLS_QRIS_INFO.nmid}
          </span>
        </div>

        {/* Nominal otomatis terintegrasi */}
        <div className="rounded-xl bg-[#FFF0F6] border border-[#F4CFE0] px-3 py-2 flex items-center justify-between gap-2 text-left">
          <div>
            <p className="text-[10px] font-medium text-[#785266]">
              Total Bayar Otomatis di QRIS
            </p>
            <p className="font-mono text-sm font-bold text-[#C93B72] tabular-nums">
              {formatRupiah(safeAmount)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAmount}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#F0C9DA] hover:bg-[#FCE8F0] text-[#9A2756] text-[11px] font-semibold transition-colors whitespace-nowrap"
          >
            {copiedAmount ? <Check className="w-3 h-3 text-[#15803D]" /> : <Copy className="w-3 h-3" />}
            <span>{copiedAmount ? 'Tersalin' : 'Salin'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Sama persis dengan total belanja</span>
          </span>
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`QRIS-TokoBells-${orderRef}-${safeAmount}.png`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FCE8F0] hover:bg-[#F8D2E1] text-[#9A2756] font-semibold whitespace-nowrap transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>Unduh QR</span>
            </a>
          )}
        </div>

        <ol className="text-[11px] text-[#6B3B52] text-left space-y-1 pt-2 border-t border-[#FCE6EF] list-decimal list-inside">
          <li>Buka m-banking atau e-wallet (BCA, Mandiri, BRI, GoPay, OVO, DANA, ShopeePay).</li>
          <li>Scan QRIS di atas atau unggah gambar hasil tombol <strong>Unduh QR</strong>.</li>
          <li>Pastikan nama merchant <strong>TOKO BELLS</strong> &amp; nominal sesuai <strong>{formatRupiah(safeAmount)}</strong>.</li>
        </ol>
      </div>
    </div>
  );
}

interface TokoBellsBankTransferCardProps {
  selectedBankId: string;
  onSelectBank?: (bankId: string) => void;
  amount: number;
  locked?: boolean;
  showDeadline?: boolean;
}

export function TokoBellsBankTransferCard({
  selectedBankId,
  onSelectBank,
  amount,
  locked = false,
  showDeadline = false,
}: TokoBellsBankTransferCardProps) {
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  const safeAmount = Math.max(0, Math.round(amount));
  const selectedBank: BankAccountOption =
    TOKO_BELLS_BANK_ACCOUNTS.find((b) => b.id === selectedBankId) ||
    TOKO_BELLS_BANK_ACCOUNTS[0];

  const handleCopy = (val: string, type: 'acc' | 'amt') => {
    navigator.clipboard?.writeText(val).catch(() => {});
    if (type === 'acc') {
      setCopiedAcc(true);
      window.setTimeout(() => setCopiedAcc(false), 1800);
    } else {
      setCopiedAmount(true);
      window.setTimeout(() => setCopiedAmount(false), 1800);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F0C9DA] bg-white overflow-hidden shadow-[0_6px_18px_rgba(201,59,114,0.06)]">
      <div className="px-4 py-2.5 bg-[#FFF7FA] border-b border-[#FCE6EF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#C93B72]" />
          <span className="text-xs font-bold text-[#3A1F2D]">
            {locked ? 'Transfer ke Rekening Toko Bells' : 'Pilih Bank Tujuan Toko Bells'}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-[#9A2756]">
          {TOKO_BELLS_BANK_ACCOUNTS.length} Bank
        </span>
      </div>

      <div className="p-3.5 space-y-3">
        {showDeadline && (
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9A6300] bg-[#FEF7E0] border border-[#F5DDA0] rounded-xl px-3 py-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Batas waktu transfer 1 × 24 jam setelah pesanan dibuat</span>
          </div>
        )}

        {!locked && onSelectBank && (
          <div className="grid grid-cols-5 gap-1.5">
            {TOKO_BELLS_BANK_ACCOUNTS.map((bank) => {
              const active = bank.id === selectedBank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => onSelectBank(bank.id)}
                  className={`py-2 px-1 rounded-xl border text-[11px] font-bold transition-all ${
                    active
                      ? 'bg-[#FFF0F6] text-[#3A1F2D] border-[#C93B72] shadow-sm'
                      : 'bg-white text-[#785266] border-[#F0C9DA] hover:bg-[#FFF7FA]'
                  }`}
                >
                  <span
                    className="block w-5 h-1 rounded-full mx-auto mb-1"
                    style={{ backgroundColor: bank.accentColor }}
                  />
                  {bank.shortName}
                </button>
              );
            })}
          </div>
        )}

        {/* Kartu Detail Rekening */}
        <div className="rounded-xl border border-[#F4CFE0] bg-[#FFF7FA] p-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#FCE6EF]">
            <div>
              <p className="font-bold text-[#3A1F2D]">{selectedBank.bankName}</p>
              <p className="text-[10px] text-[#8B6076]">{selectedBank.branch}</p>
            </div>
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white shrink-0"
              style={{ backgroundColor: selectedBank.accentColor }}
            >
              {selectedBank.shortName}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] text-[#785266]">Nomor Rekening Tujuan</p>
              <p className="font-mono text-sm font-bold text-[#3A1F2D] tracking-wide tabular-nums">
                {selectedBank.accountNumber}
              </p>
              <p className="text-[11px] text-[#6B3B52]">
                a.n. <strong>{selectedBank.accountHolder}</strong> (Toko Bells)
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(selectedBank.accountNumber, 'acc')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#F0C9DA] hover:bg-[#FCE8F0] text-[#9A2756] text-[11px] font-semibold shrink-0 transition-colors"
            >
              {copiedAcc ? (
                <Check className="w-3 h-3 text-[#15803D]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedAcc ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#FCE6EF] flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] text-[#785266]">
                Jumlah Transfer (Wajib Sama Persis)
              </p>
              <p className="font-mono text-sm font-bold text-[#C93B72] tabular-nums">
                {formatRupiah(safeAmount)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(String(safeAmount), 'amt')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#C93B72] hover:bg-[#B02E61] text-white text-[11px] font-semibold shrink-0 transition-colors"
            >
              {copiedAmount ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedAmount ? 'Tersalin' : 'Salin Nominal'}</span>
            </button>
          </div>
        </div>

        <p className="text-[11px] text-[#785266] leading-relaxed">
          Pastikan transfer tepat sebesar{' '}
          <strong className="text-[#3A1F2D] font-mono tabular-nums">
            {formatRupiah(safeAmount)}
          </strong>{' '}
          ke rekening <strong>{selectedBank.shortName}</strong> di atas agar pesanan cepat diverifikasi.
        </p>
      </div>
    </div>
  );
}
