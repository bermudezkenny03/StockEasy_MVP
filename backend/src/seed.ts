import { closeDatabase, initializeDatabase } from './config/database';
import { config } from './config/environment';
import { seedCatalogs } from './services/seedCatalogs';
import { seedAdminUser } from './services/seedAdminUser';

async function main(): Promise<void> {
  await initializeDatabase();
  await seedAdminUser(config.seedAdmin.email, config.seedAdmin.password, config.seedAdmin.name);
  await seedCatalogs();
}

main()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
