import { Router } from 'express';
import {
  approveBooking,
  cancelBooking,
  createBooking,
  getCarBookings,
  getAdminBookings,
  getUserBookings,
  processBookingPayment,
  rejectBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { ROLES } from '../constants/roles.js';
import {
  approveRejectBookingValidator,
  createBookingValidator,
  deleteBookingValidator,
  getCarBookingsValidator,
  processBookingPaymentValidator,
  updateBookingStatusValidator,
} from '../validators/bookingValidator.js';

const router = Router();

router.get('/car/:carId', getCarBookingsValidator, validate, getCarBookings);
router.post('/', protect, authorize(ROLES.USER, ROLES.ADMIN), createBookingValidator, validate, createBooking);
router.get('/user', protect, authorize(ROLES.USER, ROLES.ADMIN), getUserBookings);
router.get('/admin', protect, authorize(ROLES.ADMIN), getAdminBookings);
router.put('/:id/pay', protect, authorize(ROLES.USER, ROLES.ADMIN), processBookingPaymentValidator, validate, processBookingPayment);
router.put('/:id/approve', protect, authorize(ROLES.ADMIN), approveRejectBookingValidator, validate, approveBooking);
router.put('/:id/reject', protect, authorize(ROLES.ADMIN), approveRejectBookingValidator, validate, rejectBooking);
router.patch('/:id/status', protect, authorize(ROLES.ADMIN), updateBookingStatusValidator, validate, updateBookingStatus);
router.delete('/:id', protect, deleteBookingValidator, validate, cancelBooking);

export default router;
