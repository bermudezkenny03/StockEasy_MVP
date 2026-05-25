import { Supplier, SupplierInput } from '../types';
import { apiRequest } from './client';

export const supplierService = {
  fetchAll: (token: string) =>
    apiRequest<Supplier[]>('/api/suppliers', { token }),

  create: (token: string, payload: SupplierInput) =>
    apiRequest<Supplier>('/api/suppliers', {
      token,
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
