import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { registerUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

const DEMO_USERS = {
  student: {
    id: 'demo-student-1',
    name: 'Aarav Sharma',
    email: 'aarav.mca26@campus.edu',
    role: 'student',
    isDemo: true,
  },
  admin: {
    id: 'demo-admin-1',
    name: 'Dr. Meera Nair (T&P)',
    email: 'placement.officer@campus.edu',
    role: 'admin',
    isDemo: true,
  },
};

const DEMO_STORAGE_KEY = 'campushire_day2_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(DEMO_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const setDemoStorage = useCallback((nextUser) => {
    try {
      if (nextUser?.isDemo) {
        sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        sessionStorage.removeItem(DEMO_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistUser = useCallback(
    (nextUser) => {
      setUser(nextUser);
      setDemoStorage(nextUser);
    },
    [setDemoStorage]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state even if backend is unreachable or session already expired
    } finally {
      persistUser(null);
    }
  }, [persistUser]);

  // Register Axios 401 handler so expired/invalid sessions reset client auth state
  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      setUser((prev) => (prev?.isDemo ? prev : null));
    });
    return unregister;
  }, []);

  // Hydrate authenticated session from httpOnly cookie via GET /api/auth/me on mount
  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const saved = sessionStorage.getItem(DEMO_STORAGE_KEY);
        if (saved) {
          if (active) setLoading(false);
          return;
        }
      } catch {
        // Continue to server check
      }

      try {
        const { data } = await api.get('/auth/me');
        if (active && data?.user) {
          persistUser(data.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, [persistUser]);

  const loginAsDemoRole = useCallback(
    (role) => {
      const normalized = role === 'admin' ? 'admin' : 'student';
      const demoProfile = DEMO_USERS[normalized];
      persistUser(demoProfile);
      return demoProfile;
    },
    [persistUser]
  );

  const loginWithCredentials = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      try {
        const { data } = await api.post('/auth/login', {
          email: email.trim().toLowerCase(),
          password,
        });
        persistUser(data.user);
        return data.user;
      } finally {
        setLoading(false);
      }
    },
    [persistUser]
  );

  const registerUser = useCallback(
    async ({ name, email, password }) => {
      setLoading(true);
      try {
        const { data } = await api.post('/auth/register', {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        });
        persistUser(data.user);
        return data.user;
      } finally {
        setLoading(false);
      }
    },
    [persistUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginAsDemoRole,
        loginWithCredentials,
        registerUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
