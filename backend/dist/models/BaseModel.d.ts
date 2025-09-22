import { Pool, PoolClient } from 'pg';
export declare abstract class BaseModel {
    protected static pool: Pool;
    protected abstract tableName: string;
    protected query(text: string, params?: any[]): Promise<any>;
    findAll(conditions?: Record<string, any>, orderBy?: string, limit?: number, offset?: number): Promise<any[]>;
    findOne(conditions: Record<string, any>): Promise<any | null>;
    findById(id: string): Promise<any | null>;
    create(data: Record<string, any>): Promise<any>;
    updateById(id: string, data: Record<string, any>): Promise<any | null>;
    deleteById(id: string): Promise<boolean>;
    count(conditions?: Record<string, any>): Promise<number>;
    exists(conditions: Record<string, any>): Promise<boolean>;
    paginate(page?: number, limit?: number, conditions?: Record<string, any>, orderBy?: string): Promise<{
        data: any[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    raw(query: string, params?: any[]): Promise<any>;
    transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T>;
}
//# sourceMappingURL=BaseModel.d.ts.map