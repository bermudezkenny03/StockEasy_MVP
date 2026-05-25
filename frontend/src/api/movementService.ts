import { Movement, MovementInput } from '../types/movement';
import { apiRequest } from './client';

export const movementService = {
  fetchAll: (token: string) =>
    apiRequest<Movement[]>('/api/movements', { token }),

  create: (token: string, payload: MovementInput) =>
    apiRequest<Movement>('/api/movements', {
      token,
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  clearAll: (token: string) =>
    apiRequest<{ success: boolean; count: number }>('/api/movements', {
      token,
      method: 'DELETE',
    }),
};
