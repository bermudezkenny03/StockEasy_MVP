import { AuthResponse, UserProfile } from '../types/auth';
import { apiRequest } from './client';

export const authService = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  fetchProfile: (token: string) =>
    apiRequest<UserProfile>('/api/me', { token }),
};
