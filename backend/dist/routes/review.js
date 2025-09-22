"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// POST /api/reviews - 후기 작성
router.post('/', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement review creation
    res.status(201).json({
        success: true,
        message: '후기가 작성되었습니다',
        data: {
            review: {
                id: '1',
                institutionId: req.body.institutionId,
                userId: '1',
                rating: req.body.rating,
                content: req.body.content,
                createdAt: new Date().toISOString()
            }
        }
    });
}));
// GET /api/reviews/institution/:institutionId - 기관 후기 목록
router.get('/institution/:institutionId', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement get institution reviews
    res.status(200).json({
        success: true,
        data: {
            reviews: [
                {
                    id: '1',
                    user: {
                        name: '홍길동',
                        initial: '홍*동'
                    },
                    rating: 5,
                    content: '정말 좋은 서비스였습니다.',
                    createdAt: '2024-01-15T10:00:00Z',
                    institutionReply: {
                        content: '감사합니다. 앞으로도 최선을 다하겠습니다.',
                        createdAt: '2024-01-16T09:00:00Z'
                    }
                }
            ],
            averageRating: 4.5,
            totalReviews: 128
        }
    });
}));
exports.default = router;
//# sourceMappingURL=review.js.map