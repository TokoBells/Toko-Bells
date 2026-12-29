import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  XCircle,
  X,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  ScanFace,
} from 'lucide-react';
import { AuthUser } from './LoginScreen';
import { ErpModule } from '../data/modules';
import {
  FACE_MATCH_THRESHOLD,
  FaceProfile,
  computeFaceSimilarity,
  deleteFaceProfile,
  extractDescriptorFromCanvas,
  getFaceProfile,
  saveFaceProfile,
} from '../lib/faceVerification';
import { formatAuditTimestamp } from '../data/purchasingTypes';

interface FaceVerificationModalProps {
  open: boolean;
  user: AuthUser;
  targetModule: ErpModule | null;
  onClose: () => void;
  onVerified: (info: { enrolledNow: boolean; score: number }) => void;
  onAudit: (action: 'LOGIN' | 'KEAMANAN', summary: string) => void;
}

export function FaceVerificationModal({
  open,
  user,
  targetModule,
  onClose,
  onVerified,
  onAudit,
}: FaceVerificationModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [existingProfile, setExistingProfile] = useState<FaceProfile | null>(null);
  const [cameraState, setCameraState] = useState<'loading' | 'ready' | 'denied' | 'unsupported'>('loading');
  const [cameraMsg, setCameraMsg] = useState('');
  const [status, setStatus] = useState<'idle' | 'scanning' | 'matched' | 'mismatch'>('idle');
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startCamera = async () => {
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('unsupported');
      setCameraMsg('Kamera langsung tidak tersedia di bingkai/browser ini. Buka link web app langsung di tab Chrome/Edge/Safari baru agar kamera dapat aktif.');
      return;
    }
    setCameraState('loading');
    setCameraMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraState('ready');
    } catch (err) {
      const errName = (err as { name?: string })?.name || '';
      const errText = String((err as { message?: string })?.message || '').toLowerCase();
      setCameraState('denied');
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraMsg('Kamera tidak ditemukan pada perangkat ini. Pastikan webcam terpasang lalu klik "Coba Kamera Lagi".');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setCameraMsg('Kamera sedang dipakai aplikasi lain (mis. Zoom/Meet/WhatsApp). Tutup aplikasi tersebut lalu klik "Coba Kamera Lagi".');
      } else if (errText.includes('permissions policy') || errName === 'SecurityError') {
        setCameraMsg('Akses kamera diblokir oleh bingkai pratinjau/iframe. Buka link aplikasi ini langsung di tab browser baru (bukan di dalam iframe), lalu izinkan kamera.');
      } else {
        setCameraMsg('Izin kamera belum diaktifkan. Klik ikon gembok/kamera di bilah alamat browser → pilih Izinkan, lalu klik "Coba Kamera Lagi".');
      }
    }
  };

  useEffect(() => {
    if (!open || !targetModule) {
      stopCamera();
      return;
    }
    setExistingProfile(getFaceProfile(user.email));
    setStatus('idle');
    setScore(null);
    setFeedback('');
    void startCamera();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, targetModule?.id, user.email]);

  if (!open || !targetModule) return null;

  const processCanvas = (canvas: HTMLCanvasElement) => {
    setStatus('scanning');
    setFeedback('');
    window.setTimeout(() => {
      const { descriptor, brightness, photoDataUrl } = extractDescriptorFromCanvas(canvas);
      if (!descriptor.length || brightness < 18) {
        setStatus('mismatch');
        setScore(0);
        setFeedback('Gambar terlalu gelap atau kamera belum menampilkan wajah dengan jelas. Pastikan pencahayaan cukup lalu coba lagi.');
        return;
      }

      if (!existingProfile) {
        const nextProfile: FaceProfile = {
          email: user.email,
          name: user.name,
          enrolledAt: formatAuditTimestamp(new Date()),
          photoDataUrl,
          descriptor,
        };
        saveFaceProfile(nextProfile);
        setExistingProfile(nextProfile);
        setStatus('matched');
        setScore(100);
        setFeedback(`Wajah referensi ${user.name} berhasil didaftarkan & terverifikasi!`);
        onAudit('KEAMANAN', `Pendaftaran wajah referensi untuk ${user.email} (${user.role})`);
        window.setTimeout(() => {
          stopCamera();
          onVerified({ enrolledNow: true, score: 100 });
        }, 700);
        return;
      }

      const sim = computeFaceSimilarity(existingProfile.descriptor, descriptor);
      setScore(sim);
      if (sim >= FACE_MATCH_THRESHOLD) {
        setStatus('matched');
        setFeedback(`Identitas cocok (${sim}%). Membuka modul ${targetModule.label}...`);
        onAudit('LOGIN', `Verifikasi wajah BERHASIL (${sim}%) masuk modul ${targetModule.label}`);
        window.setTimeout(() => {
          stopCamera();
          onVerified({ enrolledNow: false, score: sim });
        }, 700);
      } else {
        setStatus('mismatch');
        setFeedback(
          `Wajah belum cocok (${sim}% · minimum ${FACE_MATCH_THRESHOLD}%). Posisikan wajah lurus di dalam bingkai oval dan pastikan ini benar akun ${user.name}.`
        );
        onAudit('KEAMANAN', `Verifikasi wajah GAGAL (${sim}%) saat akses modul ${targetModule.label}`);
      }
    }, 350);
  };

  const handleCaptureCamera = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || cameraState !== 'ready' || !video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Mirror horizontally agar sesuai pratinjau selfie
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    processCanvas(canvas);
  };

  const handleResetFace = () => {
    deleteFaceProfile(user.email);
    setExistingProfile(null);
    setStatus('idle');
    setScore(null);
    setFeedback('Foto wajah referensi direset. Silakan ambil foto wajah baru untuk mendaftar ulang.');
    onAudit('KEAMANAN', `Reset wajah referensi ${user.email} oleh Administrator`);
  };

  const isAdmin = user.role === 'Administrator' || user.role === 'Pemilik Toko';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241E30]/55 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="face-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-[0_24px_64px_rgba(36,30,48,0.3)] border border-[#E6E2EE] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#ECE8F2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#F3EAF2] text-[#6E3867] flex items-center justify-center shrink-0">
              <ScanFace className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 id="face-modal-title" className="text-sm font-bold text-[#2C2638] truncate">
                {existingProfile ? 'Verifikasi Wajah' : 'Daftar Wajah Pertama Kali'}
              </h2>
              <p className="text-[11px] text-[#6B627A] truncate">
                Akses modul <strong className="text-[#2C2638]">{targetModule.label}</strong> · {user.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup verifikasi wajah"
            className="p-1.5 rounded-lg text-[#6B627A] hover:text-[#2C2638] hover:bg-[#F3F0F7]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Live Camera Viewport */}
          <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#1D1827] flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover -scale-x-100 ${cameraState === 'ready' ? 'block' : 'hidden'}`}
            />

            {cameraState === 'ready' && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  className={`w-[52%] h-[78%] rounded-full border-[3px] transition-colors ${
                    status === 'matched'
                      ? 'border-[#20c997] shadow-[0_0_0_9999px_rgba(16,185,129,0.22)]'
                      : status === 'mismatch'
                        ? 'border-[#dc3545] shadow-[0_0_0_9999px_rgba(220,53,69,0.22)]'
                        : 'border-white/85 border-dashed shadow-[0_0_0_9999px_rgba(20,14,30,0.42)]'
                  }`}
                />
              </div>
            )}

            {cameraState === 'loading' && (
              <div className="text-center text-white/85 text-xs space-y-2 px-6">
                <Camera className="w-7 h-7 mx-auto animate-pulse text-white/70" />
                <p>Membuka kamera depan...</p>
              </div>
            )}

            {(cameraState === 'denied' || cameraState === 'unsupported') && (
              <div className="text-center text-white/90 text-xs space-y-2 px-6">
                <AlertTriangle className="w-7 h-7 mx-auto text-[#ffc107]" />
                <p className="leading-relaxed">{cameraMsg}</p>
              </div>
            )}

            {existingProfile && cameraState === 'ready' && (
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-black/55 backdrop-blur-sm rounded-lg px-2 py-1">
                <img
                  src={existingProfile.photoDataUrl}
                  alt="Foto referensi"
                  className="w-6 h-6 rounded-full object-cover border border-white/70"
                />
                <span className="text-[10px] text-white font-medium">Referensi</span>
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Feedback banner */}
          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs border ${
                status === 'matched'
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : status === 'mismatch'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : 'bg-[#F8F6FB] border-[#E6E2EE] text-[#433A54]'
              }`}
            >
              {status === 'matched' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#10B981]" />
              ) : status === 'mismatch' ? (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" />
              ) : (
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#6E3867]" />
              )}
              <div className="min-w-0 leading-relaxed">
                <span>{feedback}</span>
                {score !== null && status !== 'matched' && (
                  <span className="block text-[11px] font-semibold mt-0.5">
                    Skor kemiripan: {score}%
                  </span>
                )}
              </div>
            </div>
          )}

          {!existingProfile && !feedback && (
            <div className="rounded-lg bg-[#FAF7FC] border border-[#E9DFEF] px-3 py-2.5 text-[11px] text-[#5B4F6B] leading-relaxed">
              Akun <strong>{user.name}</strong> ({user.role}) belum memiliki foto wajah referensi. Ambil 1 selfie yang jelas — foto disimpan lokal di perangkat ini untuk memverifikasi akses modul berikutnya.
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            {cameraState === 'ready' ? (
              <button
                type="button"
                disabled={status === 'scanning' || status === 'matched'}
                onClick={handleCaptureCamera}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#6E3867] hover:bg-[#5B2D55] text-white text-xs font-semibold disabled:opacity-60 transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {status === 'scanning'
                    ? 'Memverifikasi...'
                    : existingProfile
                      ? 'Pindai & Verifikasi Wajah'
                      : 'Daftar & Masuk Modul'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCamera()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#F3EAF2] hover:bg-[#E7D8E5] text-[#6E3867] text-xs font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Coba Kamera Lagi</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[#7A708B]">
            <span>Pencocokan wajah berjalan lokal di browser.</span>
            {existingProfile && isAdmin && (
              <button
                type="button"
                onClick={handleResetFace}
                className="text-[#dc3545] hover:underline font-medium whitespace-nowrap"
              >
                Reset Wajah
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
