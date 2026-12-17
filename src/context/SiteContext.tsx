import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Site } from '../types';
import { fetchSites } from '../lib/api';
interface SiteValue {
  sites: Site[];
  site: Site | null;
  setSite: (site: Site | null) => void;
  loading: boolean;
}
const SiteContext = createContext<SiteValue | null>(null);
export function SiteProvider({ children }: { children: ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [site, setSelected] = useState<Site | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem('kloudspot_token')) return;
    setLoading(true);
    fetchSites()
      .then((items) => {
        setSites(items);
        const saved = localStorage.getItem('kloudspot_site');
        setSelected(items.find((s) => s.siteId === saved) || items[0] || null);
      })
      .catch(() => setSites([]))
      .finally(() => setLoading(false));
  }, []);
  const setSite = (next: Site | null) => {
    setSelected(next);
    if (next) localStorage.setItem('kloudspot_site', next.siteId);
  };
  const value = useMemo(() => ({ sites, site, setSite, loading }), [sites, site, loading]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used within SiteProvider');
  return value;
}
