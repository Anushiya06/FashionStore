import React, { createContext, useState, useEffect } from 'react';
import { login as apiLogin, signup as apiSignup, getProfile } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const userData = await getProfile();
          setUser(userData);
        } catch (error) {
          console.error('Failed to fetch user profile', error);
          setUser(null);
          setToken('');
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password, role = 'user') => {
    const data = await apiLogin({ email, password, role });
    setToken(data.token);
    localStorage.setItem('token', data.token);
    const userData = await getProfile();
    setUser(userData);
  };

  const signup = async (userData) => {
    const data = await apiSignup(userData);
    // After successful signup, log the user in
    await login(userData.email, userData.password, userData.role || 'user');
    return data;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ token, user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
