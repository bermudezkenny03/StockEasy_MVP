import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../config/database';
import { CreateSupplierRequest, Supplier, UpdateSupplierRequest } from '../types';

type SupplierRow = RowDataPacket & Supplier;

export const supplierModel = {
  async getAllSuppliers(): Promise<Supplier[]> {
    const pool = getPool();
    const [rows] = await pool.query<SupplierRow[]>(
      'SELECT id, name, contact_name, phone, email, created_at FROM suppliers ORDER BY name ASC'
    );

    return rows;
  },

  async getSupplierById(id: number): Promise<Supplier | null> {
    const pool = getPool();
    const [rows] = await pool.query<SupplierRow[]>(
      'SELECT id, name, contact_name, phone, email, created_at FROM suppliers WHERE id = ? LIMIT 1',
      [id]
    );

    return rows[0] ?? null;
  },

  async createSupplier(data: CreateSupplierRequest): Promise<Supplier> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO suppliers (name, contact_name, phone, email) VALUES (?, ?, ?, ?)',
      [
        data.name.trim(),
        data.contact_name?.trim() || null,
        data.phone?.trim() || null,
        data.email?.trim() || null,
      ]
    );

    const created = await this.getSupplierById(result.insertId);
    if (!created) {
      throw new Error('Supplier was created but could not be loaded');
    }

    return created;
  },

  async updateSupplier(id: number, data: UpdateSupplierRequest): Promise<Supplier | null> {
    const pool = getPool();
    const updates: string[] = [];
    const values: Array<string | null | number> = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name.trim());
    }

    if (data.contact_name !== undefined) {
      updates.push('contact_name = ?');
      values.push(data.contact_name?.trim() || null);
    }

    if (data.phone !== undefined) {
      updates.push('phone = ?');
      values.push(data.phone?.trim() || null);
    }

    if (data.email !== undefined) {
      updates.push('email = ?');
      values.push(data.email?.trim() || null);
    }

    if (updates.length === 0) {
      return this.getSupplierById(id);
    }

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE suppliers SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.getSupplierById(id);
  },

  async deleteSupplier(id: number): Promise<boolean> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM suppliers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
