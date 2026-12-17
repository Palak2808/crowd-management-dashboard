import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { login } from '../lib/api';
interface AuthValue {
  user: string;
  authenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(localStorage.getItem('kloudspot_user') || '');
  const authenticated = Boolean(localStorage.getItem('kloudspot_token'));
  const value = useMemo(
    () => ({
      user,
      authenticated,
      signIn: async (email: string, password: string) => {
        await login(email, password);
        setUser(email);
      },
      signOut: () => {
        localStorage.removeItem('kloudspot_token');
        localStorage.removeItem('kloudspot_user');
        setUser('');
        window.location.href = '/login';
      },
    }),
    [user, authenticated]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
