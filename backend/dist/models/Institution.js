"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Institution = exports.InstitutionModel = void 0;
const BaseModel_1 = require("./BaseModel");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class InstitutionModel extends BaseModel_1.BaseModel {
    constructor() {
        super(...arguments);
        this.tableName = 'institutions';
    }
    // Create institution with hashed password
    async createInstitution(institutionData) {
        const { password, ...institutionDataWithoutPassword } = institutionData;
        const password_hash = await bcryptjs_1.default.hash(password, 12);
        const institution = await this.create({
            ...institutionDataWithoutPassword,
            password_hash,
            status: 'pending',
            verified: false,
            featured: false,
            rating: 0.0,
            review_count: 0,
            total_beds: 0,
            available_beds: 0
        });
        // Remove password_hash from response
        const { password_hash: _, ...institutionResponse } = institution;
        return institutionResponse;
    }
    // Find institution by email
    async findByEmail(email) {
        return await this.findOne({ email });
    }
    // Find institution by business number
    async findByBusinessNumber(businessNumber) {
        return await this.findOne({ business_number: businessNumber });
    }
    // Validate password
    async validatePassword(email, password) {
        const institution = await this.findByEmail(email);
        if (!institution || !institution.password_hash) {
            return null;
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, institution.password_hash);
        if (!isPasswordValid) {
            return null;
        }
        // Remove password_hash and return institution
        const { password_hash, ...institutionResponse } = institution;
        return institutionResponse;
    }
    // Get institution with relations
    async getInstitutionWithRelations(institutionId) {
        const query = `
      SELECT 
        i.*,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', s.id,
              'service_name', s.service_name,
              'description', s.description,
              'price', s.price
            )
          ) FILTER (WHERE s.id IS NOT NULL), '[]'
        ) as services,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', f.id,
              'facility_name', f.facility_name,
              'description', f.description
            )
          ) FILTER (WHERE f.id IS NOT NULL), '[]'
        ) as facilities,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', img.id,
              'image_url', img.image_url,
              'image_type', img.image_type,
              'caption', img.caption,
              'display_order', img.display_order
            )
          ) FILTER (WHERE img.id IS NOT NULL), '[]'
        ) as images
      FROM institutions i
      LEFT JOIN institution_services s ON i.id = s.institution_id
      LEFT JOIN institution_facilities f ON i.id = f.institution_id
      LEFT JOIN institution_images img ON i.id = img.institution_id
      WHERE i.id = $1
      GROUP BY i.id
    `;
        const result = await this.query(query, [institutionId]);
        if (result.rows.length === 0)
            return null;
        const institution = result.rows[0];
        const { password_hash, ...institutionResponse } = institution;
        return institutionResponse;
    }
    // Search institutions with filters
    async searchInstitutions(query, filters = {}, page = 1, limit = 10, sortBy = 'rating', sortOrder = 'desc') {
        let sqlQuery = `
      SELECT DISTINCT i.*,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', img.id,
              'image_url', img.image_url,
              'image_type', img.image_type
            )
          ) FILTER (WHERE img.id IS NOT NULL), '[]'
        ) as images
      FROM institutions i
      LEFT JOIN institution_images img ON i.id = img.institution_id
      LEFT JOIN institution_services s ON i.id = s.institution_id
      LEFT JOIN institution_facilities f ON i.id = f.institution_id
      WHERE i.status = 'approved'
    `;
        const params = [];
        let paramIndex = 1;
        // Text search
        if (query) {
            sqlQuery += ` AND (i.name ILIKE $${paramIndex} OR i.address ILIKE $${paramIndex} OR i.description ILIKE $${paramIndex})`;
            params.push(`%${query}%`);
            paramIndex++;
        }
        // Location filter
        if (filters.location) {
            sqlQuery += ` AND i.address ILIKE $${paramIndex}`;
            params.push(`%${filters.location}%`);
            paramIndex++;
        }
        // Price range filter
        if (filters.priceMin !== undefined) {
            sqlQuery += ` AND i.price_range_min >= $${paramIndex}`;
            params.push(filters.priceMin);
            paramIndex++;
        }
        if (filters.priceMax !== undefined) {
            sqlQuery += ` AND i.price_range_max <= $${paramIndex}`;
            params.push(filters.priceMax);
            paramIndex++;
        }
        // Rating filter
        if (filters.rating) {
            sqlQuery += ` AND i.rating >= $${paramIndex}`;
            params.push(filters.rating);
            paramIndex++;
        }
        // Verified filter
        if (filters.verified !== undefined) {
            sqlQuery += ` AND i.verified = $${paramIndex}`;
            params.push(filters.verified);
            paramIndex++;
        }
        // Services filter
        if (filters.services && filters.services.length > 0) {
            sqlQuery += ` AND EXISTS (
        SELECT 1 FROM institution_services serv 
        WHERE serv.institution_id = i.id 
        AND serv.service_name = ANY($${paramIndex})
      )`;
            params.push(filters.services);
            paramIndex++;
        }
        // Facilities filter
        if (filters.facilities && filters.facilities.length > 0) {
            sqlQuery += ` AND EXISTS (
        SELECT 1 FROM institution_facilities fac 
        WHERE fac.institution_id = i.id 
        AND fac.facility_name = ANY($${paramIndex})
      )`;
            params.push(filters.facilities);
            paramIndex++;
        }
        sqlQuery += ` GROUP BY i.id`;
        // Sorting
        const validSortFields = ['rating', 'price_range_min', 'review_count', 'created_at', 'name'];
        if (validSortFields.includes(sortBy)) {
            sqlQuery += ` ORDER BY i.${sortBy} ${sortOrder.toUpperCase()}`;
        }
        else {
            sqlQuery += ` ORDER BY i.rating DESC`;
        }
        // Get total count
        const countQuery = `
      SELECT COUNT(DISTINCT i.id)
      FROM institutions i
      LEFT JOIN institution_services s ON i.id = s.institution_id
      LEFT JOIN institution_facilities f ON i.id = f.institution_id
      WHERE i.status = 'approved'
      ${sqlQuery.substring(sqlQuery.indexOf('AND'), sqlQuery.indexOf('GROUP BY'))}
    `;
        const countResult = await this.query(countQuery, params);
        const totalItems = parseInt(countResult.rows[0].count);
        // Add pagination
        const offset = (page - 1) * limit;
        sqlQuery += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);
        const result = await this.query(sqlQuery, params);
        const totalPages = Math.ceil(totalItems / limit);
        // Remove password_hash from all results
        const data = result.rows.map((institution) => {
            const { password_hash, ...institutionResponse } = institution;
            return institutionResponse;
        });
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
    // Approve institution
    async approveInstitution(institutionId, approvedBy) {
        const result = await this.updateById(institutionId, {
            status: 'approved',
            verified: true,
            approved_at: new Date(),
            approved_by: approvedBy
        });
        return result !== null;
    }
    // Reject institution
    async rejectInstitution(institutionId) {
        const result = await this.updateById(institutionId, { status: 'rejected' });
        return result !== null;
    }
    // Update rating
    async updateRating(institutionId, newRating, reviewCount) {
        const result = await this.updateById(institutionId, {
            rating: newRating,
            review_count: reviewCount
        });
        return result !== null;
    }
    // Get pending institutions for admin
    async getPendingInstitutions(page = 1, limit = 10) {
        return await this.paginate(page, limit, { status: 'pending' }, 'created_at ASC');
    }
    // Get institution statistics
    async getInstitutionStats() {
        const [total, approved, pending] = await Promise.all([
            this.count(),
            this.count({ status: 'approved' }),
            this.count({ status: 'pending' })
        ]);
        const avgRatingResult = await this.query(`SELECT AVG(rating) as avg_rating FROM ${this.tableName} WHERE status = 'approved' AND review_count > 0`);
        const averageRating = parseFloat(avgRatingResult.rows[0].avg_rating || '0');
        return {
            totalInstitutions: total,
            approvedInstitutions: approved,
            pendingInstitutions: pending,
            averageRating: Math.round(averageRating * 10) / 10
        };
    }
    // Add service to institution
    async addService(institutionId, serviceData) {
        const service = await this.query('INSERT INTO institution_services (institution_id, service_name, description, price) VALUES ($1, $2, $3, $4) RETURNING *', [institutionId, serviceData.service_name, serviceData.description, serviceData.price]);
        return service.rows[0];
    }
    // Add facility to institution
    async addFacility(institutionId, facilityData) {
        const facility = await this.query('INSERT INTO institution_facilities (institution_id, facility_name, description) VALUES ($1, $2, $3) RETURNING *', [institutionId, facilityData.facility_name, facilityData.description]);
        return facility.rows[0];
    }
    // Add image to institution
    async addImage(institutionId, imageData) {
        const image = await this.query('INSERT INTO institution_images (institution_id, image_url, image_type, caption, display_order) VALUES ($1, $2, $3, $4, $5) RETURNING *', [institutionId, imageData.image_url, imageData.image_type, imageData.caption, imageData.display_order]);
        return image.rows[0];
    }
}
exports.InstitutionModel = InstitutionModel;
// Export singleton instance
exports.Institution = new InstitutionModel();
//# sourceMappingURL=Institution.js.map