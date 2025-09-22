import { Router, Request, Response } from 'express';
import { catchAsync } from '../middleware/errorHandler';

const router = Router();

// POST /api/bookings - 예약 생성
router.post('/', catchAsync(async (req: Request, res: Response) => {
  // TODO: Implement booking creation
  res.status(201).json({
    success: true,
    message: '예약이 생성되었습니다',
    data: {
      booking: {
        id: '1',
        institutionId: req.body.institutionId,
        userId: '1',
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        status: 'pending',
        totalAmount: 1500000,
        createdAt: new Date().toISOString()
      }
    }
  });
}));

// GET /api/bookings - 사용자 예약 목록
router.get('/', catchAsync(async (req: Request, res: Response) => {
  // TODO: Implement get user bookings
  res.status(200).json({
    success: true,
    data: {
      bookings: [
        {
          id: '1',
          institution: {
            id: '1',
            name: '서울요양원',
            address: '서울시 강남구'
          },
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          status: 'confirmed',
          totalAmount: 1500000
        }
      ]
    }
  });
}));

export default router;
