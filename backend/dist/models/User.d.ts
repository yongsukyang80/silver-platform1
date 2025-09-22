import { BaseModel } from './BaseModel';
import { User as UserType } from '../types';
export declare class UserModel extends BaseModel {
    protected tableName: string;
    createUser(userData: Partial<UserType> & {
        password: string;
    }): Promise<UserType>;
    findByEmail(email: string): Promise<UserType | null>;
    findByPhone(phone: string): Promise<UserType | null>;
    validatePassword(email: string, password: string): Promise<UserType | null>;
    updatePassword(userId: string, newPassword: string): Promise<boolean>;
    verifyEmail(userId: string): Promise<boolean>;
    verifyPhone(userId: string): Promise<boolean>;
    updateLastLogin(userId: string): Promise<boolean>;
    getProfile(userId: string): Promise<Partial<UserType> | null>;
    updateProfile(userId: string, profileData: Partial<UserType>): Promise<UserType | null>;
    searchUsers(query?: string, status?: string, page?: number, limit?: number): Promise<{
        data: Partial<UserType>[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    getUserStats(): Promise<{
        totalUsers: number;
        activeUsers: number;
        verifiedUsers: number;
        recentRegistrations: number;
    }>;
}
export declare const User: UserModel;
//# sourceMappingURL=User.d.ts.map