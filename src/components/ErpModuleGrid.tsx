import { useState } from 'react';
import { Lock, ShieldAlert, X } from 'lucide-react';
import { ErpModule } from '../data/modules';
import { ModuleIcon } from './ModuleIcon';
import { AuthUser, OWNER_ACCOUNT } from './LoginScreen';
import { useErpStore } from '../data/erpStore';
import {
  ROLE_JOBDESK_SUMMARY,
  canAccessModule,
  getAllowedModulesForRole,
  isAdministratorRole,
} from '../lib/accessControl';

interface ErpModuleGridProps {
  modules: ErpModule[];
  user: AuthUser;
  onEnterModule: (mod: ErpModule) => void;
}

export function ErpModuleGrid({
  modules,
  user,
  onEnterModule,
}: ErpModuleGridProps) {
  const { state, addAuditLog } = useErpStore();
  const settings = state.userMgmt.settings;
  const isAdmin = isAdministratorRole(user.role);

  const [deniedModule, setDeniedModule] = useState<ErpModule | null>(null);

  const allowedList = isAdmin
    ? modules.map((m) => m.id)
    : getAllowedModulesForRole(user.role, settings.roleModuleAccess);
  const jobdeskText =
    ROLE_JOBDESK_SUMMARY[user.role] ||
    `Akses disesuaikan dengan peran ${user.role}.`;

  const handleClick = (mod: ErpModule) => {
    if (!isAdmin) {
      const allowed = canAccessModule(user.role, mod.id, settings.roleModuleAccess);
      if (!allowed) {
        addAuditLog(
          user.email,
          'User Management',
          'KEAMANAN',
          `Akses ditolak: ${user.role} mencoba membuka modul ${mod.label}`
        );
        setDeniedModule(mod);
        return;
      }
    }

    onEnterModule(mod);
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2 text-xs text-[#5F5670]">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#E2DBE9] shadow-sm">
          <span className="font-semibold text-[#2C2638]">{user.role}</span>
          <span>·</span>
          <span>
            {isAdmin
              ? 'Akses penuh semua 7 modul'
              : `${allowedList.length} dari 7 modul diizinkan`}
          </span>
        </span>
      </div>

      <nav
        aria-label="Daftar Modul ERP"
        className="flex flex-wrap justify-center gap-x-8 sm:gap-x-12 md:gap-x-14 gap-y-9 sm:gap-y-11 max-w-[740px] w-full"
      >
        {modules.map((mod) => {
          const allowed = canAccessModule(user.role, mod.id, settings.roleModuleAccess);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleClick(mod)}
              className={`group flex flex-col items-center gap-3 w-[104px] sm:w-[116px] focus:outline-none focus-visible:outline-none ${
                allowed ? '' : 'opacity-60 hover:opacity-80'
              }`}
              title={
                allowed
                  ? `Buka modul ${mod.label}`
                  : `Terkunci — bukan jobdesk ${user.role}`
              }
            >
              <span className="relative erp-tile-surface w-[78px] h-[78px] sm:w-[88px] sm:h-[88px] rounded-[16px] flex items-center justify-center group-focus-visible:ring-2 group-focus-visible:ring-[#6E3867]/50 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#ebe8f2]">
                <ModuleIcon
                  id={mod.id}
                  className={`w-[44px] h-[44px] sm:w-[50px] sm:h-[50px] ${
                    allowed ? '' : 'grayscale-[0.65]'
                  }`}
                />
                {!allowed && (
                  <span
                    aria-label="Terkunci"
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#495057] text-white flex items-center justify-center shadow-md border-2 border-white"
                  >
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </span>
              <span className="text-[13px] font-medium text-[#3B3448] group-hover:text-[#231D2E] text-center leading-snug tracking-[-0.005em] transition-colors">
                {mod.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Access Denied Modal */}
      {deniedModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241E30]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeniedModule(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white shadow-[0_24px_64px_rgba(36,30,48,0.28)] border border-[#E6E2EE] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#ECE8F2] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#B91C1C]">
                <ShieldAlert className="w-5 h-5" />
                <h2 className="text-sm font-bold text-[#2C2638]">Akses Dibatasi</h2>
              </div>
              <button
                type="button"
                onClick={() => setDeniedModule(null)}
                aria-label="Tutup"
                className="p-1 rounded-lg text-[#6B627A] hover:bg-[#F3F0F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs text-[#4A4259] leading-relaxed">
              <p>
                Maaf, modul <strong className="text-[#2C2638]">{deniedModule.label}</strong> tidak termasuk dalam hak akses jobdesk peran{' '}
                <strong className="text-[#6E3867]">{user.role}</strong>.
              </p>
              <div className="p-3 rounded-lg bg-[#F8F6FB] border border-[#E6E2EE] text-[11px] text-[#5B4F6B]">
                <strong className="block text-[#2C2638] mb-0.5">Jobdesk {user.role}:</strong>
                {jobdeskText}
              </div>
              <p className="text-[11px] text-[#7A708B]">
                Silakan hubungi Administrator ({OWNER_ACCOUNT.name}) melalui menu <strong>User Management → Pengaturan → Hak akses menu</strong> bila memerlukan perubahan izin.
              </p>
              <button
                type="button"
                onClick={() => setDeniedModule(null)}
                className="w-full mt-1 py-2 px-4 rounded-lg bg-[#6E3867] hover:bg-[#5B2D55] text-white text-xs font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
