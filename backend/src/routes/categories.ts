import { Router, Request, Response } from 'express';
import { QueryError } from 'mysql2';
import { categoryModel } from '../models/categoryModel';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../types';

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

router.get('/', async (_req: Request, res: Response<Category[] | ErrorBody>) => {
  try {
    const categories = await categoryModel.getAllCategories();
    return res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json(errorBody('Failed to fetch categories'));
  }
});

router.post('/', async (req: Request<never, never, CreateCategoryRequest>, res: Response<Category | ErrorBody>) => {
  try {
    if (!req.body.name?.trim()) {
      return res.status(400).json(errorBody('Category name is required'));
    }

    const category = await categoryModel.createCategory(req.body);
    return res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    if (isDuplicateEntry(error)) {
      return res.status(409).json(errorBody('Category already exists'));
    }

    return res.status(500).json(errorBody('Failed to create category'));
  }
});

router.put(
  '/:id',
  async (req: Request<{ id: string }, never, UpdateCategoryRequest>, res: Response<Category | ErrorBody>) => {
    try {
      if (req.body.name !== undefined && !req.body.name.trim()) {
        return res.status(400).json(errorBody('Category name is required'));
      }

      const updated = await categoryModel.updateCategory(Number(req.params.id), req.body);

      if (!updated) {
        return res.status(404).json(errorBody('Category not found'));
      }

      return res.json(updated);
    } catch (error) {
      console.error('Update category error:', error);
      if (isDuplicateEntry(error)) {
        return res.status(409).json(errorBody('Category already exists'));
      }

      return res.status(500).json(errorBody('Failed to update category'));
    }
  }
);

router.delete('/:id', async (req: Request<{ id: string }>, res: Response<{ success: boolean } | ErrorBody>) => {
  try {
    const success = await categoryModel.deleteCategory(Number(req.params.id));

    if (!success) {
      return res.status(404).json(errorBody('Category not found'));
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(400).json(errorBody('Category cannot be deleted while products use it'));
  }
});

export default router;
