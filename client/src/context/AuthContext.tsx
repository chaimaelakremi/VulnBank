import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/lib/api';

export type User = { id: number; email: string; role: 'user' | 'admin'; full_name: string };

type Ctx = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, full_name: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>(null as any);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try { const r = await api.get('/api/auth/me'); setUser(r.user); await api.refreshCsrf(); }
    catch { setUser(null); }
  }
  useEffect(() => { refresh().finally(() => setLoading(false)); }, []);

  async function login(email: string, password: string) {
    const r = await api.post('/api/auth/login', { email, password });
    setUser(r.user); await api.refreshCsrf();
  }
  async function register(email: string, password: string, full_name: string) {
    await api.post('/api/auth/register', { email, password, full_name });
    await login(email, password);
  }
  async function logout() { await api.post('/api/auth/logout'); setUser(null); }

  return <AuthCtx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</AuthCtx.Provider>;
}
