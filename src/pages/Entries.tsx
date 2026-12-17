import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CircleAlert, Search } from 'lucide-react';
import { fetchEntries, getErrorMessage } from '../lib/api';
import { useSite } from '../context/SiteContext';
import type { EntryRecord } from '../types';
const PAGE_SIZE = 10;
function time(value?: string | number | null) {
  if (!value) return '--';
  if (typeof value === 'string' && !/^\d+$/.test(value)) {
    const d = new Date(value);
    return Number.isNaN(d.getTime())
      ? value
      : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const d = new Date(Number(value));
  return Number.isNaN(d.getTime())
    ? '--'
    : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
export function Entries() {
  const { site } = useSite();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<EntryRecord[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    if (!site) return;
    let active = true;
    setLoading(true);
    setError('');
    fetchEntries({ siteId: site.siteId, ...today(), pageSize: PAGE_SIZE, pageNumber: page })
      .then((data) => {
        if (!active) return;
        setRows(data.records || []);
        setTotalPages(data.totalPages || 0);
        setTotalRecords(data.totalRecords || 0);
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
  }, [site, page]);
  const filtered = rows.filter((r) =>
    `${r.personName} ${r.personId} ${r.zoneName || ''}`.toLowerCase().includes(search.toLowerCase())
  );
  if (!site)
    return (
      <div className="rounded-lg bg-white p-8 text-gray-600">
        Select a site to view visitor entries.
      </div>
    );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-gray-500">
          {totalRecords
            ? `${totalRecords.toLocaleString()} records`
            : 'Visitor entry and exit records'}
        </div>
        <label className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2">
          <Search size={17} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search visitors"
            className="w-44 text-sm outline-none"
          />
        </label>
      </div>
      {error && (
        <div className="mb-4 flex gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          <CircleAlert size={18} />
          {error}
        </div>
      )}
      <div className="overflow-hidden rounded-xl border border-[#d6dada] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead className="bg-[#e8e8e8] text-[15px] font-semibold text-[#171a1a]">
              <tr>
                {['Name', 'Sex', 'Entry', 'Exit', 'Dwell Time'].map((h) => (
                  <th key={h} className="px-7 py-5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr
                  key={`${row.personId}-${row.entryUtc}-${i}`}
                  className="border-t border-[#e4e6e6] text-[16px] text-[#777b7b]"
                >
                  <td className="px-7 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={row.personName || row.personId} />
                      <span>{row.personName || row.personId}</span>
                    </div>
                  </td>
                  <td className="px-7 py-3">{(row as any).gender || (row as any).sex || '--'}</td>
                  <td className="px-7 py-3">{time(row.entryLocal || row.entryUtc)}</td>
                  <td className="px-7 py-3">{time(row.exitLocal || row.exitUtc)}</td>
                  <td className="px-7 py-3">
                    {row.dwellMinutes == null
                      ? '--'
                      : `00:${String(Math.round(row.dwellMinutes)).padStart(2, '0')}`}
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400">
                    {search
                      ? 'No visitors match your search.'
                      : 'No entry records returned for this date.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {loading && (
          <div className="p-5 text-center text-sm text-gray-500">Loading visitor records…</div>
        )}
      </div>
      <div className="mt-6 flex items-center justify-center gap-2 text-[15px]">
        {' '}
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded p-2 disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => setPage(n)}
            className={`min-w-8 border-b-2 px-2 py-1 ${page === n ? 'border-[#009b92] font-semibold' : 'border-transparent'}`}
          >
            {n}
          </button>
        ))}
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="rounded p-2 disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
function today() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { fromUtc: start.getTime(), toUtc: end.getTime() };
}
function Avatar({ name }: { name: string }) {
  const colors = ['#d4e4df', '#e8d9ce', '#d8deef', '#e8e5c8'];
  const index = name.charCodeAt(0) % colors.length;
  return (
    <span
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-[#38504c]"
      style={{ backgroundColor: colors[index] }}
    >
      {name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </span>
  );
}
