/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import type { AuthPayload, LoginInput, RegisterInput, User } from '../types';
import { LOGIN_MUTATION, LOGOUT_MUTATION, ME_QUERY, REFRESH_MUTATION, REGISTER_MUTATION } from '../graphql/auth';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<AuthPayload>;
  register: (input: RegisterInput) => Promise<AuthPayload>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient();
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) as User : null;
  });
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem('accessToken')));
  const [loginMutation] = useMutation<{ login: AuthPayload }, { input: LoginInput }>(LOGIN_MUTATION);
  const [registerMutation] = useMutation<{ register: AuthPayload }, { input: RegisterInput }>(REGISTER_MUTATION);
  const [refreshMutation] = useMutation<{ refreshToken: AuthPayload }, { refreshToken: string }>(REFRESH_MUTATION);
  const [logoutMutation] = useMutation<{ logout: boolean }>(LOGOUT_MUTATION);

  const { refetch: meRefetch } = useQuery<{ me: User }>(ME_QUERY, { skip: true, fetchPolicy: 'network-only' });

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('expiresAt');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const persistAuth = useCallback((payload: AuthPayload) => {
    localStorage.setItem('accessToken', payload.accessToken);
    if (payload.refreshToken) {
      localStorage.setItem('refreshToken', payload.refreshToken);
    } else {
      localStorage.removeItem('refreshToken');
    }
    localStorage.setItem('expiresAt', payload.expiresAt);
    localStorage.setItem('user', JSON.stringify(payload.user));
    setUser(payload.user);
  }, []);

  useEffect(() => {
    const validateSession = async () => {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        setIsLoading(false);
        return;
      }
      const expiresAt = localStorage.getItem('expiresAt');
      if (expiresAt && Date.parse(expiresAt) <= Date.now()) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const result = await refreshMutation({ variables: { refreshToken } });
            if (result.data) persistAuth(result.data.refreshToken);
            setIsLoading(false);
            return;
          } catch {
            clearSession();
            setIsLoading(false);
            return;
          }
        }
        clearSession();
        setIsLoading(false);
        return;
      }
      try {
        const result = await meRefetch();
        if (result.data?.me) {
          localStorage.setItem('user', JSON.stringify(result.data.me));
          setUser(result.data.me);
        }
      } catch {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const result = await refreshMutation({ variables: { refreshToken } });
            if (result.data) persistAuth(result.data.refreshToken);
          } catch {
            clearSession();
          }
        } else {
          clearSession();
        }
      } finally {
        setIsLoading(false);
      }
    };
    void validateSession();
  }, [clearSession, meRefetch, persistAuth, refreshMutation]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await loginMutation({ variables: { input } });
    if (!result.data) throw new Error('El servicio no devolvió datos de autenticación.');
    persistAuth(result.data.login);
    return result.data.login;
  }, [loginMutation, persistAuth]);

  const register = useCallback(async (input: RegisterInput) => {
    const result = await registerMutation({ variables: { input } });
    if (!result.data) throw new Error('El servicio no devolvió datos de registro.');
    persistAuth(result.data.register);
    return result.data.register;
  }, [persistAuth, registerMutation]);

  const logout = useCallback(async () => {
    try { await logoutMutation(); } catch { /* local logout remains safe */ }
    clearSession();
    await client.clearStore();
  }, [clearSession, client, logoutMutation]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: Boolean(user),
    isAdmin: Boolean(user?.roles.some((role) => role.nombre.toUpperCase() === 'ADMIN')),
    isLoading,
    login,
    register,
    logout,
  }), [user, isLoading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
