import { Router, Request, Response } from 'express';
import { QueryError } from 'mysql2';
import { productModel } from '../models/productModel';
import { CreateProductRequest, Product, UpdateProductRequest } from '../types';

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

function validateProductPayload(body: Partial<CreateProductRequest>, partial = false): string | null {
  const { name, category_id, supplier_id, quantity, min_stock, price } = body;

  if (!partial && (!name || !category_id)) {
    return 'Name and category are required';
  }

  if (name !== undefined && String(name).trim() === '') {
    return 'Name is required';
  }

  if (category_id !== undefined && (!Number.isFinite(Number(category_id)) || Number(category_id) <= 0)) {
    return 'Valid category is required';
  }

  if (supplier_id !== undefined && supplier_id !== null && (!Number.isFinite(Number(supplier_id)) || Number(supplier_id) <= 0)) {
    return 'Valid supplier is required';
  }

  if (quantity !== undefined && Number(quantity) < 0) {
    return 'Quantity must be zero or positive';
  }

  if (min_stock !== undefined && Number(min_stock) < 0) {
    return 'Minimum stock must be zero or positive';
  }

  if (price !== undefined && Number(price) < 0) {
    return 'Price must be zero or positive';
  }

  return null;
}

router.get('/', async (_req: Request, res: Response<Product[] | ErrorBody>) => {
  try {
    const products = await productModel.getAllProducts();
    return res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json(errorBody('Failed to fetch products'));
  }
});

router.get('/:id', async (req: Request<{ id: string }>, res: Response<Product | ErrorBody>) => {
  try {
    const product = await productModel.getProductById(Number(req.params.id));

    if (!product) {
      return res.status(404).json(errorBody('Product not found'));
    }

    return res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    return res.status(500).json(errorBody('Failed to fetch product'));
  }
});

router.post(
  '/',
  async (req: Request<never, never, CreateProductRequest>, res: Response<Product | ErrorBody>) => {
    try {
      const validationError = validateProductPayload(req.body);
      if (validationError) {
        return res.status(400).json(errorBody(validationError));
      }

      const product = await productModel.createProduct(req.body);
      return res.status(201).json(product);
    } catch (error) {
      console.error('Create product error:', error);
      if (isDuplicateEntry(error)) {
        return res.status(409).json(errorBody('Product already exists'));
      }

      return res.status(500).json(errorBody('Failed to create product'));
    }
  }
);

router.put(
  '/:id',
  async (
    req: Request<{ id: string }, never, UpdateProductRequest>,
    res: Response<Product | ErrorBody>
  ) => {
    try {
      const validationError = validateProductPayload(req.body, true);
      if (validationError) {
        return res.status(400).json(errorBody(validationError));
      }

      const updated = await productModel.updateProduct(Number(req.params.id), req.body);

      if (!updated) {
        return res.status(404).json(errorBody('Product not found'));
      }

      return res.json(updated);
    } catch (error) {
      console.error('Update product error:', error);
      if (isDuplicateEntry(error)) {
        return res.status(409).json(errorBody('Product already exists'));
      }

      return res.status(500).json(errorBody('Failed to update product'));
    }
  }
);

router.delete('/:id', async (req: Request<{ id: string }>, res: Response<{ success: boolean } | ErrorBody>) => {
  try {
    const success = await productModel.deleteProduct(Number(req.params.id));

    if (!success) {
      return res.status(404).json(errorBody('Product not found'));
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json(errorBody('Failed to delete product'));
  }
});

router.delete('/', async (_req: Request, res: Response<{ success: boolean; count: number } | ErrorBody>) => {
  try {
    const count = await productModel.deleteAllProducts();
    return res.json({ success: true, count });
  } catch (error) {
    console.error('Delete all products error:', error);
    return res.status(500).json(errorBody('Failed to delete products'));
  }
});

export default router;
