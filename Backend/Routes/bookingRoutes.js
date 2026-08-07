import { Router } from 'express';
import {
  listBookings,
  getBooking,
  createBooking,
  cancelBooking,
} from '../controllers/bookingControllers.js';
import { checkAuth } from '../Middlewares/CheckAuth.js';

const router = Router();

router.use(checkAuth);

router.get('/', listBookings);
router.post('/', createBooking);
router.get('/:id', getBooking);
router.patch('/:id/cancel', cancelBooking);

export default router;
