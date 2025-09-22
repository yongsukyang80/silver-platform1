"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.UserModel = void 0;
const BaseModel_1 = require("./BaseModel");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class UserModel extends BaseModel_1.BaseModel {
    constructor() {
        super(...arguments);
        this.tableName = 'users';
    }
    // Create user with hashed password
    async createUser(userData) {
        const { password, ...userDataWithoutPassword } = userData;
        const password_hash = await bcryptjs_1.default.hash(password, 12);
        const user = await this.create({
            ...userDataWithoutPassword,
            password_hash,
            email_verified: false,
            phone_verified: false,
            status: 'active'
        });
        // Remove password_hash from response
        const { password_hash: _, ...userResponse } = user;
        return userResponse;
    }
    // Find user by email
    async findByEmail(email) {
        return await this.findOne({ email });
    }
    // Find user by phone
    async findByPhone(phone) {
        return await this.findOne({ phone });
    }
    // Validate password
    async validatePassword(email, password) {
        const user = await this.findByEmail(email);
        if (!user || !user.password_hash) {
            return null;
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return null;
        }
        // Remove password_hash and return user
        const { password_hash, ...userResponse } = user;
        return userResponse;
    }
    // Update password
    async updatePassword(userId, newPassword) {
        const password_hash = await bcryptjs_1.default.hash(newPassword, 12);
        const result = await this.updateById(userId, { password_hash });
        return result !== null;
    }
    // Verify email
    async verifyEmail(userId) {
        const result = await this.updateById(userId, { email_verified: true });
        return result !== null;
    }
    // Verify phone
    async verifyPhone(userId) {
        const result = await this.updateById(userId, { phone_verified: true });
        return result !== null;
    }
    // Update last login
    async updateLastLogin(userId) {
        const result = await this.updateById(userId, { last_login_at: new Date() });
        return result !== null;
    }
    // Get user profile (without sensitive data)
    async getProfile(userId) {
        const user = await this.findById(userId);
        if (!user)
            return null;
        const { password_hash, ...profile } = user;
        return profile;
    }
    // Update user profile
    async updateProfile(userId, profileData) {
        // Remove fields that shouldn't be updated directly
        const { id, email, password_hash, email_verified, phone_verified, created_at, updated_at, last_login_at, ...allowedUpdates } = profileData;
        const updatedUser = await this.updateById(userId, allowedUpdates);
        if (!updatedUser)
            return null;
        const { password_hash: _, ...userResponse } = updatedUser;
        return userResponse;
    }
    // Search users (for admin)
    async searchUsers(query, status, page = 1, limit = 10) {
        let sqlQuery = `
      SELECT id, email, name, phone, status, email_verified, phone_verified, created_at, updated_at, last_login_at
      FROM ${this.tableName}
      WHERE 1=1
    `;
        const params = [];
        let paramIndex = 1;
        if (query) {
            sqlQuery += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
            params.push(`%${query}%`);
            paramIndex++;
        }
        if (status) {
            sqlQuery += ` AND status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }
        sqlQuery += ` ORDER BY created_at DESC`;
        // Get total count
        const countQuery = sqlQuery.replace(/SELECT.*FROM/, 'SELECT COUNT(*) FROM');
        const countResult = await this.query(countQuery, params);
        const totalItems = parseInt(countResult.rows[0].count);
        // Add pagination
        const offset = (page - 1) * limit;
        sqlQuery += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);
        const result = await this.query(sqlQuery, params);
        const totalPages = Math.ceil(totalItems / limit);
        return {
            data: result.rows,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    // Get user statistics
    async getUserStats() {
        const [total, active, verified, recent] = await Promise.all([
            this.count(),
            this.count({ status: 'active' }),
            this.count({ email_verified: true }),
            this.query(`SELECT COUNT(*) FROM ${this.tableName} WHERE created_at > NOW() - INTERVAL '30 days'`).then(result => parseInt(result.rows[0].count))
        ]);
        return {
            totalUsers: total,
            activeUsers: active,
            verifiedUsers: verified,
            recentRegistrations: recent
        };
    }
}
exports.UserModel = UserModel;
// Export singleton instance
exports.User = new UserModel();
//# sourceMappingURL=User.js.map