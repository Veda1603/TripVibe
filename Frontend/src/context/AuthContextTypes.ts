import type { AuthResponse, UserProfile } from '../types/tripvibe';

export interface AuthContextType {
  user: UserProfile | null;
  login: (authResponse: AuthResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
}