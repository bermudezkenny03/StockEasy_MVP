import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { initializeDatabase, closeDatabase } from './config/database';
import { config } from './config/environment';
import { requireAuth } from './middleware/auth';
import { seedCatalogs } from './services/seedCatalogs';
import { seedAdminUser } from './services/seedAdminUser';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import movementRoutes from './routes/movements';
import categoryRoutes from './routes/categories';
import supplierRoutes from './routes/suppliers';

const app: Express = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/status', (_req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/me', requireAuth, (req: Request, res: Response) => {
  res.json({ id: req.userId, email: req.userEmail });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', requireAuth, categoryRoutes);
app.use('/api/suppliers', requireAuth, supplierRoutes);
app.use('/api/products', requireAuth, productRoutes);
app.use('/api/movements', requireAuth, movementRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', message: 'Internal server error' });
});

function listenOnPort(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const server = app.listen(port);

    server.once('listening', () => {
      console.log(`[ok] Server running on http://localhost:${port}`);
      console.log(`[ok] Environment: ${config.env}`);
      resolve();
    });

    server.once('error', (error: NodeJS.ErrnoException) => {
      reject(error);
    });
  });
}

async function startServer(): Promise<void> {
  try {
    await initializeDatabase();
    await seedAdminUser(config.seedAdmin.email, config.seedAdmin.password, config.seedAdmin.name);
    await seedCatalogs();

    for (const port of config.fallbackPorts) {
      try {
        await listenOnPort(port);
        return;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') {
          throw error;
        }

        if (port === config.fallbackPorts[config.fallbackPorts.length - 1]) {
          throw new Error('Failed to start server on any configured port');
        }

        console.log(`Port ${port} is in use; trying ${port + 1}...`);
      }
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    await closeDatabase();
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await closeDatabase();
  process.exit(0);
});

void startServer();
