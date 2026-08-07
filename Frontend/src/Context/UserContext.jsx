import React, { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../Api/auth.js';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    authApi
      .currentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const run = async (action) => {
    setError(null);
    try {
      setUser(await action());
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const login = (email, password) => run(() => authApi.login(email, password));
  const signUp = (details) => run(() => authApi.signUp(details));

  const logout = async () => {
    await authApi.logout().catch(() => {});
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    error,
    login,
    signUp,
    logout,
    clearError: () => setError(null),
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used inside a UserProvider');
  return context;
};

export default UserContext;
