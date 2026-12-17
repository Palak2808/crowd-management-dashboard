import { useEffect, useMemo, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Activity, AlertCircle, Users } from 'lucide-react';
import { DemographicChart, GenderDonut, OccupancyChart } from '../components/Charts';
import { useSite } from '../context/SiteContext';
import {
  fetchDemographics,
  fetchDwell,
  fetchFootfall,
  fetchOccupancy,
  getErrorMessage,
  getTodayRange,
} from '../lib/api';
import type { SeriesPoint } from '../types';
export function Overview() {
  const { site } = useSite();
  const [footfall, setFootfall] = useState<number | null>(null);
  const [dwell, setDwell] = useState<number | null>(null);
  const [occupancy, setOccupancy] = useState<SeriesPoint[]>([]);
  const [demographics, setDemographics] = useState<SeriesPoint[]>([]);
  const [live, setLive] = useState<number | null>(null);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!site) return;
    let active = true;
    setLoading(true);
    setError('');
    const payload = { siteId: site.siteId, ...getTodayRange() };
    Promise.all([
      fetchFootfall(payload),
      fetchDwell(payload),
      fetchOccupancy(payload),
      fetchDemographics(payload),
    ])
      .then(([f, d, o, g]) => {
        if (!active) return;
        setFootfall(Number(f?.footfall ?? f?.count ?? 0));
        setDwell(Number(d?.avgDwellMinutes ?? 0));
        setOccupancy(o);
        setDemographics(g);
        const last = o[o.length - 1];
        if (last)
          setLive(
            Number(last.occupancy ?? last.count ?? last.averageOccupancy ?? last.avgOccupancy ?? 0)
          );
      })
      .catch((e) => {
        if (active) setError(getErrorMessage(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [site]);
  useEffect(() => {
    const token = localStorage.getItem('kloudspot_token');
    if (!token) return;
    const socket: Socket = io(
      import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_BASE_URL,
      {
        transports: ['websocket'],
        auth: { token },
        extraHeaders: { Authorization: `Bearer ${token}` },
      }
    );
    socket.on('live_occupancy', (data: any) => {
      const value = Number(data?.occupancy ?? data?.count ?? data?.liveOccupancy);
      if (Number.isFinite(value)) setLive(value);
    });
    socket.on('alert', (data: any) => {
      const message = `${data?.action || data?.type || 'Activity'} · ${data?.zoneName || data?.zoneId || 'Zone'}${data?.severity ? ` · ${data.severity}` : ''}`;
      setAlerts((old) => [message, ...old].slice(0, 4));
    });
    return () => {
      socket.disconnect();
    };
  }, [site?.siteId]);
  const gender = useMemo(
    () =>
      demographics.reduce<{ male: number; female: number }>(
        (acc, p) => ({
          male: acc.male + Number(p.male ?? p.maleCount ?? p.males ?? 0),
          female: acc.female + Number(p.female ?? p.femaleCount ?? p.females ?? 0),
        }),
        { male: 0, female: 0 }
      ),
    [demographics]
  );
  const formatDwell = (minutes: number | null) =>
    minutes === null
      ? '—'
      : `${String(Math.floor(minutes)).padStart(2, '0')}min ${String(Math.round((minutes % 1) * 60)).padStart(2, '0')}sec`;
  if (!site)
    return (
      <div className="rounded-lg bg-white p-8 text-gray-600">
        {loading
          ? 'Loading sites…'
          : 'No site is available. Please check the authenticated GET /api/sites response.'}
      </div>
    );
  return (
    <div className="space-y-5">
      <section>
        <h2 className="mb-4 text-[20px] font-medium">Occupancy</h2>
        <div className="grid gap-4 xl:grid-cols-[1fr_1.55fr_1.25fr]">
          <Metric
            title="Live Occupancy"
            value={live === null ? '—' : live.toLocaleString()}
            icon={<Users size={18} />}
            note="Live site occupancy"
          />
          <Metric
            title="Today’s Footfall"
            value={footfall === null ? '—' : footfall.toLocaleString()}
            icon={<Activity size={18} />}
            note="Total entry events today"
          />
          <Metric
            title="Avg Dwell Time"
            value={formatDwell(dwell)}
            icon={<Activity size={18} />}
            note="Average recorded dwell duration"
          />
        </div>
      </section>
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle size={18} />
          <span>Unable to load some analytics: {error}</span>
        </div>
      )}
      {loading && (
        <p className="text-sm text-gray-500">Loading analytics from the Kloudspot API…</p>
      )}
      <section className="rounded-lg bg-white p-5 shadow-[0_1px_5px_rgba(20,40,40,.04)]">
        <h3 className="mb-3 text-[18px] font-medium">Overall Occupancy</h3>
        <div className="h-[300px]">
          {occupancy.length ? <OccupancyChart points={occupancy} /> : <EmptyChart />}
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-[20px] font-medium">Demographics</h2>
        <div className="grid gap-4 xl:grid-cols-[.75fr_1.9fr]">
          <div className="rounded-lg bg-white p-5">
            <h3 className="mb-4 text-[18px] font-medium">Chart of Demographics</h3>
            <GenderDonut male={gender.male} female={gender.female} />
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <i className="h-3 w-3 rounded-full bg-[#80b6b2]" />{' '}
                {gender.male && gender.male + gender.female
                  ? Math.round((gender.male / (gender.male + gender.female)) * 100)
                  : 0}
                % Males
              </div>
              <div className="flex items-center gap-3">
                <i className="h-3 w-3 rounded-full bg-[#b2ded9]" />{' '}
                {gender.male + gender.female
                  ? Math.round((gender.female / (gender.male + gender.female)) * 100)
                  : 0}
                % Females
              </div>
            </div>
          </div>
          <div className="rounded-lg bg-white p-5">
            <h3 className="mb-4 text-[18px] font-medium">Demographics Analysis</h3>
            <div className="h-[300px]">
              {demographics.length ? <DemographicChart points={demographics} /> : <EmptyChart />}
            </div>
          </div>
        </div>
      </section>
      {alerts.length > 0 && (
        <section className="rounded-lg bg-white p-5">
          <h3 className="mb-3 font-medium">Live Alerts</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            {alerts.map((a, i) => (
              <li key={`${a}-${i}`} className="border-b border-gray-100 pb-2">
                {a}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
function Metric({
  title,
  value,
  note,
  icon,
}: {
  title: string;
  value: string;
  note: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="min-h-[160px] rounded-lg bg-white px-5 py-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[18px] font-medium">{title}</h3>
        <span className="text-[#72b8b1]">{icon}</span>
      </div>
      <div className="mt-3 text-[29px] font-semibold tracking-tight">{value}</div>
      <p className="mt-2 text-[14px] text-gray-500">{note}</p>
    </div>
  );
}
function EmptyChart() {
  return (
    <div className="grid h-full place-items-center text-sm text-gray-400">
      No analytics data returned for this date range.
    </div>
  );
}
