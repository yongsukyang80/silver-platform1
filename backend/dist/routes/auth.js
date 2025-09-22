"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
// POST /api/auth/register
router.post('/register', [
    (0, express_validator_1.body)('email').isEmail().withMessage('올바른 이메일을 입력해주세요'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('비밀번호는 최소 6자 이상이어야 합니다'),
    (0, express_validator_1.body)('name').notEmpty().withMessage('이름을 입력해주세요'),
    (0, express_validator_1.body)('phone').notEmpty().withMessage('전화번호를 입력해주세요'),
], (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement user registration
    res.status(201).json({
        success: true,
        message: '회원가입이 완료되었습니다',
        data: {
            user: {
                id: '1',
                email: req.body.email,
                name: req.body.name,
                role: 'user'
            }
        }
    });
}));
// POST /api/auth/login
router.post('/login', [
    (0, express_validator_1.body)('email').isEmail().withMessage('올바른 이메일을 입력해주세요'),
    (0, express_validator_1.body)('password').notEmpty().withMessage('비밀번호를 입력해주세요'),
], (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement user login
    res.status(200).json({
        success: true,
        message: '로그인 성공',
        data: {
            user: {
                id: '1',
                email: req.body.email,
                role: 'user'
            },
            accessToken: 'dummy-token',
            refreshToken: 'dummy-refresh-token'
        }
    });
}));
// POST /api/auth/institution/register
router.post('/institution/register', [
    (0, express_validator_1.body)('email').isEmail().withMessage('올바른 이메일을 입력해주세요'),
    (0, express_validator_1.body)('password').isLength({ min: 6 }).withMessage('비밀번호는 최소 6자 이상이어야 합니다'),
    (0, express_validator_1.body)('institutionName').notEmpty().withMessage('기관명을 입력해주세요'),
    (0, express_validator_1.body)('businessNumber').notEmpty().withMessage('사업자등록번호를 입력해주세요'),
    (0, express_validator_1.body)('address').notEmpty().withMessage('주소를 입력해주세요'),
    (0, express_validator_1.body)('phone').notEmpty().withMessage('전화번호를 입력해주세요'),
], (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement institution registration
    res.status(201).json({
        success: true,
        message: '기관 등록 신청이 완료되었습니다. 승인 후 이용 가능합니다.',
        data: {
            institution: {
                id: '1',
                email: req.body.email,
                name: req.body.institutionName,
                status: 'pending'
            }
        }
    });
}));
// POST /api/auth/refresh
router.post('/refresh', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement token refresh
    res.status(200).json({
        success: true,
        data: {
            accessToken: 'new-dummy-token'
        }
    });
}));
// POST /api/auth/logout
router.post('/logout', (0, errorHandler_1.catchAsync)(async (req, res) => {
    // TODO: Implement logout (blacklist token)
    res.status(200).json({
        success: true,
        message: '로그아웃 되었습니다'
    });
}));
exports.default = router;
//# sourceMappingURL=auth.js.map