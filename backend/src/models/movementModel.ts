import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../config/database';
import { Movement, CreateMovementRequest, MovementType } from '../types';

type MovementRow = RowDataPacket & {
  id: number;
  product_id: number;
  user_id: number | null;
  type: MovementType;
  quantity: number;
  note: string | null;
  date: Date;
  created_at: Date;
  product_name: string | null;
  user_email: string | null;
};

type ProductQuantityRow = RowDataPacket & {
  id: number;
  name: string;
  quantity: number;
};

const movementSelect = `
  SELECT
    m.id,
    m.product_id,
    m.user_id,
    m.type,
    m.quantity,
    m.note,
    m.date,
    m.date AS created_at,
    p.name AS product_name,
    u.email AS user_email
  FROM movements m
  JOIN products p ON p.id = m.product_id
  LEFT JOIN users u ON u.id = m.user_id
`;

function toMovement(row: MovementRow): Movement {
  return {
    id: row.id,
    product_id: row.product_id,
    user_id: row.user_id,
    type: row.type,
    quantity: Number(row.quantity),
    note: row.note ?? '',
    date: row.date,
    created_at: row.created_at,
    product_name: row.product_name ?? '',
    user_email: row.user_email,
  };
}

export const movementModel = {
  async getAllMovements(limit = 200): Promise<Movement[]> {
    const pool = getPool();
    const [rows] = await pool.query<MovementRow[]>(
      `${movementSelect} ORDER BY m.date DESC LIMIT ?`,
      [limit]
    );

    return rows.map(toMovement);
  },

  async createMovementWithStockUpdate(
    userId: number,
    data: CreateMovementRequest
  ): Promise<Movement> {
    const pool = getPool();
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [products] = await connection.query<ProductQuantityRow[]>(
        'SELECT id, name, quantity FROM products WHERE id = ? LIMIT 1 FOR UPDATE',
        [data.product_id]
      );
      const product = products[0];

      if (!product) {
        throw new Error('product not found');
      }

      let newQuantity = Number(product.quantity);
      if (data.type === 'entrada') {
        newQuantity += Number(data.quantity);
      } else if (data.type === 'salida') {
        newQuantity -= Number(data.quantity);
      } else {
        newQuantity = Number(data.quantity);
      }

      if (newQuantity < 0) {
        throw new Error('resulting quantity cannot be negative');
      }

      await connection.query<ResultSetHeader>(
        'UPDATE products SET quantity = ? WHERE id = ?',
        [newQuantity, data.product_id]
      );

      const [result] = await connection.query<ResultSetHeader>(
        'INSERT INTO movements (product_id, user_id, type, quantity, note) VALUES (?, ?, ?, ?, ?)',
        [data.product_id, userId, data.type, Number(data.quantity), data.note ?? null]
      );

      const [movements] = await connection.query<MovementRow[]>(
        `${movementSelect} WHERE m.id = ? LIMIT 1`,
        [result.insertId]
      );
      const movement = movements[0];

      if (!movement) {
        throw new Error('Movement was created but could not be loaded');
      }

      await connection.commit();
      return toMovement(movement);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async deleteAllMovements(): Promise<number> {
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM movements');
    return result.affectedRows;
  },
};
