import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fems_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('fems_user');
      localStorage.removeItem('fems_token');
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('fems_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/users/profile')
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem('fems_user', JSON.stringify(res.data.data));
      })
      .catch(() => {
        localStorage.removeItem('fems_token');
        localStorage.removeItem('fems_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: u, token } = res.data.data;
    localStorage.setItem('fems_token', token);
    localStorage.setItem('fems_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  };

  const resendVerification = async (email) => {
    const res = await api.post('/auth/resend-verification', { email });
    return res.data;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    localStorage.removeItem('fems_token');
    localStorage.removeItem('fems_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, resendVerification, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
