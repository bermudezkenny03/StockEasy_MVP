import { useCallback, useEffect, useState } from 'react';
import { movementService } from '../api';
import { Movement, MovementInput } from '../types';
import { useAuth } from './useAuth';

export const useMovements = () => {
  const { token } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMovements = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await movementService.fetchAll(token);
      setMovements(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching movements');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMovements();
  }, [fetchMovements]);

  const createMovement = async (payload: MovementInput) => {
    if (!token) throw new Error('Not authenticated');
    const movement = await movementService.create(token, payload);
    setMovements((current) => [movement, ...current]);
    return movement;
  };

  const clearAll = async () => {
    if (!token) throw new Error('Not authenticated');
    await movementService.clearAll(token);
    setMovements([]);
  };

  return {
    movements,
    loading,
    error,
    fetchMovements,
    createMovement,
    clearAll,
  };
};
