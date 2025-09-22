"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseModel = void 0;
const database_1 = require("../config/database");
class BaseModel {
    // Generic query method
    async query(text, params) {
        const client = await BaseModel.pool.connect();
        try {
            const result = await client.query(text, params);
            return result;
        }
        catch (error) {
            console.error('Database query error:', error);
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Find all records with optional conditions
    async findAll(conditions = {}, orderBy, limit, offset) {
        let query = `SELECT * FROM ${this.tableName}`;
        const params = [];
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
    async findOne(conditions) {
        const records = await this.findAll(conditions, undefined, 1);
        return records.length > 0 ? records[0] : null;
    }
    // Find by ID
    async findById(id) {
        return await this.findOne({ id });
    }
    // Create a new record
    async create(data) {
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
    async updateById(id, data) {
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
    async deleteById(id) {
        const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
        const result = await this.query(query, [id]);
        return result.rowCount > 0;
    }
    // Count records with optional conditions
    async count(conditions = {}) {
        let query = `SELECT COUNT(*) FROM ${this.tableName}`;
        const params = [];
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
    async exists(conditions) {
        const count = await this.count(conditions);
        return count > 0;
    }
    // Paginated search
    async paginate(page = 1, limit = 10, conditions = {}, orderBy) {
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
    async raw(query, params) {
        return await this.query(query, params);
    }
    // Transaction support
    async transaction(callback) {
        const client = await BaseModel.pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
}
exports.BaseModel = BaseModel;
BaseModel.pool = database_1.pool;
//# sourceMappingURL=BaseModel.js.map