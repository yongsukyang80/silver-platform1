"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/admin/institutions/pending - 승인 대기 기관 목록
router.get('/institutions/pending', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement get pending institutions
    res.status(200).json({
        success: true,
        data: {
            institutions: [
                {
                    id: '1',
                    name: '부산요양원',
                    email: 'busan@nursing.com',
                    businessNumber: '123-45-67890',
                    status: 'pending',
                    submittedAt: '2024-01-15T10:00:00Z'
                }
            ]
        }
    });
}));
// PUT /api/admin/institutions/:id/approve - 기관 승인
router.put('/institutions/:id/approve', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement institution approval
    res.status(200).json({
        success: true,
        message: '기관이 승인되었습니다'
    });
}));
// GET /api/admin/stats - 관리자 통계
router.get('/stats', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement admin statistics
    res.status(200).json({
        success: true,
        data: {
            totalUsers: 1250,
            totalInstitutions: 85,
            totalBookings: 342,
            monthlyRevenue: 125000000,
            pendingApprovals: 5
        }
    });
}));
exports.default = router;
//# sourceMappingURL=admin.js.map