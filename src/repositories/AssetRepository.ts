import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDatabasePool } from '../config/database';
import { Asset } from '../models';
import { Logger } from '../utils/logger';

const logger = new Logger('AssetRepository');

export class AssetRepository {
  async create(asset: Omit<Asset, 'createdAt'>): Promise<Asset> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      await pool.query<ResultSetHeader>(
        `INSERT INTO assets (id, microsite_id, file_path, file_type, file_size, checksum)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [asset.id, asset.micrositeId, asset.filePath, asset.fileType, asset.fileSize, asset.checksum]
      );

      return this.findById(asset.id) as Promise<Asset>;
    });
  }

  async findById(id: string): Promise<Asset | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM assets WHERE id = ?',
      [id]
    );

    if (rows.length === 0) return null;
    return this.mapRowToAsset(rows[0]);
  }

  async findByMicrositeId(micrositeId: string): Promise<Asset[]> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM assets WHERE microsite_id = ? ORDER BY created_at DESC',
      [micrositeId]
    );

    return rows.map(row => this.mapRowToAsset(row));
  }

  async delete(id: string): Promise<boolean> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      const [result] = await pool.query<ResultSetHeader>(
        'DELETE FROM assets WHERE id = ?',
        [id]
      );

      return result.affectedRows > 0;
    });
  }

  async deleteByMicrositeId(micrositeId: string): Promise<number> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      const [result] = await pool.query<ResultSetHeader>(
        'DELETE FROM assets WHERE microsite_id = ?',
        [micrositeId]
      );

      return result.affectedRows;
    });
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

  private mapRowToAsset(row: RowDataPacket): Asset {
    return {
      id: row.id,
      micrositeId: row.microsite_id,
      filePath: row.file_path,
      fileType: row.file_type,
      fileSize: row.file_size,
      checksum: row.checksum,
      createdAt: row.created_at
    };
  }
}
