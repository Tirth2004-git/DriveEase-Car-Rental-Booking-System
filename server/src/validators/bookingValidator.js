import { body, param } from 'express-validator';

export const createBookingValidator = [
  body('carId').isMongoId().withMessage('Valid carId is required'),
  body('pickupDate').isISO8601().withMessage('pickupDate must be ISO date format'),
  body('returnDate').isISO8601().withMessage('returnDate must be ISO date format'),
];

export const updateBookingStatusValidator = [
  param('id').isMongoId().withMessage('Valid booking id is required'),
  body('status').isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid booking status'),
];

export const approveRejectBookingValidator = [
  param('id').isMongoId().withMessage('Valid booking id is required'),
];

export const processBookingPaymentValidator = [
  param('id').isMongoId().withMessage('Valid booking id is required'),
];

export const getCarBookingsValidator = [
  param('carId').isMongoId().withMessage('Valid carId is required'),
];

export const deleteBookingValidator = [
  param('id').isMongoId().withMessage('Valid booking id is required'),
];
