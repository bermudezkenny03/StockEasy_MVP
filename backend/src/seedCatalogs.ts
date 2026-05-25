import { closeDatabase, initializeDatabase } from './config/database';
import { seedCatalogs } from './services/seedCatalogs';

async function main(): Promise<void> {
  await initializeDatabase();
  await seedCatalogs();
}

main()
  .catch((error) => {
    console.error('Failed to seed catalogs:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
