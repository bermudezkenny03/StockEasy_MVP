import { initializeDatabase, closeDatabase } from './config/database';
import { config } from './config/environment';
import { seedAdminUser } from './services/seedAdminUser';

async function main(): Promise<void> {
  await initializeDatabase();
  await seedAdminUser(config.seedAdmin.email, config.seedAdmin.password, config.seedAdmin.name);
}

main()
  .catch((error) => {
    console.error('Failed to seed admin user:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
