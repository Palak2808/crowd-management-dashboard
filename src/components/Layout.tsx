import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  Power,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Brand } from './Brand';
import { useSite } from '../context/SiteContext';
export function Layout() {
  const { signOut } = useAuth();
  const { sites, site, setSite } = useSite();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const title = location.pathname === '/entries' ? 'Crowd Entries' : 'Overview';
  return (
    <div className="min-h-screen bg-[#f5f7f8] text-[#252a2a]">
      <aside
        className={`sidebar-pattern fixed inset-y-0 left-0 z-40 flex w-[285px] flex-col text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <Brand dark />
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X />
          </button>
          <PanelLeftClose className="hidden text-white/80 lg:block" size={19} />
        </div>
        <nav className="space-y-2 px-3 pt-7">
          {[
            { to: '/', label: 'Overview', icon: Home },
            { to: '/entries', label: 'Crowd Entries', icon: Users },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `relative flex items-center gap-4 rounded-md px-4 py-4 text-[16px] transition ${isActive ? 'bg-[#718582] text-white shadow-inner' : 'text-white/90 hover:bg-white/10'}`
              }
              onClick={() => setOpen(false)}
            >
              <Icon size={23} strokeWidth={1.6} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={signOut}
          className="mt-auto flex items-center gap-4 px-8 py-7 text-[16px] hover:bg-white/10"
        >
          <Power size={22} />
          Logout
        </button>
      </aside>
      {open && (
        <button
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}
      <main className="min-h-screen lg:ml-[285px]">
        <header className="flex h-[76px] items-center justify-between border-b border-[#e9eded] bg-white px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button className="lg:hidden" onClick={() => setOpen(true)}>
              <Menu />
            </button>
            <span className="text-[20px] font-medium">Crowd Solutions</span>
            <span className="hidden h-7 border-l border-gray-300 sm:block" />
            <div className="relative">
              <select
                aria-label="Select site"
                value={site?.siteId || ''}
                onChange={(e) => setSite(sites.find((s) => s.siteId === e.target.value) || null)}
                className="max-w-[210px] appearance-none rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-[15px]"
              >
                <option value="">Select site</option>
                {sites.map((s) => (
                  <option key={s.siteId} value={s.siteId}>
                    {s.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute left-3 top-2.5">📍</span>
              <ChevronDown className="pointer-events-none absolute right-3 top-2.5" size={16} />
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="hidden rounded-full border border-gray-200 p-1 sm:flex">
              <span className="rounded-full bg-[#50b5ad] px-3 py-2 text-sm text-white">En</span>
              <span className="px-3 py-2">ع</span>
            </div>
            <button className="relative">
              <Bell size={24} />
              <i className="absolute right-0 top-0 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#d9e9e6] text-sm font-semibold">
              KS
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1700px] px-5 pb-10 pt-7 sm:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-[24px] font-semibold">{title}</h1>
            <button className="flex min-w-[235px] items-center gap-3 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-[16px]">
              <CalendarDays size={20} />
              Today
              <ChevronDown className="ml-auto" size={17} />
            </button>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
