import { useCallback, useEffect, useState } from 'react';
import { productService } from '../api';
import { Product, ProductInput, ProductPatch } from '../types';
import { useAuth } from './useAuth';

export const useProducts = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await productService.fetchAll(token);
      setProducts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching products');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const createProduct = async (payload: ProductInput) => {
    if (!token) throw new Error('Not authenticated');
    const product = await productService.create(token, payload);
    setProducts((current) => [...current, product]);
    return product;
  };

  const updateProduct = async (id: number, payload: ProductPatch) => {
    if (!token) throw new Error('Not authenticated');
    const updated = await productService.update(token, id, payload);
    setProducts((current) => current.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deleteProduct = async (id: number) => {
    if (!token) throw new Error('Not authenticated');
    await productService.delete(token, id);
    setProducts((current) => current.filter((p) => p.id !== id));
  };

  const clearAll = async () => {
    if (!token) throw new Error('Not authenticated');
    await productService.clearAll(token);
    setProducts([]);
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    clearAll,
  };
};
