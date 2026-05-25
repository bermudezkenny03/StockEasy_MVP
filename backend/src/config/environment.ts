import dotenv from 'dotenv';

dotenv.config();

const port = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

export const config = {
  env: process.env.NODE_ENV || 'development',
  port,
  
  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: Number.parseInt(process.env.DB_PORT || '3306', 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'stockeasy',
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    expiresIn: '24h',
  },
  
  // Seed Admin
  seedAdmin: {
    email: process.env.SEED_EMAIL || 'admin@stockeasy.com',
    password: process.env.SEED_PASS || '123456',
    name: process.env.SEED_NAME || 'Administrador',
  },

  // Ports for fallback
  fallbackPorts: [port, port + 1, port + 2, port + 3],
};

export default config;
