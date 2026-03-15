import Booking from '../models/Booking.js';
import Car from '../models/Car.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const calculateDays = (pickupDate, returnDate) => Math.floor((returnDate - pickupDate) / DAY_MS) + 1;

const hasConfirmedOverlap = async ({ carId, pickupDate, returnDate, excludeBookingId }) => {
  const filter = {
    carId,
    status: 'confirmed',
    pickupDate: { $lte: returnDate },
    returnDate: { $gte: pickupDate },
  };

  if (excludeBookingId) {
    filter._id = { $ne: excludeBookingId };
  }

  const conflict = await Booking.findOne(filter);
  return Boolean(conflict);
};

const recomputeCarAvailability = async (carId) => {
  const now = new Date();
  const active = await Booking.findOne({
    carId,
    status: 'confirmed',
    pickupDate: { $lte: now },
    returnDate: { $gte: now },
  });

  await Car.findByIdAndUpdate(carId, { isAvailable: !active });
};

export const createBooking = asyncHandler(async (req, res) => {
  const { carId, pickupDate: pickupRaw, returnDate: returnRaw } = req.body;
  const pickupDate = new Date(pickupRaw);
  const returnDate = new Date(returnRaw);

  if (Number.isNaN(pickupDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new ApiError(400, 'Invalid booking dates');
  }

  if (pickupDate >= returnDate) {
    throw new ApiError(400, 'returnDate must be later than pickupDate');
  }

  const car = await Car.findById(carId);
  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  const hasConflict = await Booking.findOne({
    carId,
    status: 'confirmed',
    pickupDate: { $lte: returnDate },
    returnDate: { $gte: pickupDate },
  });

  if (hasConflict) {
    throw new ApiError(409, 'Car is already booked for selected dates');
  }

  const totalDays = calculateDays(pickupDate, returnDate);
  if (totalDays <= 0) {
    throw new ApiError(400, 'Booking duration must be at least one day');
  }

  const totalPrice = totalDays * car.pricePerDay;

  const booking = await Booking.create({
    userId: req.user._id,
    carId,
    pickupDate,
    returnDate,
    totalPrice,
    status: 'pending',
    paymentStatus: 'pending',
  });

  const populated = await Booking.findById(booking._id)
    .populate('carId', 'brand model image location pricePerDay category')
    .populate('userId', 'name email');

  res.status(201).json({
    success: true,
    message: 'Booking created. Complete payment to confirm your booking',
    data: populated,
  });
});

export const getUserBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id })
    .populate('carId', 'brand model image location pricePerDay category transmission fuelType seats')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const getCarBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({
    carId: req.params.carId,
    status: 'confirmed',
  })
    .select('pickupDate returnDate')
    .sort({ pickupDate: 1 });

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const getAdminBookings = asyncHandler(async (req, res) => {
  const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
  const allowedPaymentStatuses = ['pending', 'paid', 'failed'];
  const filter = {};

  if (req.query.status) {
    if (!allowedStatuses.includes(req.query.status)) {
      throw new ApiError(400, 'Invalid booking status filter');
    }

    filter.status = req.query.status;
  }

  if (req.query.paymentStatus) {
    if (!allowedPaymentStatuses.includes(req.query.paymentStatus)) {
      throw new ApiError(400, 'Invalid booking paymentStatus filter');
    }

    filter.paymentStatus = req.query.paymentStatus;
  }

  if (process.env.NODE_ENV !== 'production' && req.query.debug === 'true') {
    const debugCount = await Booking.countDocuments(filter);
    console.log('[AdminBookings] filter:', filter, 'count:', debugCount);
  }

  const bookings = await Booking.find(filter)
    .populate('carId', 'brand model image location pricePerDay category transmission fuelType seats')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (req.body.status === 'confirmed') {
    if (booking.paymentStatus !== 'paid') {
      throw new ApiError(400, 'Booking cannot be confirmed before payment is completed');
    }

    if (booking.status === 'cancelled') {
      throw new ApiError(400, 'Cancelled booking cannot be approved');
    }

    const hasConflict = await hasConfirmedOverlap({
      carId: booking.carId,
      pickupDate: booking.pickupDate,
      returnDate: booking.returnDate,
      excludeBookingId: booking._id,
    });

    if (hasConflict) {
      throw new ApiError(409, 'Car already has a confirmed booking for these dates');
    }
  }

  booking.status = req.body.status;
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  res.status(200).json({
    success: true,
    message: 'Booking status updated',
    data: booking,
  });
});

export const approveBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (booking.paymentStatus !== 'paid') {
    throw new ApiError(400, 'Booking cannot be approved before payment is completed');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled booking cannot be approved');
  }

  if (booking.status === 'confirmed') {
    const populatedBooking = await Booking.findById(booking._id)
      .populate('carId', 'brand model location pricePerDay')
      .populate('userId', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Booking is already confirmed',
      data: populatedBooking,
    });
  }

  const hasConflict = await hasConfirmedOverlap({
    carId: booking.carId,
    pickupDate: booking.pickupDate,
    returnDate: booking.returnDate,
    excludeBookingId: booking._id,
  });

  if (hasConflict) {
    throw new ApiError(409, 'Car already has a confirmed booking for these dates');
  }

  booking.status = 'confirmed';
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  const populatedBooking = await Booking.findById(booking._id)
    .populate('carId', 'brand model location pricePerDay')
    .populate('userId', 'name email');

  res.status(200).json({
    success: true,
    message: 'Booking approved successfully',
    data: populatedBooking,
  });
});

export const processBookingPayment = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isOwner = booking.userId.toString() === req.user._id.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'You are not allowed to process payment for this booking');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled booking cannot be paid');
  }

  if (booking.paymentStatus === 'paid') {
    const paidBooking = await Booking.findById(booking._id)
      .populate('carId', 'brand model image location pricePerDay category')
      .populate('userId', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Payment already completed for this booking',
      data: paidBooking,
    });
  }

  const hasConflict = await hasConfirmedOverlap({
    carId: booking.carId,
    pickupDate: booking.pickupDate,
    returnDate: booking.returnDate,
    excludeBookingId: booking._id,
  });

  if (hasConflict) {
    booking.paymentStatus = 'failed';
    booking.status = 'cancelled';
    await booking.save();

    throw new ApiError(409, 'Payment failed because this car has just been booked for the selected dates');
  }

  booking.paymentStatus = 'paid';
  booking.status = 'confirmed';
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  const paidBooking = await Booking.findById(booking._id)
    .populate('carId', 'brand model image location pricePerDay category')
    .populate('userId', 'name email');

  res.status(200).json({
    success: true,
    message: 'Payment processed successfully. Booking is now confirmed',
    data: paidBooking,
  });
});

export const rejectBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Booking is already cancelled');
  }

  if (booking.status === 'confirmed') {
    throw new ApiError(400, 'Confirmed booking cannot be rejected. Cancel it instead');
  }

  booking.status = 'cancelled';
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  const populatedBooking = await Booking.findById(booking._id)
    .populate('carId', 'brand model location pricePerDay')
    .populate('userId', 'name email');

  res.status(200).json({
    success: true,
    message: 'Booking rejected successfully',
    data: populatedBooking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isAdmin = req.user.role === ROLES.ADMIN;
  const isOwner = booking.userId.toString() === req.user._id.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, 'You are not allowed to cancel this booking');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Booking is already cancelled');
  }

  booking.status = 'cancelled';
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data: booking,
  });
});
