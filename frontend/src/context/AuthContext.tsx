import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import apiClient from '../lib/api';
import { CurrentUser } from '../types/user';
import { TOKEN_STORAGE_KEY, UNAUTHORIZED_EVENT, USER_STORAGE_KEY } from './auth.constants';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload extends LoginPayload {
  name: string;
}

interface AuthContextValue {
  token: string | null;
  user: CurrentUser | null;
  initializing: boolean;
  loading: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  setError: (message: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function setAuthHeader(token: string | null) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

function readStoredUser(): CurrentUser | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const serialized = window.localStorage.getItem(USER_STORAGE_KEY);
    return serialized ? (JSON.parse(serialized) as CurrentUser) : null;
  } catch (error) {
    console.error('Failed to parse stored user', error);
    return null;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  });
  const [user, setUser] = useState<CurrentUser | null>(() => readStoredUser());
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persistSession = useCallback((nextToken: string | null, nextUser: CurrentUser | null) => {
    if (typeof window === 'undefined') {
      return;
    }

    if (nextToken) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }

    if (nextUser) {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, []);

  const clearSession = useCallback(() => {
    setAuthHeader(null);
    setToken(null);
    setUser(null);
    setError(null);
    persistSession(null, null);
  }, [persistSession]);

  useEffect(() => {
    if (token) {
      setAuthHeader(token);
    }
  }, [token]);

  useEffect(() => {
    async function bootstrapSession() {
      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        setAuthHeader(token);
        const { data } = await apiClient.get<CurrentUser>('/auth/me');
        setUser(data);
        persistSession(token, data);
        setError(null);
      } catch (err) {
        console.warn('Unable to restore session. Clearing token.');
        clearSession();
      } finally {
        setInitializing(false);
      }
    }

    bootstrapSession();
  }, [token, persistSession, clearSession]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleUnauthorized = () => clearSession();
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [clearSession]);

  const handleSuccess = useCallback(
    (nextToken: string, nextUser: CurrentUser) => {
      setAuthHeader(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      persistSession(nextToken, nextUser);
      setError(null);
    },
    [persistSession]
  );

  const login = useCallback(
    async ({ email, password }: LoginPayload) => {
      setLoading(true);
      try {
        const { data } = await apiClient.post<{ accessToken: string; user: CurrentUser }>('/auth/login', {
          email,
          password,
        });
        handleSuccess(data.accessToken, data.user);
      } catch (err) {
        setError('Credenciales inválidas');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleSuccess]
  );

  const register = useCallback(
    async ({ email, password, name }: RegisterPayload) => {
      setLoading(true);
      try {
        const { data } = await apiClient.post<{ accessToken: string; user: CurrentUser }>('/auth/register', {
          email,
          password,
          name,
        });
        handleSuccess(data.accessToken, data.user);
      } catch (err) {
        setError('No se pudo registrar el usuario');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleSuccess]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      initializing,
      loading,
      error,
      login,
      register,
      logout: clearSession,
      setError,
    }),
    [token, user, initializing, loading, error, login, register, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
