import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

interface NavItem {
  label: string;
  to: string;
}

interface Props {
  items: NavItem[];
  userName?: string | null;
  onLogout?: () => void;
}

function getInitials(name: string | undefined | null) {
  if (!name) {
    return 'U';
  }
  const parts = name.trim().split(' ').filter(Boolean);
  if (!parts.length) {
    return 'U';
  }
  const [first, second] = parts;
  const initials = `${first?.[0] ?? ''}${second?.[0] ?? ''}`.toUpperCase();
  return initials || (first?.[0]?.toUpperCase() ?? 'U');
}

export default function TopNav({ items, userName, onLogout }: Props) {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const currentPath = useMemo(() => location.pathname, [location.pathname]);
  const initials = useMemo(() => getInitials(userName), [userName]);

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur supports-[backdrop-filter]:bg-slate-950/60">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-primary-300">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-300">
            DP
          </span>
          DataPulse
        </Link>
        <nav className="hidden gap-8 text-sm font-medium md:flex">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={
                currentPath === item.to
                  ? 'text-primary-300'
                  : 'text-slate-400 transition hover:text-primary-200'
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-sm">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/20 text-primary-300">
              {initials}
            </span>
            <span className="text-slate-200">{userName ?? 'Usuario'}</span>
          </div>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="rounded-md border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
            >
              Cerrar sesión
            </button>
          )}
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-700 text-slate-200 transition hover:bg-slate-800 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Abrir menú"
        >
          {open ? <XMarkIcon className="h-5 w-5" /> : <Bars3Icon className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-slate-800 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4 text-sm font-medium">
            {items.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={
                  currentPath === item.to
                    ? 'text-primary-300'
                    : 'text-slate-300 transition hover:text-primary-200'
                }
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setOpen(false);
                }}
                className="rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-left text-slate-200 transition hover:border-primary-400 hover:text-primary-200"
              >
                Cerrar sesión
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
