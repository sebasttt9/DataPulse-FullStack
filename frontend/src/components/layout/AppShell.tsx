import { PropsWithChildren } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import TopNav from './TopNav';

const navigation = [
  { label: 'Inicio', to: '/' },
  { label: 'Datasets', to: '/datasets' },
  { label: 'Dashboards', to: '/dashboards' },
  { label: 'Docs', to: '/docs' }
];

export default function AppShell({ children }: PropsWithChildren) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopNav items={navigation} userName={user?.name ?? user?.email ?? null} onLogout={logout} />
      <main className="mx-auto w-full max-w-6xl px-6 pb-16 pt-10 md:pt-12">
        {children}
      </main>
      <footer className="border-t border-slate-800 bg-slate-950/80 py-6 text-center text-sm text-slate-400">
        <p>
          Desarrollado para potenciar análisis de datos. Conecta con la API en{' '}
          <Link to="/docs" className="text-primary-400 hover:text-primary-300">
            /docs
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}
