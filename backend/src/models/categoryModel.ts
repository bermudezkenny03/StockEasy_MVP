import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../config/database';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../types';

type CategoryRow = RowDataPacket & Category;

export const categoryModel = {
  async getAllCategories(): Promise<Category[]> {
    const pool = getPool();
    const [rows] = await pool.query<CategoryRow[]>(
      'SELECT id, name, description, created_at FROM categories ORDER BY name ASC'
    );

    return rows;
  },

  async getCategoryById(id: number): Promise<Category | null> {
    const pool = getPool();
    const [rows] = await pool.query<CategoryRow[]>(
      'SELECT id, name, description, created_at FROM categories WHERE id = ? LIMIT 1',
      [id]
    );

    return rows[0] ?? null;
  },

  async createCategory(data: CreateCategoryRequest): Promise<Category> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [data.name.trim(), data.description?.trim() || null]
    );

    const created = await this.getCategoryById(result.insertId);
    if (!created) {
      throw new Error('Category was created but could not be loaded');
    }

    return created;
  },

  async updateCategory(id: number, data: UpdateCategoryRequest): Promise<Category | null> {
    const pool = getPool();
    const updates: string[] = [];
    const values: Array<string | null | number> = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name.trim());
    }

    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description?.trim() || null);
    }

    if (updates.length === 0) {
      return this.getCategoryById(id);
    }

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.getCategoryById(id);
  },

  async deleteCategory(id: number): Promise<boolean> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
