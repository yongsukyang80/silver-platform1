import { BaseModel } from './BaseModel';
import { Institution as InstitutionType, InstitutionService, InstitutionFacility, InstitutionImage, SearchFilters } from '../types';
export declare class InstitutionModel extends BaseModel {
    protected tableName: string;
    createInstitution(institutionData: Partial<InstitutionType> & {
        password: string;
    }): Promise<InstitutionType>;
    findByEmail(email: string): Promise<InstitutionType | null>;
    findByBusinessNumber(businessNumber: string): Promise<InstitutionType | null>;
    validatePassword(email: string, password: string): Promise<InstitutionType | null>;
    getInstitutionWithRelations(institutionId: string): Promise<InstitutionType | null>;
    searchInstitutions(query?: string, filters?: SearchFilters, page?: number, limit?: number, sortBy?: string, sortOrder?: 'asc' | 'desc'): Promise<{
        data: InstitutionType[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    approveInstitution(institutionId: string, approvedBy: string): Promise<boolean>;
    rejectInstitution(institutionId: string): Promise<boolean>;
    updateRating(institutionId: string, newRating: number, reviewCount: number): Promise<boolean>;
    getPendingInstitutions(page?: number, limit?: number): Promise<{
        data: Partial<InstitutionType>[];
        pagination: {
            currentPage: number;
            totalPages: number;
            totalItems: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    getInstitutionStats(): Promise<{
        totalInstitutions: number;
        approvedInstitutions: number;
        pendingInstitutions: number;
        averageRating: number;
    }>;
    addService(institutionId: string, serviceData: Omit<InstitutionService, 'id' | 'institution_id' | 'created_at'>): Promise<InstitutionService>;
    addFacility(institutionId: string, facilityData: Omit<InstitutionFacility, 'id' | 'institution_id' | 'created_at'>): Promise<InstitutionFacility>;
    addImage(institutionId: string, imageData: Omit<InstitutionImage, 'id' | 'institution_id' | 'created_at'>): Promise<InstitutionImage>;
}
export declare const Institution: InstitutionModel;
//# sourceMappingURL=Institution.d.ts.map