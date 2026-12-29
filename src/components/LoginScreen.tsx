import { useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useErpStore } from '../data/erpStore';
import { formatAuditTimestamp } from '../data/purchasingTypes';

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

export const OWNER_ACCOUNT: AuthUser = {
  name: 'Aulia Miftah Az-Zahra',
  email: 'auliamiftahazzahra966@gmail.com',
  role: 'Administrator',
};

const LEGACY_DEFAULT_PASSWORDS: Record<string, string> = {
  'auliamiftahazzahra966@gmail.com': 'admin123',
  'siti.bells@gmail.com': 'siti123',
  'rani.bells@gmail.com': 'rani123',
  'budi.bells@gmail.com': 'budi123',
  'lestari.bells@gmail.com': 'lestari123',
};

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
  onGoogleLogin?: () => Promise<void>;
  onBackToStore?: () => void;
  googleLoading?: boolean;
  authError?: string;
}

export function LoginScreen({
  onLogin,
  onGoogleLogin,
  onBackToStore,
  googleLoading = false,
  authError = '',
}: LoginScreenProps) {
  const { state, setState, addAuditLog } = useErpStore();
  const um = state.userMgmt;
  const users = um.users;
  const settings = um.settings;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showAccounts, setShowAccounts] = useState(true);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const handleSelectAccount = (accountEmail: string) => {
    setEmail(accountEmail);
    setError('');
    window.setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 30);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password.trim()) {
      setError('Mohon masukkan email dan kata sandi Anda.');
      return;
    }

    const matched = users.find(
      (u) => u.email.toLowerCase() === cleanEmail.toLowerCase()
    );

    if (!matched) {
      if (settings.logFailedLogins !== false) {
        addAuditLog(
          cleanEmail,
          'User Management',
          'KEAMANAN',
          `Percobaan login gagal — email tidak terdaftar (${cleanEmail})`
        );
      }
      setError(
        'Email tidak terdaftar di User Management. Pilih salah satu akun terdaftar di bawah atau minta Administrator menambahkan akun.'
      );
      return;
    }

    if (matched.status === 'Nonaktif') {
      setError(
        `Akun ${matched.name} (${matched.role}) sedang Nonaktif. Hubungi Administrator untuk mengaktifkan kembali.`
      );
      return;
    }

    if (matched.status === 'Terkunci') {
      setError(
        `Akun ${matched.name} sedang Terkunci karena melewati batas percobaan login. Buka kunci melalui menu User Management.`
      );
      return;
    }

    const expectedPassword =
      matched.password ||
      LEGACY_DEFAULT_PASSWORDS[matched.email.toLowerCase()] ||
      'bells123';

    if (password !== expectedPassword) {
      const nextAttempts = (matched.failedAttempts || 0) + 1;
      const shouldLock =
        settings.enforceLockout && nextAttempts >= (settings.maxLoginAttempts || 5);

      setState((prev) => ({
        ...prev,
        userMgmt: {
          ...prev.userMgmt,
          users: prev.userMgmt.users.map((u) =>
            u.id === matched.id
              ? {
                  ...u,
                  failedAttempts: nextAttempts,
                  status: shouldLock ? 'Terkunci' : u.status,
                }
              : u
          ),
        },
      }));

      if (settings.logFailedLogins !== false) {
        addAuditLog(
          matched.email,
          'User Management',
          'KEAMANAN',
          shouldLock
            ? `Akun dikunci otomatis setelah ${nextAttempts}x salah sandi`
            : `Percobaan login gagal (${nextAttempts}/${settings.maxLoginAttempts || 5})`
        );
      }

      setError(
        shouldLock
          ? `Kata sandi salah ${nextAttempts}x. Akun ${matched.name} otomatis dikunci sesuai kebijakan keamanan.`
          : `Kata sandi salah (${nextAttempts}/${settings.maxLoginAttempts || 5}). Masukkan kata sandi unik milik akun ${matched.name}.`
      );
      return;
    }

    const nowLabel = formatAuditTimestamp(new Date());
    setState((prev) => ({
      ...prev,
      userMgmt: {
        ...prev.userMgmt,
        users: prev.userMgmt.users.map((u) =>
          u.id === matched.id
            ? {
                ...u,
                failedAttempts: 0,
                sessionActive: true,
                lastLogin: nowLabel,
              }
            : u
        ),
      },
    }));
    addAuditLog(
      matched.email,
      'User Management',
      'LOGIN',
      `Berhasil masuk sebagai ${matched.role}`
    );

    setError('');
    onLogin({
      name: matched.name,
      email: matched.email,
      role: matched.role,
    });
  };

  const displayError = error || authError;
  const activeCount = users.filter((u) => u.status === 'Aktif').length;
  const subtitle =
    settings.loginSubtitle?.trim() || 'SISTEM ERP FULL INTEGRATED';

  return (
    <div className="erp-canvas relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
      {/* Matching subtle diagonal lavender bands */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="erp-band-1 absolute -left-[22vw] top-[6vh] h-[240px] w-[145vw]" />
        <div className="erp-band-2 absolute -left-[12vw] top-[42vh] h-[190px] w-[145vw]" />
        <div className="erp-band-3 absolute -left-[16vw] top-[72vh] h-[220px] w-[145vw]" />
      </div>

      <div className="relative z-10 w-full max-w-[440px] rounded-2xl bg-white border border-[#E6E2EE] shadow-[0_18px_48px_rgba(58,45,84,0.12)] overflow-hidden">
        {/* Clean Brand Header */}
        <div className="px-7 pt-7 pb-5 text-center border-b border-[#F1EDF6]">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#6E3867] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(110,56,103,0.28)]">
            <span className="font-display text-2xl font-bold tracking-tight">B</span>
          </div>
          <h1 className="mt-3.5 font-display text-xl font-bold text-[#2C2638] tracking-tight">
            Toko Bells
          </h1>
          <p className="mt-1 text-[11px] font-medium text-[#6B627A] tracking-[0.04em] uppercase">
            {subtitle}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-7 py-5 space-y-3.5">
          {displayError && (
            <div
              role="alert"
              className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 rounded-lg leading-relaxed"
            >
              {displayError}
            </div>
          )}

          {onGoogleLogin && (
            <>
              <button
                type="button"
                disabled={googleLoading}
                onClick={() => void onGoogleLogin()}
                className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-white hover:bg-[#FAF8FC] text-[#2C2638] text-sm font-semibold border border-[#D4CCE0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40 disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#6E3867]" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>Masuk dengan Google (Akses Cloud)</span>
              </button>

              <div className="relative py-0.5">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-[#ECE7F2]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-2.5 text-[11px] font-medium text-[#857B96]">
                    atau masuk dengan akun User Management
                  </span>
                </div>
              </div>
            </>
          )}

          <label className="block">
            <span className="block text-xs font-medium text-[#4A4259] mb-1.5">
              Email Pengguna
            </span>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#857B96] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="Pilih akun di bawah atau ketik email"
                autoComplete="username"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#DCD6E6] bg-[#FCFBFD] text-[#2C2638] focus:outline-none focus:bg-white focus:border-[#6E3867] focus:ring-2 focus:ring-[#6E3867]/15 transition-colors"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[#4A4259] mb-1.5">
              Kata Sandi
            </span>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#857B96] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={passwordInputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg border border-[#DCD6E6] bg-[#FCFBFD] text-[#2C2638] focus:outline-none focus:bg-white focus:border-[#6E3867] focus:ring-2 focus:ring-[#6E3867]/15 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="p-1.5 text-[#7A708B] hover:text-[#2C2638] absolute right-2 top-1/2 -translate-y-1/2 rounded-md"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="w-full mt-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#6E3867] hover:bg-[#5B2D55] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/50 focus-visible:ring-offset-2"
          >
            <span>Masuk ke Sistem</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Registered Users from User Management */}
          <div className="pt-3 border-t border-[#F1EDF6]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <button
                type="button"
                onClick={() => setShowAccounts((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#433A54] hover:text-[#6E3867]"
              >
                <Users className="w-3.5 h-3.5 text-[#6E3867]" />
                <span>
                  Akun Terdaftar ({activeCount}/{users.length} aktif)
                </span>
              </button>
              <span className="text-[11px] text-[#7D748F]">
                Sandi unik per akun
              </span>
            </div>

            {showAccounts && (
              <div className="max-h-44 overflow-y-auto rounded-lg border border-[#ECE7F2] divide-y divide-[#F1EDF6] bg-[#FCFBFD]">
                {users.map((u) => {
                  const isSelected = email.trim().toLowerCase() === u.email.toLowerCase();
                  const isActive = u.status === 'Aktif';
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectAccount(u.email)}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#F3EAF2]'
                          : isActive
                            ? 'hover:bg-[#F5F1F8]'
                            : 'opacity-70 hover:bg-[#F7F4F9]'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#6E3867] text-white'
                              : isActive
                                ? 'bg-[#EDE7F2] text-[#433A54]'
                                : 'bg-[#F1F1F4] text-[#7A7A88]'
                          }`}
                        >
                          {(u.name.trim().charAt(0) || 'U').toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#2C2638] truncate">
                              {u.name}
                            </span>
                            {u.role === 'Administrator' && (
                              <ShieldCheck className="w-3 h-3 text-[#6E3867] shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] text-[#6B627A] truncate">
                            {u.role} · {u.email}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold shrink-0 ${
                          isActive
                            ? 'text-[#198754]'
                            : u.status === 'Terkunci'
                              ? 'text-[#dc3545]'
                              : 'text-[#6c757d]'
                        }`}
                      >
                        {u.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {onBackToStore && (
              <div className="text-center mt-3">
                <button
                  type="button"
                  onClick={onBackToStore}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6E3867] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Toko Online</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
