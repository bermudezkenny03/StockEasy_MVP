import { Product, ProductInput, ProductPatch } from '../types/product';
import { apiRequest } from './client';

export const productService = {
  fetchAll: (token: string) =>
    apiRequest<Product[]>('/api/products', { token }),

  create: (token: string, payload: ProductInput) =>
    apiRequest<Product>('/api/products', {
      token,
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (token: string, id: number, payload: ProductPatch) =>
    apiRequest<Product>(`/api/products/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (token: string, id: number) =>
    apiRequest<{ success: boolean }>(`/api/products/${id}`, {
      token,
      method: 'DELETE',
    }),

  clearAll: (token: string) =>
    apiRequest<{ success: boolean; count: number }>('/api/products', {
      token,
      method: 'DELETE',
    }),
};
