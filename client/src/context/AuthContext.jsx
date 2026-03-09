import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'drivenow_token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const bootstrapAuth = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetchCurrentUser();
      setUser(response.user);
    } catch (_error) {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bootstrapAuth();
  }, []);

  const login = async (payload) => {
    setAuthError('');
    const response = await loginUser(payload);
    localStorage.setItem(TOKEN_KEY, response.token);
    setUser(response.user);
    return response;
  };

  const register = async (payload) => {
    setAuthError('');
    const response = await registerUser(payload);
    localStorage.setItem(TOKEN_KEY, response.token);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (_error) {
      // token may already be expired; proceed with client cleanup
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      setAuthError,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'ADMIN',
    }),
    [user, loading, authError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
