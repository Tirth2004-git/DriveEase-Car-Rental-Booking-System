import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getAdminBookings,
  getUserBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { ROLES } from '../constants/roles.js';
import { createBookingValidator, deleteBookingValidator, updateBookingStatusValidator } from '../validators/bookingValidator.js';

const router = Router();

router.post('/', protect, authorize(ROLES.USER, ROLES.ADMIN), createBookingValidator, validate, createBooking);
router.get('/user', protect, authorize(ROLES.USER, ROLES.ADMIN), getUserBookings);
router.get('/admin', protect, authorize(ROLES.ADMIN), getAdminBookings);
router.patch('/:id/status', protect, authorize(ROLES.ADMIN), updateBookingStatusValidator, validate, updateBookingStatus);
router.delete('/:id', protect, deleteBookingValidator, validate, cancelBooking);

export default router;
