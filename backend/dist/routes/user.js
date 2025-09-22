"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// GET /api/users/profile
router.get('/profile', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement get user profile
    res.status(200).json({
        success: true,
        data: {
            user: {
                id: '1',
                email: 'user@example.com',
                name: '홍길동',
                phone: '010-1234-5678',
                role: 'user',
                createdAt: new Date().toISOString()
            }
        }
    });
}));
// PUT /api/users/profile
router.put('/profile', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement update user profile
    res.status(200).json({
        success: true,
        message: '프로필이 업데이트되었습니다',
        data: {
            user: {
                id: '1',
                email: 'user@example.com',
                name: req.body.name || '홍길동',
                phone: req.body.phone || '010-1234-5678',
                role: 'user'
            }
        }
    });
}));
exports.default = router;
//# sourceMappingURL=user.js.map