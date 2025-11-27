import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDatabasePool } from '../config/database';
import { User } from '../models';
import { Logger } from '../utils/logger';

const logger = new Logger('UserRepository');

export class UserRepository {
  async create(user: Omit<User, 'createdAt'>): Promise<User> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      await pool.query<ResultSetHeader>(
        'INSERT INTO users (id, email, username, password_hash) VALUES (?, ?, ?, ?)',
        [user.id, user.email, user.username, user.passwordHash]
      );

      return this.findById(user.id) as Promise<User>;
    });
  }

  async findById(id: string): Promise<User | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (rows.length === 0) return null;
    return this.mapRowToUser(rows[0]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) return null;
    return this.mapRowToUser(rows[0]);
  }

  async findByUsername(username: string): Promise<User | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) return null;
    return this.mapRowToUser(rows[0]);
  }

  private async executeWithRetry<T>(operation: () => Promise<T>, maxAttempts: number = 3): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        logger.warn(`Database operation failed (attempt ${attempt}/${maxAttempts})`, error);

        if (attempt < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }

    throw lastError;
  }

  private mapRowToUser(row: RowDataPacket): User {
    return {
      id: row.id,
      email: row.email,
      username: row.username,
      passwordHash: row.password_hash,
      createdAt: row.created_at
    };
  }
}
