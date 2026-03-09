import Car from '../models/Car.js';
import Booking from '../models/Booking.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';

const canManageCar = (user) => {
  if (!user) return false;
  return user.role === ROLES.ADMIN;
};

export const getCars = asyncHandler(async (req, res) => {
  const {
    location,
    category,
    fuelType,
    transmission,
    seats,
    minPrice,
    maxPrice,
    isAvailable,
    page = 1,
    limit = 9,
    sort = '-createdAt',
  } = req.query;

  const filter = {};

  if (location) filter.location = { $regex: location, $options: 'i' };
  if (category) filter.category = { $regex: category, $options: 'i' };
  if (fuelType) filter.fuelType = { $regex: fuelType, $options: 'i' };
  if (transmission) filter.transmission = { $regex: transmission, $options: 'i' };
  if (seats) filter.seats = Number(seats);
  if (typeof isAvailable !== 'undefined') filter.isAvailable = isAvailable === 'true';

  if (minPrice || maxPrice) {
    filter.pricePerDay = {};
    if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
  }

  const currentPage = Number(page);
  const perPage = Number(limit);

  const [cars, total] = await Promise.all([
    Car.find(filter)
      .sort(sort)
      .skip((currentPage - 1) * perPage)
      .limit(perPage),
    Car.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: cars,
    pagination: {
      page: currentPage,
      limit: perPage,
      total,
      totalPages: Math.ceil(total / perPage),
    },
  });
});

export const getCarById = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  res.status(200).json({
    success: true,
    data: car,
  });
});

export const createCar = asyncHandler(async (req, res) => {
  const car = await Car.create({
    brand: req.body.brand,
    model: req.body.model,
    category: req.body.category,
    pricePerDay: Number(req.body.pricePerDay),
    seats: Number(req.body.seats),
    fuelType: req.body.fuelType,
    transmission: req.body.transmission,
    location: req.body.location,
    description: req.body.description || '',
    image: req.body.image,
    isAvailable: typeof req.body.isAvailable === 'undefined' ? true : req.body.isAvailable === 'true' || req.body.isAvailable === true,
  });

  res.status(201).json({
    success: true,
    message: 'Car added successfully',
    data: car,
  });
});

export const updateCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  if (!canManageCar(req.user)) {
    throw new ApiError(403, 'You are not allowed to update this car');
  }

  const updates = {
    brand: req.body.brand,
    model: req.body.model,
    category: req.body.category,
    fuelType: req.body.fuelType,
    transmission: req.body.transmission,
    location: req.body.location,
    image: req.body.image,
    description: req.body.description,
  };

  if (typeof req.body.pricePerDay !== 'undefined') updates.pricePerDay = Number(req.body.pricePerDay);
  if (typeof req.body.seats !== 'undefined') updates.seats = Number(req.body.seats);
  if (typeof req.body.isAvailable !== 'undefined') updates.isAvailable = req.body.isAvailable === 'true' || req.body.isAvailable === true;

  Object.keys(updates).forEach((key) => {
    if (typeof updates[key] === 'undefined') delete updates[key];
  });

  const updatedCar = await Car.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Car updated successfully',
    data: updatedCar,
  });
});

export const deleteCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  if (!canManageCar(req.user)) {
    throw new ApiError(403, 'You are not allowed to delete this car');
  }

  const activeBooking = await Booking.findOne({
    carId: car._id,
    status: { $in: ['pending', 'confirmed'] },
    returnDate: { $gte: new Date() },
  });

  if (activeBooking) {
    throw new ApiError(409, 'Cannot delete car with active or upcoming bookings');
  }

  await car.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Car deleted successfully',
  });
});

export const toggleCarAvailability = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    throw new ApiError(404, 'Car not found');
  }

  if (!canManageCar(req.user)) {
    throw new ApiError(403, 'You are not allowed to update this car');
  }

  car.isAvailable = !car.isAvailable;
  await car.save();

  res.status(200).json({
    success: true,
    message: 'Car availability updated',
    data: car,
  });
});
