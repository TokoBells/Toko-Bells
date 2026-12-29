import { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, LogOut, Search, Store, X } from 'lucide-react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { ERP_MODULES, ErpModule } from './data/modules';
import { ErpModuleGrid } from './components/ErpModuleGrid';
import { ModulePreviewModal } from './components/ModulePreviewModal';
import { GasCodeModal, GasTabKey } from './components/GasCodeModal';
import { PurchasingWorkspace } from './components/purchasing/PurchasingWorkspace';
import { SalesWorkspace } from './components/sales/SalesWorkspace';
import { ErpStoreProvider } from './data/erpStore';
import { InventoryWorkspace } from './components/erp/InventoryWorkspace';
import { FixedAssetWorkspace } from './components/erp/FixedAssetWorkspace';
import { SalesErpWorkspace } from './components/erp/SalesErpWorkspace';
import { AccountingWorkspace } from './components/erp/AccountingWorkspace';
import { HrisWorkspace } from './components/erp/HrisWorkspace';
import { UserMgmtWorkspace } from './components/erp/UserMgmtWorkspace';
import { StorefrontView } from './components/StorefrontView';
import { AuthUser, LoginScreen, OWNER_ACCOUNT } from './components/LoginScreen';
import { HiddenDocxDownloadPage } from './components/HiddenDocxDownloadPage';
import { HiddenPptDownloadPage } from './components/HiddenPptDownloadPage';
import {
  auth,
  formatFriendlyAuthError,
  googleProvider,
  testConnection,
} from './lib/firebase';
import { ensureUserProfile, isOwnerEmail } from './lib/cloudStore';
import { UserProfile } from './lib/storefrontTypes';

const AUTH_STORAGE_KEY = 'erp_toko_bells_auth_v1';

type HiddenRoute = 'docx' | 'ppt' | 'ppt_erp' | null;
type PortalMode = 'store' | 'erp';

function checkHiddenDownloadRoute(): HiddenRoute {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash.replace(/\/$/, '').toLowerCase();
  const p = window.location.pathname.replace(/\/$/, '').toLowerCase();
  if (h === '#unduh-laporan' || p === '/unduh-laporan') return 'docx';
  if (h === '#unduh-ppt-erp' || p === '/unduh-ppt-erp') return 'ppt_erp';
  if (h === '#unduh-ppt' || p === '/unduh-ppt') return 'ppt';
  return null;
}

function isPublicStoreOnlyMode(): boolean {
  if (import.meta.env.VITE_PUBLIC_STORE_ONLY === 'true') return true;
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'toko') return true;
  const h = window.location.hash.replace(/\/$/, '').toLowerCase();
  if (h === '#toko') return true;
  return false;
}

const PUBLIC_STORE_ONLY = isPublicStoreOnlyMode();

function getInitialPortalMode(): PortalMode {
  if (PUBLIC_STORE_ONLY) return 'store';
  if (typeof window === 'undefined') return 'store';
  const h = window.location.hash.replace(/\/$/, '').toLowerCase();
  const p = window.location.pathname.replace(/\/$/, '').toLowerCase();
  if (h === '#erp' || p === '/erp') return 'erp';
  return 'store';
}

