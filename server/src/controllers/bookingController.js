import Booking from '../models/Booking.js';
import Car from '../models/Car.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const calculateDays = (pickupDate, returnDate) => Math.ceil((returnDate - pickupDate) / DAY_MS);

const recomputeCarAvailability = async (carId) => {
  const now = new Date();
  const active = await Booking.findOne({
    carId,
    status: { $in: ['pending', 'confirmed'] },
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
    status: { $in: ['pending', 'confirmed'] },
    pickupDate: { $lt: returnDate },
    returnDate: { $gt: pickupDate },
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
    status: 'confirmed',
  });

  await recomputeCarAvailability(carId);

  const populated = await Booking.findById(booking._id)
    .populate('carId', 'brand model image location pricePerDay category')
    .populate('userId', 'name email');

  res.status(201).json({
    success: true,
    message: 'Booking confirmed',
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

export const getAdminBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({})
    .populate('carId', 'brand model location pricePerDay')
    .populate('userId', 'name email')
    .sort('-createdAt');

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

  booking.status = req.body.status;
  await booking.save();

  await recomputeCarAvailability(booking.carId);

  res.status(200).json({
    success: true,
    message: 'Booking status updated',
    data: booking,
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
