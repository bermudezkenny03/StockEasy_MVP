import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../config/database';
import { Product, CreateProductRequest, UpdateProductRequest } from '../types';

type ProductRow = RowDataPacket & {
  id: number;
  code: string;
  name: string;
  category_id: number;
  supplier_id: number | null;
  category: string | null;
  supplier: string | null;
  quantity: number;
  min_stock: number;
  price: number | string;
  created_at?: Date;
  updated_at?: Date;
};

type CatalogNameRow = RowDataPacket & {
  name: string;
};

const productFields = ['name', 'category_id', 'supplier_id', 'quantity', 'min_stock', 'price'] as const;

const productSelect = `
  SELECT
    p.id,
    p.code,
    p.name,
    p.category_id,
    p.supplier_id,
    COALESCE(c.name, '') AS category,
    COALESCE(s.name, '') AS supplier,
    p.quantity,
    p.min_stock,
    p.price,
    p.created_at,
    p.updated_at
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN suppliers s ON s.id = p.supplier_id
`;

function normalizeCode(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildCodePrefix(source: string): string {
  const normalized = normalizeCode(source).replace(/-/g, '');
  return (normalized.slice(0, 3) || 'PRD').padEnd(3, 'X');
}

async function codeExists(code: string): Promise<boolean> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM products WHERE code = ? LIMIT 1',
    [code]
  );

  return rows.length > 0;
}

async function getCategoryName(categoryId: number): Promise<string> {
  const pool = getPool();
  const [rows] = await pool.query<CatalogNameRow[]>(
    'SELECT name FROM categories WHERE id = ? LIMIT 1',
    [categoryId]
  );

  return rows[0]?.name ?? 'Producto';
}

async function generateUniqueProductCode(data: CreateProductRequest): Promise<string> {
  const pool = getPool();
  const categoryName = await getCategoryName(Number(data.category_id));
  const prefix = buildCodePrefix(categoryName || data.name);
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT code FROM products WHERE code LIKE ? ORDER BY id DESC LIMIT 1',
    [`${prefix}-%`]
  );

  const lastCode = rows[0]?.code as string | undefined;
  const lastCodeParts = lastCode ? lastCode.split('-') : [];
  const lastNumber = lastCodeParts.length > 0 ? Number(lastCodeParts[lastCodeParts.length - 1]) : 0;
  let nextNumber = Number.isFinite(lastNumber) ? lastNumber + 1 : 1;
  let code = `${prefix}-${String(nextNumber).padStart(4, '0')}`;

  while (await codeExists(code)) {
    nextNumber += 1;
    code = `${prefix}-${String(nextNumber).padStart(4, '0')}`;
  }

  return code;
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    category_id: Number(row.category_id),
    supplier_id: row.supplier_id === null ? null : Number(row.supplier_id),
    category: row.category ?? '',
    supplier: row.supplier ?? '',
    quantity: Number(row.quantity ?? 0),
    min_stock: Number(row.min_stock ?? 0),
    price: Number(row.price ?? 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const productModel = {
  async getAllProducts(): Promise<Product[]> {
    const pool = getPool();
    const [rows] = await pool.query<ProductRow[]>(`${productSelect} ORDER BY p.id DESC`);
    return rows.map(toProduct);
  },

  async getProductById(id: number): Promise<Product | null> {
    const pool = getPool();
    const [rows] = await pool.query<ProductRow[]>(
      `${productSelect} WHERE p.id = ? LIMIT 1`,
      [id]
    );

    return rows[0] ? toProduct(rows[0]) : null;
  },

  async createProduct(data: CreateProductRequest): Promise<Product> {
    const pool = getPool();
    let result: ResultSetHeader | null = null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = await generateUniqueProductCode(data);

      try {
        [result] = await pool.query<ResultSetHeader>(
          'INSERT INTO products (code, name, category_id, supplier_id, quantity, min_stock, price) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            code,
            data.name,
            Number(data.category_id),
            data.supplier_id ? Number(data.supplier_id) : null,
            Number(data.quantity ?? 0),
            Number(data.min_stock ?? 0),
            Number(data.price ?? 0),
          ]
        );
        break;
      } catch (error) {
        if ((error as { code?: string }).code !== 'ER_DUP_ENTRY' || attempt === 4) {
          throw error;
        }
      }
    }

    if (!result) {
      throw new Error('Product could not be created');
    }

    const created = await this.getProductById(result.insertId);
    if (!created) {
      throw new Error('Product was created but could not be loaded');
    }

    return created;
  },

  async updateProduct(id: number, data: UpdateProductRequest): Promise<Product | null> {
    const pool = getPool();
    const updates: string[] = [];
    const values: Array<string | number | null> = [];

    for (const field of productFields) {
      const value = data[field];
      if (value !== undefined) {
        updates.push(`${field} = ?`);
        if (field === 'supplier_id') {
          values.push(value ? Number(value) : null);
        } else if (field === 'category_id' || field === 'quantity' || field === 'min_stock' || field === 'price') {
          values.push(Number(value));
        } else {
          values.push(value);
        }
      }
    }

    if (updates.length === 0) {
      return this.getProductById(id);
    }

    values.push(id);
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.getProductById(id);
  },

  async deleteProduct(id: number): Promise<boolean> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async deleteAllProducts(): Promise<number> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM products');
    return result.affectedRows;
  },
};
