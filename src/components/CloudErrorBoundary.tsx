import { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class CloudErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'Terjadi kendala saat menghubungkan ke Database Cloud.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error?.toLowerCase().includes('quota exceeded')) {
        message =
          'Kuota harian Database Cloud sementara tercapai dan akan kembali normal besok.';
      } else if (parsed.error?.toLowerCase().includes('permission')) {
        message =
          'Akses data tidak diizinkan untuk akun ini. Pastikan Anda sudah masuk dengan akun yang tepat.';
      }
    } catch {
      if (error.message.toLowerCase().includes('quota exceeded')) {
        message =
          'Kuota harian Database Cloud sementara tercapai dan akan kembali normal besok.';
      }
    }
    return { hasError: true, message };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CloudErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F6F4] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E4E2DC] rounded-xl p-7 text-center space-y-4">
            <h1 className="font-display text-lg font-bold text-[#221D2B]">
              Koneksi Database Perlu Dimuat Ulang
            </h1>
            <p className="text-sm text-[#5E5869] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6E3867] hover:bg-[#5B2D55] text-white text-sm font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
