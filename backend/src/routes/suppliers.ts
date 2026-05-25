import { Router, Request, Response } from 'express';
import { QueryError } from 'mysql2';
import { supplierModel } from '../models/supplierModel';
import { CreateSupplierRequest, Supplier, UpdateSupplierRequest } from '../types';

type ErrorBody = {
  error: string;
  message: string;
};

const router = Router();

function errorBody(message: string): ErrorBody {
  return { error: message, message };
}

function isDuplicateEntry(error: unknown): boolean {
  return Boolean((error as QueryError).code === 'ER_DUP_ENTRY');
}

router.get('/', async (_req: Request, res: Response<Supplier[] | ErrorBody>) => {
  try {
    const suppliers = await supplierModel.getAllSuppliers();
    return res.json(suppliers);
  } catch (error) {
    console.error('Get suppliers error:', error);
    return res.status(500).json(errorBody('Failed to fetch suppliers'));
  }
});

router.post('/', async (req: Request<never, never, CreateSupplierRequest>, res: Response<Supplier | ErrorBody>) => {
  try {
    if (!req.body.name?.trim()) {
      return res.status(400).json(errorBody('Supplier name is required'));
    }

    const supplier = await supplierModel.createSupplier(req.body);
    return res.status(201).json(supplier);
  } catch (error) {
    console.error('Create supplier error:', error);
    if (isDuplicateEntry(error)) {
      return res.status(409).json(errorBody('Supplier already exists'));
    }

    return res.status(500).json(errorBody('Failed to create supplier'));
  }
});

router.put(
  '/:id',
  async (req: Request<{ id: string }, never, UpdateSupplierRequest>, res: Response<Supplier | ErrorBody>) => {
    try {
      if (req.body.name !== undefined && !req.body.name.trim()) {
        return res.status(400).json(errorBody('Supplier name is required'));
      }

      const updated = await supplierModel.updateSupplier(Number(req.params.id), req.body);

      if (!updated) {
        return res.status(404).json(errorBody('Supplier not found'));
      }

      return res.json(updated);
    } catch (error) {
      console.error('Update supplier error:', error);
      if (isDuplicateEntry(error)) {
        return res.status(409).json(errorBody('Supplier already exists'));
      }

      return res.status(500).json(errorBody('Failed to update supplier'));
    }
  }
);

router.delete('/:id', async (req: Request<{ id: string }>, res: Response<{ success: boolean } | ErrorBody>) => {
  try {
    const success = await supplierModel.deleteSupplier(Number(req.params.id));

    if (!success) {
      return res.status(404).json(errorBody('Supplier not found'));
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Delete supplier error:', error);
    return res.status(400).json(errorBody('Supplier cannot be deleted while products use it'));
  }
});

export default router;
