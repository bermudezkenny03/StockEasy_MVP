import { Category, CategoryInput } from '../types';
import { apiRequest } from './client';

export const categoryService = {
  fetchAll: (token: string) =>
    apiRequest<Category[]>('/api/categories', { token }),

  create: (token: string, payload: CategoryInput) =>
    apiRequest<Category>('/api/categories', {
      token,
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
