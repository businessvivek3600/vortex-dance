import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { BootstrapData } from '../types';

interface TrialPrefill {
  style?: string;
  batch?: string;
}

interface SiteContextValue {
  data: BootstrapData | null;
  loading: boolean;
  refresh: () => Promise<void>;
  trialModalOpen: boolean;
  trialPrefill: TrialPrefill;
  openTrialModal: (prefill?: TrialPrefill) => void;
  closeTrialModal: () => void;
}

const CACHE_KEY = 'vortex_site_bootstrap_v1';

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

function readCachedBootstrap(): BootstrapData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as BootstrapData) : null;
  } catch {
    return null;
  }
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapData | null>(() => readCachedBootstrap());
  const [loading, setLoading] = useState(() => !readCachedBootstrap());
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [trialPrefill, setTrialPrefill] = useState<TrialPrefill>({});

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (res.ok) {
        const json = (await res.json()) as BootstrapData;
        setData(json);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(json));
        } catch {
          // Ignore storage quota errors
        }
        if (json.settings?.academy_name) {
          document.title = `${json.settings.academy_name} | ${json.settings.tagline || 'Dance Academy'}`;
        }
      }
    } catch (err) {
      console.error('Failed to load site data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openTrialModal = (prefill: TrialPrefill = {}) => {
    setTrialPrefill(prefill);
    setTrialModalOpen(true);
  };

  const closeTrialModal = () => {
    setTrialModalOpen(false);
  };

  return (
    <SiteContext.Provider
      value={{
        data,
        loading,
        refresh,
        trialModalOpen,
        trialPrefill,
        openTrialModal,
        closeTrialModal,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
