import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDatabasePool } from '../config/database';
import { Microsite } from '../models';
import { Logger } from '../utils/logger';

const logger = new Logger('MicrositeRepository');

export class MicrositeRepository {
  async create(microsite: Omit<Microsite, 'createdAt' | 'updatedAt'>): Promise<Microsite> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO microsites (id, user_id, theme, prompt, status, bundle_path, preview_url, deployment_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [microsite.id, microsite.userId, microsite.theme, microsite.prompt, microsite.status,
         microsite.bundlePath || null, microsite.previewUrl || null, microsite.deploymentUrl || null]
      );

      return this.findById(microsite.id) as Promise<Microsite>;
    });
  }

  async findById(id: string): Promise<Microsite | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM microsites WHERE id = ?',
      [id]
    );

    if (rows.length === 0) return null;
    return this.mapRowToMicrosite(rows[0]);
  }

  async findByUserId(userId: string, page: number = 1, pageSize: number = 12): Promise<{ microsites: Microsite[], total: number }> {
    const pool = getDatabasePool();
    const offset = (page - 1) * pageSize;

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM microsites WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, pageSize, offset]
    );

    const [countRows] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) as total FROM microsites WHERE user_id = ?',
      [userId]
    );

    return {
      microsites: rows.map(row => this.mapRowToMicrosite(row)),
      total: countRows[0].total
    };
  }

  async update(id: string, updates: Partial<Microsite>): Promise<Microsite | null> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          const snakeKey = this.camelToSnake(key);
          fields.push(`${snakeKey} = ?`);
          values.push(value);
        }
      });

      if (fields.length === 0) return this.findById(id);

      values.push(id);
      await pool.query(
        `UPDATE microsites SET ${fields.join(', ')} WHERE id = ?`,
        values
      );

      return this.findById(id);
    });
  }

  async delete(id: string): Promise<boolean> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      const [result] = await pool.query<ResultSetHeader>(
        'DELETE FROM microsites WHERE id = ?',
        [id]
      );

      return result.affectedRows > 0;
    });
  }

  async search(userId: string, query: string, theme?: string, dateFrom?: Date): Promise<Microsite[]> {
    const pool = getDatabasePool();
    let sql = 'SELECT * FROM microsites WHERE user_id = ? AND prompt LIKE ?';
    const params: any[] = [userId, `%${query}%`];

    if (theme) {
      sql += ' AND theme = ?';
      params.push(theme);
    }

    if (dateFrom) {
      sql += ' AND created_at >= ?';
      params.push(dateFrom);
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return rows.map(row => this.mapRowToMicrosite(row));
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

  private mapRowToMicrosite(row: RowDataPacket): Microsite {
    return {
      id: row.id,
      userId: row.user_id,
      theme: row.theme,
      prompt: row.prompt,
      status: row.status,
      bundlePath: row.bundle_path,
      previewUrl: row.preview_url,
      deploymentUrl: row.deployment_url,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}
