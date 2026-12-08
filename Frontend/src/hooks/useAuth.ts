import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.ts';

import type { AuthContextType } from '../context/AuthContextTypes';

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};