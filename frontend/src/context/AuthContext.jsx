import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, tokenStorage } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [loading, setLoading] = useState(Boolean(tokenStorage.getToken()));

  const clearAuth = useCallback(() => {
    tokenStorage.clearSession();
    setUser(null);
  }, []);

  useEffect(() => {
    const handleExpired = () => clearAuth();
    window.addEventListener('studentverse:auth-expired', handleExpired);
    return () => window.removeEventListener('studentverse:auth-expired', handleExpired);
  }, [clearAuth]);

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      const token = tokenStorage.getToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await authService.getMe();
        if (active && res?.data) {
          setUser(res.data);
          tokenStorage.setSession({ user: res.data });
        }
      } catch {
        if (active) clearAuth();
      } finally {
        if (active) setLoading(false);
      }
    };
    verifySession();
    return () => {
      active = false;
    };
  }, [clearAuth]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    tokenStorage.setSession({
      token: res.token,
      refreshToken: res.refreshToken,
      user: res.user,
    });
    setUser(res.user);
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    tokenStorage.setSession({
      token: res.token,
      refreshToken: res.refreshToken,
      user: res.user,
    });
    setUser(res.user);
    return res;
  };

  const logout = async () => {
    await authService.logout();
    clearAuth();
  };

  const updateProfile = async (payload) => {
    const res = await authService.updateProfile(payload);
    if (res?.user) {
      setUser(res.user);
      tokenStorage.setSession({ user: res.user });
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && tokenStorage.getToken()),
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
