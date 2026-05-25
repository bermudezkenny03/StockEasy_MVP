import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from '../config/database';
import { User, UserProfile } from '../types';

type UserRow = RowDataPacket & User;

type CreateUserData = {
  email: string;
  password_hash: string;
  name?: string | null;
};

export const userModel = {
  async findByEmail(email: string): Promise<User | null> {
    const pool = getPool();
    const [rows] = await pool.query<UserRow[]>(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    return rows[0] ?? null;
  },

  async createUser(data: CreateUserData): Promise<UserProfile> {
    const pool = getPool();
    const name = data.name?.trim() || 'Administrador';
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
      [data.email, data.password_hash, name]
    );

    return {
      id: result.insertId,
      email: data.email,
      name,
    };
  },
};
