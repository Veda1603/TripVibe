import { useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import type { AuthResponse, UserProfile } from '../types/tripvibe';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('tripvibe_user');
    return saved ? (JSON.parse(saved) as UserProfile) : null;
  });

  const login = (authResponse: AuthResponse) => {
    localStorage.setItem('tripvibe_token', authResponse.token);

    const userData: UserProfile = {
      userId: authResponse.userId,
      name: authResponse.name,
      email: authResponse.email,
      role: authResponse.role,
    };

    localStorage.setItem('tripvibe_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('tripvibe_token');
    localStorage.removeItem('tripvibe_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};