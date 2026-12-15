import { useCallback, useEffect, useState } from 'react';
import adminApi, { getAdminMe, getSetupStatus, logoutAdmin } from '../services/api';
import { AuthContext } from './authState';

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [mode, setMode] = useState('checking');

  const checkSession = useCallback(async () => {
    setMode('checking');
    try {
      const setup = await getSetupStatus();
      if (setup.required) {
        setAccount(null);
        setMode('setup');
        return;
      }
      const me = await getAdminMe();
      setAccount(me);
      setMode('authenticated');
    } catch (error) {
      setAccount(null);
      if (error?.response?.status === 401) {
        setMode('login');
      } else {
        setMode('offline');
      }
    }
  }, []);

  useEffect(() => {
    const interceptor = adminApi.interceptors.response.use(null, (error) => {
      if (error?.response?.status === 401) {
        setAccount(null);
        setMode((prev) => (prev === 'setup' ? 'setup' : 'login'));
      }
      return Promise.reject(error);
    });

    const timer = setTimeout(() => {
      checkSession();
    }, 0);

    return () => {
      clearTimeout(timer);
      adminApi.interceptors.response.eject(interceptor);
    };
  }, [checkSession]);

  const handleLoginSuccess = (profile) => {
    setAccount(profile);
    setMode('authenticated');
  };

  const logout = async () => {
    try {
      await logoutAdmin();
    } catch (e) {
      if (e?.response?.status !== 401) throw e;
    } finally {
      setAccount(null);
      setMode('login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        account,
        mode,
        setAccount,
        handleLoginSuccess,
        logout,
        retryConnection: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
