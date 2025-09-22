import { Pool, PoolClient } from 'pg';
import { pool } from '../config/database';

export abstract class BaseModel {
  protected static pool: Pool = pool;
  protected abstract tableName: string;

  // Generic query method
  protected async query(text: string, params?: any[]): Promise<any> {
    const client: PoolClient = await BaseModel.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Find all records with optional conditions
  public async findAll(
    conditions: Record<string, any> = {},
    orderBy?: string,
    limit?: number,
    offset?: number
  ): Promise<any[]> {
    let query = `SELECT * FROM ${this.tableName}`;
    const params: any[] = [];
    let paramIndex = 1;

    // Add WHERE conditions
    if (Object.keys(conditions).length > 0) {
      const whereConditions = Object.keys(conditions).map(key => {
        params.push(conditions[key]);
        return `${key} = $${paramIndex++}`;
      });
      query += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    // Add ORDER BY
    if (orderBy) {
      query += ` ORDER BY ${orderBy}`;
    }

    // Add LIMIT and OFFSET
    if (limit) {
      query += ` LIMIT $${paramIndex++}`;
      params.push(limit);
    }
    if (offset) {
      query += ` OFFSET $${paramIndex++}`;
      params.push(offset);
    }

    const result = await this.query(query, params);
    return result.rows;
  }

  // Find one record by conditions
  public async findOne(conditions: Record<string, any>): Promise<any | null> {
    const records = await this.findAll(conditions, undefined, 1);
    return records.length > 0 ? records[0] : null;
  }

  // Find by ID
  public async findById(id: string): Promise<any | null> {
    return await this.findOne({ id });
  }

  // Create a new record
  public async create(data: Record<string, any>): Promise<any> {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');
    
    const query = `
      INSERT INTO ${this.tableName} (${keys.join(', ')})
      VALUES (${placeholders})
      RETURNING *
    `;

    const result = await this.query(query, values);
    return result.rows[0];
  }

  // Update record by ID
  public async updateById(id: string, data: Record<string, any>): Promise<any | null> {
    const keys = Object.keys(data);
    const values = Object.values(data);
    
    if (keys.length === 0) {
      throw new Error('No data provided for update');
    }

    const setClause = keys.map((key, index) => `${key} = $${index + 2}`).join(', ');
    
    const query = `
      UPDATE ${this.tableName}
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const result = await this.query(query, [id, ...values]);
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  // Delete record by ID
  public async deleteById(id: string): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    const result = await this.query(query, [id]);
    return result.rowCount > 0;
  }

  // Count records with optional conditions
  public async count(conditions: Record<string, any> = {}): Promise<number> {
    let query = `SELECT COUNT(*) FROM ${this.tableName}`;
    const params: any[] = [];
    let paramIndex = 1;

    if (Object.keys(conditions).length > 0) {
      const whereConditions = Object.keys(conditions).map(key => {
        params.push(conditions[key]);
        return `${key} = $${paramIndex++}`;
      });
      query += ` WHERE ${whereConditions.join(' AND ')}`;
    }

    const result = await this.query(query, params);
    return parseInt(result.rows[0].count);
  }

  // Check if record exists
  public async exists(conditions: Record<string, any>): Promise<boolean> {
    const count = await this.count(conditions);
    return count > 0;
  }

  // Paginated search
  public async paginate(
    page: number = 1,
    limit: number = 10,
    conditions: Record<string, any> = {},
    orderBy?: string
  ): Promise<{
    data: any[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const offset = (page - 1) * limit;
    const data = await this.findAll(conditions, orderBy, limit, offset);
    const totalItems = await this.count(conditions);
    const totalPages = Math.ceil(totalItems / limit);

    return {
      data,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  // Execute raw SQL
  public async raw(query: string, params?: any[]): Promise<any> {
    return await this.query(query, params);
  }

  // Transaction support
  public async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await BaseModel.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
