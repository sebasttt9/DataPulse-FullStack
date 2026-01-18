import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loading, initializing, token, error, setError } = useAuth();

  const redirectPath = useMemo(() => {
    const state = location.state as { from?: Location } | null;
    return state?.from?.pathname ?? '/';
  }, [location.state]);

  useEffect(() => {
    if (!initializing && token) {
      navigate(redirectPath, { replace: true });
    }
  }, [token, initializing, navigate, redirectPath]);

  useEffect(() => {
    setError(null);
  }, [mode, setError]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (mode === 'register' && !name.trim()) {
      setError('Ingresa tu nombre para continuar');
      return;
    }

    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name: name.trim(), email, password });
      }
    } catch (err) {
      // Los mensajes se gestionan en el contexto de autenticación.
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl shadow-primary-900/20">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/20 text-xl font-semibold text-primary-300">
            DP
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-100">DataPulse</h1>
          <p className="mt-2 text-sm text-slate-400">
            {mode === 'login' ? 'Accede a tus dashboards y datasets.' : 'Crea tu cuenta y comienza a descubrir insights.'}
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-slate-950/30 p-1 text-sm">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-md px-3 py-2 font-medium transition ${mode === 'login' ? 'bg-primary-500 text-white shadow-inner shadow-primary-900/40' : 'text-slate-400 hover:text-primary-200'}`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-md px-3 py-2 font-medium transition ${mode === 'register' ? 'bg-primary-500 text-white shadow-inner shadow-primary-900/40' : 'text-slate-400 hover:text-primary-200'}`}
          >
            Registrarme
          </button>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="text-sm text-slate-200">
              Nombre completo
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                placeholder="Tu nombre"
                autoComplete="name"
              />
            </label>
          )}

          <label className="text-sm text-slate-200">
            Correo electrónico
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              placeholder="tu@empresa.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="text-sm text-slate-200">
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              placeholder="********"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Procesando...
              </span>
            ) : mode === 'login' ? (
              'Entrar'
            ) : (
              'Crear cuenta'
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4">
            <ErrorMessage message={error} />
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          ¿Necesitas documentación de la API? Visita la sección{' '}
          <Link to="/docs" className="text-primary-400 hover:text-primary-300">
            Docs
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
