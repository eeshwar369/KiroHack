import fs from 'fs';
import path from 'path';
import { getDatabasePool } from '../src/config/database';

async function runMigrations() {
  const pool = getDatabasePool();
  const migrationsDir = path.join(__dirname, 'migrations');
  
  try {
    const files = fs.readdirSync(migrationsDir).sort();
    
    console.log('Running database migrations...\n');
    
    for (const file of files) {
      if (file.endsWith('.sql')) {
        console.log(`Executing: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await pool.query(sql);
        console.log(`✓ ${file} completed\n`);
      }
    }
    
    console.log('✓ All migrations completed successfully');
  } catch (error) {
    console.error('✗ Migration failed:', error);
    throw error;
  }
}

export { runMigrations };
