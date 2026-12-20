import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  role: string;
  is_verified: boolean;
  is_mfa_enabled: boolean;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ mfaRequired: boolean; mfaToken?: string }>;
  verifyMfaLogin: (mfaToken: string, code: string) => Promise<void>;
  logout: () => void;
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Load user session from local storage on load
  useEffect(() => {
    const storedUser = localStorage.getItem('guardian_user');
    const storedToken = localStorage.getItem('guardian_token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setAccessToken(storedToken);
    }
    setLoading(false);
  }, []);

  // Token refreshing loop (every 14 minutes since tokens expire in 15m)
  useEffect(() => {
    if (!accessToken) return;

    const interval = setInterval(() => {
      refreshAuth();
    }, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, [accessToken]);

  const refreshAuth = async () => {
    const refreshToken = localStorage.getItem('guardian_refresh');
    if (!refreshToken) {
      logout();
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/refresh?refresh_token=${refreshToken}`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setAccessToken(data.access_token);
        localStorage.setItem('guardian_token', data.access_token);
        if (data.refresh_token) {
          localStorage.setItem('guardian_refresh', data.refresh_token);
        }
      } else {
        logout();
      }
    } catch (e) {
      console.error('Failed to refresh authentication token', e);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.detail || 'Login failed');
    }

    const data = await res.json();
    
    if (data.mfa_required) {
      return { mfaRequired: true, mfaToken: data.mfa_token };
    }

    setUser(data.user);
    setAccessToken(data.access_token);
    localStorage.setItem('guardian_user', JSON.stringify(data.user));
    localStorage.setItem('guardian_token', data.access_token);
    localStorage.setItem('guardian_refresh', data.refresh_token);
    return { mfaRequired: false };
  };

  const verifyMfaLogin = async (mfaToken: string, code: string) => {
    const res = await fetch(`${API_URL}/api/v1/auth/verify-mfa-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mfa_token: mfaToken, code }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.detail || 'MFA validation failed');
    }

    const data = await res.json();
    setUser(data.user);
    setAccessToken(data.access_token);
    localStorage.setItem('guardian_user', JSON.stringify(data.user));
    localStorage.setItem('guardian_token', data.access_token);
    localStorage.setItem('guardian_refresh', data.refresh_token);
  };

  const logout = async () => {
    if (accessToken) {
      try {
        await fetch(`${API_URL}/api/v1/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      } catch (e) {
        console.error('Error during logout api call', e);
      }
    }
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('guardian_user');
    localStorage.removeItem('guardian_token');
    localStorage.removeItem('guardian_refresh');
  };

  // Helper fetch method wrapping authorization headers
  const apiFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('guardian_token') || accessToken;
    const headers = {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch(`${API_URL}${url}`, { ...options, headers });
    
    if (response.status === 401) {
      // Try refresh once
      await refreshAuth();
      const retryToken = localStorage.getItem('guardian_token');
      if (retryToken) {
        headers.Authorization = `Bearer ${retryToken}`;
        return fetch(`${API_URL}${url}`, { ...options, headers });
      } else {
        logout();
        throw new Error('Session expired');
      }
    }
    
    return response;
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, verifyMfaLogin, logout, apiFetch, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