export default function App() {
  const [hiddenRoute, setHiddenRoute] = useState<HiddenRoute>(checkHiddenDownloadRoute);
  const [portalMode, setPortalMode] = useState<PortalMode>(getInitialPortalMode);

  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AuthUser;
    } catch {
      // Ignore storage error
    }
    return null;
  });

  const [activeView, setActiveView] = useState<
    | 'launcher'
    | 'inventory'
    | 'purchasing'
    | 'sales'
    | 'sales-cloud'
    | 'fixed-asset'
    | 'accounting'
    | 'hris-payroll'
    | 'user-management'
  >('launcher');
  const [selectedModule, setSelectedModule] = useState<ErpModule | null>(null);
  const [showGasModal, setShowGasModal] = useState(false);
  const [gasInitialTab, setGasInitialTab] = useState<GasTabKey>('code');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ERP_MODULES;
    return ERP_MODULES.filter(
      (mod) =>
        mod.label.toLowerCase().includes(q) ||
        mod.fullTitle.toLowerCase().includes(q) ||
        mod.code.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (user) {
        void ensureUserProfile(user)
          .then((prof) => setProfile(prof))
          .catch(() => setProfile(null));
      } else {
        setProfile(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const sync = () => {
      setHiddenRoute(checkHiddenDownloadRoute());
      const h = window.location.hash.replace(/\/$/, '').toLowerCase();
      const p = window.location.pathname.replace(/\/$/, '').toLowerCase();
      if (!PUBLIC_STORE_ONLY && (h === '#erp' || p === '/erp')) {
        setPortalMode('erp');
      }
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        portalMode !== 'erp' ||
        !authUser ||
        activeView !== 'launcher' ||
        selectedModule ||
        showGasModal
      ) {
        return;
      }

      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setProfileOpen(false);
        if (searchOpen) {
          setQuery('');
          setSearchOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [portalMode, authUser, activeView, selectedModule, showGasModal, searchOpen]);

  useEffect(() => {
    if (!profileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  const handleLogin = (user: AuthUser) => {
    setAuthUser(user);
    setAuthError('');
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore quota
    }
  };

  const handleSignInGoogle = async () => {
    setAuthError('');
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatFriendlyAuthError(err));
      throw err;
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleErpGoogleLogin = async () => {
    setAuthError('');
    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = cred.user.email || '';
      if (isOwnerEmail(email)) {
        handleLogin(OWNER_ACCOUNT);
      } else {
        handleLogin({
          name: cred.user.displayName || email.split('@')[0] || 'Pengguna',
          email,
          role: 'Pengguna Google',
        });
      }
    } catch (err) {
      setAuthError(formatFriendlyAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleCloudSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore sign-out errors
    }
    setProfile(null);
  };

  const handleLogout = () => {
    setAuthUser(null);
    setActiveView('launcher');
    setProfileOpen(false);
    setSelectedModule(null);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    void handleCloudSignOut();
  };

  const openGasTab = (tab: GasTabKey) => {
    setGasInitialTab(tab);
    setShowGasModal(true);
  };

  const handleOpenErpPortal = () => {
    setPortalMode('erp');
    if (fbUser && isOwnerEmail(fbUser.email) && !authUser) {
      handleLogin(OWNER_ACCOUNT);
    }
    if (typeof window !== 'undefined' && window.location.hash !== '#erp') {
      window.history.replaceState(null, '', '#erp');
    }
  };

  const handleOpenStorefront = () => {
    setPortalMode('store');
    setProfileOpen(false);
    if (typeof window !== 'undefined' && window.location.hash === '#erp') {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
  };

  const handleModuleClick = (mod: ErpModule) => {
    setActiveView(mod.id);
  };

  if (hiddenRoute === 'docx') {
    return <HiddenDocxDownloadPage />;
  }

  if (hiddenRoute === 'ppt') {
    return <HiddenPptDownloadPage />;
  }

  if (hiddenRoute === 'ppt_erp') {
    return (
      <HiddenPptDownloadPage
        url="/PPT_ERP_Purchasing_Manual_Book_Toko_Bells.pptx"
        filename="PPT_ERP_Purchasing_Manual_Book_Toko_Bells.pptx"
        title="Unduh PPT ERP & Manual Book (.pptx)"
        subtitle="Sistem ERP Full Integrated Modul Purchasing — Toko Bells"
        sectionTitle="Isi Slide Presentasi (28 Slide · Lengkap Bergambar):"
        items={[
          'Cover resmi Logo UNIS (Mata Kuliah ERP, Dosen Bapak Achmad Fauzi S.Kom., M.Kom.)',
          'BAB I & II lengkap: Latar belakang, 7 kategori produk, arsitektur 8 tab & Diagram Alur (Gambar 1)',
          'BAB III Manual Book lengkap (3.1–3.12) dengan Gambar 2–20 termasuk semua formulir tambah data & Audit Trail',
          '6 Laporan Resmi berstempel biru DISAHKAN, 6 langkah Deploy GAS, Rekap Data & Black-Box Testing (12/12 Sesuai)',
        ]}
        buttonLabel="Unduh PPT ERP & Manual Book (.pptx)"
        buttonClassName="bg-[#146C3B] hover:bg-[#0F5730]"
      />
    );
  }

  if (portalMode === 'store' || PUBLIC_STORE_ONLY) {
    return (
      <ErpStoreProvider>
        <StorefrontView
          fbUser={fbUser}
          profile={profile}
          authReady={authReady}
          customerOnly={PUBLIC_STORE_ONLY}
          erpAuthUser={PUBLIC_STORE_ONLY ? null : authUser}
          onSignInGoogle={async () => {
            try {
              await handleSignInGoogle();
            } catch {
              // Handled via authError state inside StorefrontView auth trigger
            }
          }}
          onSignOut={handleCloudSignOut}
          onProfileUpdated={setProfile}
          onOpenErpPortal={handleOpenErpPortal}
        />
      </ErpStoreProvider>
    );
  }

  if (!authUser) {
    return (
      <ErpStoreProvider>
        <LoginScreen
          onLogin={handleLogin}
          onGoogleLogin={handleErpGoogleLogin}
          onBackToStore={handleOpenStorefront}
          googleLoading={googleLoading}
          authError={authError}
        />
      </ErpStoreProvider>
    );
  }

  const avatarInitial = (authUser.name.trim().charAt(0) || 'A').toUpperCase();

  if (activeView === 'inventory') {
    return (
      <ErpStoreProvider>
        <InventoryWorkspace
          user={authUser}
          fbUser={fbUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'fixed-asset') {
    return (
      <ErpStoreProvider>
        <FixedAssetWorkspace
          user={authUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'accounting') {
    return (
      <ErpStoreProvider>
        <AccountingWorkspace
          user={authUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'hris-payroll') {
    return (
      <ErpStoreProvider>
        <HrisWorkspace
          user={authUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'user-management') {
    return (
      <ErpStoreProvider>
        <UserMgmtWorkspace
          user={authUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'purchasing') {
    return (
      <>
        <PurchasingWorkspace
          user={authUser}
          fbUser={fbUser}
          onLogout={handleLogout}
          onBack={() => setActiveView('launcher')}
          onOpenGasPurchasing={() => openGasTab('purchasing')}
        />
        <GasCodeModal
          open={showGasModal}
          onClose={() => setShowGasModal(false)}
          initialTab={gasInitialTab}
        />
      </>
    );
  }

  if (activeView === 'sales') {
    return (
      <ErpStoreProvider>
        <SalesErpWorkspace
          user={authUser}
          fbUser={fbUser}
          onBack={() => setActiveView('launcher')}
          onOpenStorefront={handleOpenStorefront}
          onOpenGas={() => openGasTab('code')}
          onLogout={handleLogout}
          onOpenCloudSalesConsole={() => setActiveView('sales-cloud')}
        />
        <GasCodeModal open={showGasModal} onClose={() => setShowGasModal(false)} initialTab={gasInitialTab} />
      </ErpStoreProvider>
    );
  }

  if (activeView === 'sales-cloud') {
    return (
      <SalesWorkspace
        user={authUser}
        fbUser={fbUser}
        onSignInGoogle={handleErpGoogleLogin}
        onLogout={handleLogout}
        onBack={() => setActiveView('sales')}
        onOpenStorefront={handleOpenStorefront}
      />
    );
  }

  return (
    <div className="erp-canvas relative min-h-screen flex flex-col overflow-x-hidden">
      {/* Subtle diagonal ambient light ribbons matching the attached launcher aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="erp-band-1 absolute -left-[22vw] top-[6vh] h-[240px] w-[145vw]" />
        <div className="erp-band-2 absolute -left-[12vw] top-[42vh] h-[190px] w-[145vw]" />
        <div className="erp-band-3 absolute -left-[16vw] top-[72vh] h-[220px] w-[145vw]" />
      </div>

      {/* Minimal top bar floating seamlessly over the canvas */}
      <header className="relative z-20 flex items-center justify-between gap-6 px-6 sm:px-8 py-4">
        <span className="font-display text-sm font-semibold tracking-tight text-[#433A54] whitespace-nowrap shrink-0">
          Toko Bells
        </span>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {searchOpen ? (
            <div className="flex items-center gap-1.5 rounded-lg bg-white/85 px-2.5 py-1.5 border border-[#DDD7E8] shadow-[0_2px_8px_rgba(58,45,84,0.06)]">
              <Search className="w-3.5 h-3.5 text-[#6D637E] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari modul..."
                aria-label="Cari modul ERP"
                className="w-28 sm:w-40 bg-transparent text-xs text-[#2C2638] placeholder:text-[#867C98] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                }}
                aria-label="Tutup pencarian"
                className="text-[#786E89] hover:text-[#2C2638] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari modul"
              title="Cari modul (/)"
              className="p-2 rounded-lg text-[#4D445E] hover:text-[#2C2638] hover:bg-white/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => openGasTab('code')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#433A54] hover:text-[#2C2638] hover:bg-white/70 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Kode GAS</span>
          </button>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="inline-flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-lg hover:bg-white/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E3867]/40"
            >
              <span className="hidden sm:inline text-xs font-medium text-[#3D354C]">
                {authUser.name}
              </span>
              <span className="w-7 h-7 rounded-[8px] bg-[#6E3867] text-white font-display text-xs font-bold flex items-center justify-center shadow-[0_2px_6px_rgba(110,56,103,0.28)]">
                {avatarInitial}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white p-3.5 shadow-[0_14px_36px_rgba(44,38,56,0.16)] border border-[#E6E2EE] z-30">
                <p className="text-sm font-semibold text-[#2C2638] leading-snug">
                  {authUser.name}
                </p>
                <p className="text-[11px] font-medium text-[#6E3867] mt-0.5">
                  {authUser.role}
                </p>
                <p className="text-[11px] text-[#6B627A] truncate mt-0.5">
                  {authUser.email}
                </p>
                <div className="mt-3 pt-2.5 border-t border-[#EFEBF5] space-y-1">
                  <button
                    type="button"
                    onClick={handleOpenStorefront}
                    className="w-full inline-flex items-center gap-2 text-left px-2.5 py-2 text-xs font-medium text-[#6E3867] hover:bg-[#F7F1F6] rounded-lg transition-colors"
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Lihat Toko Online</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setActiveView('sales');
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#3D354C] hover:bg-[#F4F1F8] rounded-lg transition-colors"
                  >
                    Buka Modul Sales (E-Commerce)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setActiveView('purchasing');
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#3D354C] hover:bg-[#F4F1F8] rounded-lg transition-colors"
                  >
                    Buka Modul Purchasing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      openGasTab('purchasing');
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium text-[#3D354C] hover:bg-[#F4F1F8] rounded-lg transition-colors"
                  >
                    Salin Kode Purchasing.gs
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full inline-flex items-center gap-2 text-left px-2.5 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main centered app launcher viewport */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pt-4 pb-20">
        <div className="text-center mb-11 sm:mb-14 max-w-2xl">
          <h1
            className="font-display font-bold text-[#2C2638] tracking-[0.03em] leading-tight"
            style={{
              fontSize: 'clamp(1.375rem, 2.5vw, 2rem)',
              textWrap: 'balance',
            }}
          >
            SISTEM ERP FULL INTEGRATED
          </h1>
          <p className="mt-2.5 text-sm text-[#5F5670]">
            Toko Bells · Pilih modul untuk membuka workspace terintegrasi
          </p>
        </div>

        {filteredModules.length > 0 ? (
          <ErpStoreProvider>
            <ErpModuleGrid
              modules={filteredModules}
              user={authUser}
              onEnterModule={handleModuleClick}
            />
          </ErpStoreProvider>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm text-[#574E66]">
              Modul <span className="font-semibold text-[#2C2638]">&ldquo;{query}&rdquo;</span> tidak ditemukan.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              className="mt-3 text-xs font-medium text-[#6E3867] hover:underline"
            >
              Tampilkan semua 7 modul
            </button>
          </div>
        )}
      </main>

      <ModulePreviewModal
        module={selectedModule}
        onClose={() => setSelectedModule(null)}
        onOpenGasCode={() => openGasTab('code')}
      />

      <GasCodeModal
        open={showGasModal}
        onClose={() => setShowGasModal(false)}
        initialTab={gasInitialTab}
      />
    </div>
  );
}
