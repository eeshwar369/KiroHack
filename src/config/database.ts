import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  waitForConnections: boolean;
  connectionLimit: number;
  queueLimit: number;
}

const dbConfig: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'phantom_forge',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool: mysql.Pool | null = null;

export async function createDatabasePool(): Promise<mysql.Pool> {
  if (pool) {
    return pool;
  }

  pool = mysql.createPool(dbConfig);
  
  // Test connection
  try {
    const connection = await pool.getConnection();
    console.log('✓ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    throw error;
  }

  return pool;
}

export async function connectWithRetry(maxAttempts: number = 12, intervalMs: number = 5000): Promise<mysql.Pool> {
  let attempts = 0;
  const maxDuration = 60000; // 1 minute
  const startTime = Date.now();

  while (attempts < maxAttempts && (Date.now() - startTime) < maxDuration) {
    try {
      return await createDatabasePool();
    } catch (error) {
      attempts++;
      const elapsed = Date.now() - startTime;
      
      if (elapsed >= maxDuration) {
        throw new Error(`Failed to connect to database after ${maxDuration}ms`);
      }

      console.log(`Database connection attempt ${attempts} failed. Retrying in ${intervalMs}ms...`);
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error(`Failed to connect to database after ${attempts} attempts`);
}

export function getDatabasePool(): mysql.Pool {
  if (!pool) {
    throw new Error('Database pool not initialized. Call createDatabasePool() first.');
  }
  return pool;
}

export async function closeDatabasePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('✓ Database pool closed');
  }
}
