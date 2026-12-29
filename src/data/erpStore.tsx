import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CompanyProfile,
  INITIAL_PURCHASING_STATE,
  PurchasingState,
  formatAuditTimestamp,
} from './purchasingTypes';
import {
  ErpIntegratedState,
  JournalEntry,
  SystemAuditLog,
  buildInitialErpIntegratedState,
  getPurchasingFromStorage,
} from './erpIntegratedTypes';

const INTEGRATED_KEY = 'erp_integrated_toko_bells_v1';
const PURCHASING_KEY = 'erp_purchasing_toko_bells_v7';

interface PostJournalInput {
  date?: string;
  type: JournalEntry['type'];
  accountCode: string;
  accountName: string;
  contraAccountCode: string;
  contraAccountName: string;
  description: string;
  amount: number;
  sourceModule: string;
  reference: string;
  costCenter?: string;
}

interface ErpStoreContextValue {
  state: ErpIntegratedState;
  purchasing: PurchasingState;
  company: CompanyProfile;
  setState: React.Dispatch<React.SetStateAction<ErpIntegratedState>>;
  updateCompany: (next: CompanyProfile) => void;
  refreshPurchasing: () => void;
  postJournalEntry: (input: PostJournalInput, actorEmail: string) => JournalEntry;
  addAuditLog: (
    user: string,
    moduleName: string,
    action: SystemAuditLog['action'],
    summary: string
  ) => void;
}

const ErpStoreContext = createContext<ErpStoreContextValue | null>(null);

export function ErpStoreProvider({ children }: { children: React.ReactNode }) {
  const [purchasing, setPurchasing] = useState<PurchasingState>(() =>
    getPurchasingFromStorage()
  );

  const [state, setState] = useState<ErpIntegratedState>(() => {
    const pur = getPurchasingFromStorage();
    const fallback = buildInitialErpIntegratedState(pur);
    try {
      const saved = window.localStorage.getItem(INTEGRATED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ErpIntegratedState>;
        return {
          inventory: {
            ...fallback.inventory,
            ...(parsed.inventory ?? {}),
            settings: {
              ...fallback.inventory.settings,
              ...(parsed.inventory?.settings ?? {}),
            },
          },
          fixedAsset: {
            ...fallback.fixedAsset,
            ...(parsed.fixedAsset ?? {}),
            settings: {
              ...fallback.fixedAsset.settings,
              ...(parsed.fixedAsset?.settings ?? {}),
            },
          },
          sales: {
            ...fallback.sales,
            ...(parsed.sales ?? {}),
            settings: {
              ...fallback.sales.settings,
              ...(parsed.sales?.settings ?? {}),
            },
          },
          accounting: {
            ...fallback.accounting,
            ...(parsed.accounting ?? {}),
            settings: {
              ...fallback.accounting.settings,
              ...(parsed.accounting?.settings ?? {}),
            },
          },
          hris: {
            ...fallback.hris,
            ...(parsed.hris ?? {}),
            settings: {
              ...fallback.hris.settings,
              ...(parsed.hris?.settings ?? {}),
            },
          },
          userMgmt: {
            ...fallback.userMgmt,
            ...(parsed.userMgmt ?? {}),
            settings: {
              ...fallback.userMgmt.settings,
              ...(parsed.userMgmt?.settings ?? {}),
            },
          },
        };
      }
    } catch {
      // ignore storage errors
    }
    return fallback;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(INTEGRATED_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const refreshPurchasing = useCallback(() => {
    setPurchasing(getPurchasingFromStorage());
  }, []);

  const updateCompany = useCallback((next: CompanyProfile) => {
    setPurchasing((prev) => {
      const updated: PurchasingState = { ...prev, company: next };
      try {
        window.localStorage.setItem(PURCHASING_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const addAuditLog = useCallback(
    (
      user: string,
      moduleName: string,
      action: SystemAuditLog['action'],
      summary: string
    ) => {
      const log: SystemAuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatAuditTimestamp(new Date()),
        user,
        module: moduleName,
        action,
        summary,
      };
      setState((prev) => ({
        ...prev,
        userMgmt: {
          ...prev.userMgmt,
          auditLogs: [log, ...prev.userMgmt.auditLogs].slice(0, 100),
        },
      }));
    },
    []
  );

  const postJournalEntry = useCallback(
    (input: PostJournalInput, actorEmail: string): JournalEntry => {
      const today = input.date || new Date().toISOString().slice(0, 10);
      const created: JournalEntry = {
        id: `jrn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        number: `${state.accounting.settings.journalPrefix}${String(
          state.accounting.journals.length + 1
        ).padStart(3, '0')}`,
        date: today,
        type: input.type,
        accountCode: input.accountCode,
        accountName: input.accountName,
        contraAccountCode: input.contraAccountCode,
        contraAccountName: input.contraAccountName,
        description: input.description,
        debit: input.amount,
        credit: input.amount,
        sourceModule: input.sourceModule,
        reference: input.reference,
        costCenter: input.costCenter || 'Toko Utama',
        status: 'Posted',
      };
      const audit: SystemAuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatAuditTimestamp(new Date()),
        user: actorEmail,
        module: input.sourceModule,
        action: 'POSTING',
        summary: `Posting jurnal ${created.number}: ${input.description}`,
      };
      setState((prev) => ({
        ...prev,
        accounting: {
          ...prev.accounting,
          journals: [created, ...prev.accounting.journals],
          postedSources: Array.from(
            new Set([...prev.accounting.postedSources, input.reference])
          ),
        },
        userMgmt: {
          ...prev.userMgmt,
          auditLogs: [audit, ...prev.userMgmt.auditLogs].slice(0, 100),
        },
      }));
      return created;
    },
    [state.accounting.journals.length, state.accounting.settings.journalPrefix]
  );

  return (
    <ErpStoreContext.Provider
      value={{
        state,
        purchasing,
        company: purchasing.company ?? INITIAL_PURCHASING_STATE.company,
        setState,
        updateCompany,
        refreshPurchasing,
        postJournalEntry,
        addAuditLog,
      }}
    >
      {children}
    </ErpStoreContext.Provider>
  );
}

export function useErpStore(): ErpStoreContextValue {
  const ctx = useContext(ErpStoreContext);
  if (!ctx) {
    throw new Error('useErpStore must be used inside ErpStoreProvider');
  }
  return ctx;
}
