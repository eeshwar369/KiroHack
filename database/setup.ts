import { connectWithRetry, closeDatabasePool } from '../src/config/database';
import { runMigrations } from './migrate';
import { seedDatabase } from './seed';

async function setup() {
  try {
    console.log('=== PhantomForge Database Setup ===\n');
    
    // Connect to database
    await connectWithRetry();
    
    // Run migrations
    await runMigrations();
    
    // Seed database (optional)
    const shouldSeed = process.argv.includes('--seed');
    if (shouldSeed) {
      await seedDatabase();
    }
    
    console.log('\n=== Setup Complete ===');
    
    await closeDatabasePool();
    process.exit(0);
  } catch (error) {
    console.error('\n=== Setup Failed ===');
    console.error(error);
    process.exit(1);
  }
}

setup();
