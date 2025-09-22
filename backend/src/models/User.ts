import { BaseModel } from './BaseModel';
import { User as UserType } from '../types';
import bcrypt from 'bcryptjs';

export class UserModel extends BaseModel {
  protected tableName = 'users';

  // Create user with hashed password
  public async createUser(userData: Partial<UserType> & { password: string }): Promise<UserType> {
    const { password, ...userDataWithoutPassword } = userData;
    const password_hash = await bcrypt.hash(password, 12);
    
    const user = await this.create({
      ...userDataWithoutPassword,
      password_hash,
      email_verified: false,
      phone_verified: false,
      status: 'active'
    });

    // Remove password_hash from response
    const { password_hash: _, ...userResponse } = user;
    return userResponse as UserType;
  }

  // Find user by email
  public async findByEmail(email: string): Promise<UserType | null> {
    return await this.findOne({ email });
  }

  // Find user by phone
  public async findByPhone(phone: string): Promise<UserType | null> {
    return await this.findOne({ phone });
  }

  // Validate password
  public async validatePassword(email: string, password: string): Promise<UserType | null> {
    const user = await this.findByEmail(email);
    
    if (!user || !user.password_hash) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return null;
    }

    // Remove password_hash and return user
    const { password_hash, ...userResponse } = user;
    return userResponse as UserType;
  }

  // Update password
  public async updatePassword(userId: string, newPassword: string): Promise<boolean> {
    const password_hash = await bcrypt.hash(newPassword, 12);
    const result = await this.updateById(userId, { password_hash });
    return result !== null;
  }

  // Verify email
  public async verifyEmail(userId: string): Promise<boolean> {
    const result = await this.updateById(userId, { email_verified: true });
    return result !== null;
  }

  // Verify phone
  public async verifyPhone(userId: string): Promise<boolean> {
    const result = await this.updateById(userId, { phone_verified: true });
    return result !== null;
  }

  // Update last login
  public async updateLastLogin(userId: string): Promise<boolean> {
    const result = await this.updateById(userId, { last_login_at: new Date() });
    return result !== null;
  }

  // Get user profile (without sensitive data)
  public async getProfile(userId: string): Promise<Partial<UserType> | null> {
    const user = await this.findById(userId);
    if (!user) return null;

    const { password_hash, ...profile } = user;
    return profile;
  }

  // Update user profile
  public async updateProfile(
    userId: string, 
    profileData: Partial<UserType>
  ): Promise<UserType | null> {
    // Remove fields that shouldn't be updated directly
    const { 
      id, 
      email, 
      password_hash, 
      email_verified, 
      phone_verified, 
      created_at, 
      updated_at,
      last_login_at,
      ...allowedUpdates 
    } = profileData as any;

    const updatedUser = await this.updateById(userId, allowedUpdates);
    if (!updatedUser) return null;

    const { password_hash: _, ...userResponse } = updatedUser;
    return userResponse as UserType;
  }

  // Search users (for admin)
  public async searchUsers(
    query?: string,
    status?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: Partial<UserType>[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    let sqlQuery = `
      SELECT id, email, name, phone, status, email_verified, phone_verified, created_at, updated_at, last_login_at
      FROM ${this.tableName}
      WHERE 1=1
    `;
    const params: any[] = [];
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
  public async getUserStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    verifiedUsers: number;
    recentRegistrations: number;
  }> {
    const [total, active, verified, recent] = await Promise.all([
      this.count(),
      this.count({ status: 'active' }),
      this.count({ email_verified: true }),
      this.query(
        `SELECT COUNT(*) FROM ${this.tableName} WHERE created_at > NOW() - INTERVAL '30 days'`
      ).then(result => parseInt(result.rows[0].count))
    ]);

    return {
      totalUsers: total,
      activeUsers: active,
      verifiedUsers: verified,
      recentRegistrations: recent
    };
  }
}

// Export singleton instance
export const User = new UserModel();
