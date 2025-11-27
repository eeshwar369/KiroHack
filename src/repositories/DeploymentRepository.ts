import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { getDatabasePool } from '../config/database';
import { Deployment } from '../models';
import { Logger } from '../utils/logger';

const logger = new Logger('DeploymentRepository');

export class DeploymentRepository {
  async create(deployment: Omit<Deployment, 'deployedAt'>): Promise<Deployment> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      await pool.query<ResultSetHeader>(
        `INSERT INTO deployments (id, microsite_id, provider, deployment_url, status)
         VALUES (?, ?, ?, ?, ?)`,
        [deployment.id, deployment.micrositeId, deployment.provider, deployment.deploymentUrl, deployment.status]
      );

      return this.findById(deployment.id) as Promise<Deployment>;
    });
  }

  async findById(id: string): Promise<Deployment | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM deployments WHERE id = ?',
      [id]
    );

    if (rows.length === 0) return null;
    return this.mapRowToDeployment(rows[0]);
  }

  async findByMicrositeId(micrositeId: string): Promise<Deployment[]> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM deployments WHERE microsite_id = ? ORDER BY deployed_at DESC',
      [micrositeId]
    );

    return rows.map(row => this.mapRowToDeployment(row));
  }

  async updateStatus(id: string, status: Deployment['status']): Promise<Deployment | null> {
    return this.executeWithRetry(async () => {
      const pool = getDatabasePool();
      await pool.query(
        'UPDATE deployments SET status = ? WHERE id = ?',
        [status, id]
      );

      return this.findById(id);
    });
  }

  async getLatestSuccessful(micrositeId: string): Promise<Deployment | null> {
    const pool = getDatabasePool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM deployments 
       WHERE microsite_id = ? AND status = 'success' 
       ORDER BY deployed_at DESC 
       LIMIT 1`,
      [micrositeId]
    );

    if (rows.length === 0) return null;
    return this.mapRowToDeployment(rows[0]);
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

  private mapRowToDeployment(row: RowDataPacket): Deployment {
    return {
      id: row.id,
      micrositeId: row.microsite_id,
      provider: row.provider,
      deploymentUrl: row.deployment_url,
      status: row.status,
      deployedAt: row.deployed_at
    };
  }
}
