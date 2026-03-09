import { body, query } from 'express-validator';

export const createCarValidator = [
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('pricePerDay').isFloat({ gt: 0 }).withMessage('pricePerDay must be greater than 0'),
  body('seats').isInt({ gt: 0 }).withMessage('seats must be greater than 0'),
  body('fuelType').trim().notEmpty().withMessage('Fuel type is required'),
  body('transmission').trim().notEmpty().withMessage('Transmission is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('image').trim().notEmpty().withMessage('Image path is required'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable must be boolean'),
  body('description').optional().isString().isLength({ max: 2000 }).withMessage('Description can be max 2000 chars'),
];

export const updateCarValidator = [
  body('brand').optional().trim().notEmpty().withMessage('Brand cannot be empty'),
  body('model').optional().trim().notEmpty().withMessage('Model cannot be empty'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('pricePerDay').optional().isFloat({ gt: 0 }).withMessage('pricePerDay must be greater than 0'),
  body('seats').optional().isInt({ gt: 0 }).withMessage('seats must be greater than 0'),
  body('fuelType').optional().trim().notEmpty().withMessage('fuelType cannot be empty'),
  body('transmission').optional().trim().notEmpty().withMessage('transmission cannot be empty'),
  body('location').optional().trim().notEmpty().withMessage('location cannot be empty'),
  body('image').optional().trim().notEmpty().withMessage('image cannot be empty'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable must be boolean'),
  body('description').optional().isString().isLength({ max: 2000 }).withMessage('Description can be max 2000 chars'),
];

export const getCarsQueryValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be >= 0'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be >= 0'),
  query('seats').optional().isInt({ min: 1 }).withMessage('seats must be >= 1'),
  query('isAvailable').optional().isBoolean().withMessage('isAvailable must be boolean'),
];
