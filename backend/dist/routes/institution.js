"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/institutions - 요양원 목록 조회
router.get('/', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement get institutions list with filters
    res.status(200).json({
        success: true,
        data: {
            institutions: [
                {
                    id: '1',
                    name: '서울요양원',
                    address: '서울시 강남구 테헤란로 123',
                    phone: '02-1234-5678',
                    rating: 4.5,
                    priceRange: '1000000-2000000',
                    services: ['물리치료', '작업치료', '간호서비스'],
                    images: ['image1.jpg', 'image2.jpg'],
                    verified: true
                }
            ],
            pagination: {
                currentPage: 1,
                totalPages: 10,
                totalItems: 100
            }
        }
    });
}));
// GET /api/institutions/:id - 특정 요양원 상세 정보
router.get('/:id', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement get institution details
    res.status(200).json({
        success: true,
        data: {
            institution: {
                id: req.params.id,
                name: '서울요양원',
                address: '서울시 강남구 테헤란로 123',
                phone: '02-1234-5678',
                email: 'info@seoul-nursing.com',
                description: '최고의 케어 서비스를 제공하는 요양원입니다.',
                rating: 4.5,
                reviewCount: 128,
                priceRange: '1000000-2000000',
                services: ['물리치료', '작업치료', '간호서비스'],
                facilities: ['개인실', '2인실', '휠체어 접근가능', '주차장'],
                images: ['image1.jpg', 'image2.jpg'],
                verified: true,
                availableSlots: 5
            }
        }
    });
}));
exports.default = router;
//# sourceMappingURL=institution.js.map