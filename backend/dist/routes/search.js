"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/search/institutions - 요양원 검색 및 필터링
router.get('/institutions', (0, errorHandler_1.catchAsync)(async (req, res) => {
    const { query, location, priceMin, priceMax, services, rating, page = 1, limit = 10 } = req.query;
    // TODO: Implement advanced search with filters
    res.status(200).json({
        success: true,
        data: {
            institutions: [
                {
                    id: '1',
                    name: '서울요양원',
                    address: '서울시 강남구 테헤란로 123',
                    distance: '2.5km',
                    rating: 4.5,
                    reviewCount: 128,
                    priceRange: '1500000-2000000',
                    services: ['물리치료', '작업치료'],
                    images: ['image1.jpg'],
                    verified: true,
                    availableSlots: 3
                }
            ],
            filters: {
                locations: ['서울시', '경기도', '인천시'],
                services: ['물리치료', '작업치료', '간호서비스', '재활치료'],
                priceRanges: [
                    { label: '100만원 이하', min: 0, max: 1000000 },
                    { label: '100-200만원', min: 1000000, max: 2000000 }
                ]
            },
            pagination: {
                currentPage: Number(page),
                totalPages: 15,
                totalItems: 145,
                hasNext: true,
                hasPrev: false
            }
        }
    });
}));
// GET /api/search/suggestions - 검색 자동완성
router.get('/suggestions', (0, errorHandler_1.catchAsync)(async (req, res) => {
    const { query } = req.query;
    // TODO: Implement search suggestions
    res.status(200).json({
        success: true,
        data: {
            suggestions: [
                '서울 요양원',
                '서울시 강남구 요양원',
                '서울 물리치료 요양원'
            ]
        }
    });
}));
exports.default = router;
//# sourceMappingURL=search.js.map