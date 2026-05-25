import { Router, Request, Response } from 'express';
import { movementModel } from '../models/movementModel';
import { CreateMovementRequest, Movement, MovementType } from '../types';

type ErrorBody = {
  error: string;
  message: string;
};

const allowedTypes: MovementType[] = ['entrada', 'salida', 'ajuste'];
const router = Router();

function errorBody(message: string): ErrorBody {
  return { error: message, message };
}

router.get('/', async (_req: Request, res: Response<Movement[] | ErrorBody>) => {
  try {
    const movements = await movementModel.getAllMovements();
    return res.json(movements);
  } catch (error) {
    console.error('Get movements error:', error);
    return res.status(500).json(errorBody('Failed to fetch movements'));
  }
});

router.post(
  '/',
  async (req: Request<never, never, CreateMovementRequest>, res: Response<Movement | ErrorBody>) => {
    try {
      if (!req.userId) {
        return res.status(401).json(errorBody('Unauthorized'));
      }

      const { product_id, type, quantity, note } = req.body;

      if (!product_id || !type || quantity === undefined) {
        return res.status(400).json(errorBody('Product, type and quantity are required'));
      }

      if (!allowedTypes.includes(type)) {
        return res.status(400).json(errorBody('Type must be entrada, salida or ajuste'));
      }

      if (Number(quantity) <= 0) {
        return res.status(400).json(errorBody('Quantity must be greater than zero'));
      }

      const movement = await movementModel.createMovementWithStockUpdate(req.userId, {
        product_id: Number(product_id),
        type,
        quantity: Number(quantity),
        note: note || '',
      });

      return res.status(201).json(movement);
    } catch (error) {
      console.error('Create movement error:', error);

      if (error instanceof Error && error.message === 'product not found') {
        return res.status(404).json(errorBody('Product not found'));
      }

      if (error instanceof Error && error.message === 'resulting quantity cannot be negative') {
        return res.status(400).json(errorBody('Insufficient stock for salida'));
      }

      return res.status(500).json(errorBody('Failed to create movement'));
    }
  }
);

router.delete('/', async (_req: Request, res: Response<{ success: boolean; count: number } | ErrorBody>) => {
  try {
    const count = await movementModel.deleteAllMovements();
    return res.json({ success: true, count });
  } catch (error) {
    console.error('Delete all movements error:', error);
    return res.status(500).json(errorBody('Failed to delete movements'));
  }
});

export default router;
