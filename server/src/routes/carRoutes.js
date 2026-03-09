import { Router } from 'express';
import {
  createCar,
  deleteCar,
  getCarById,
  getCars,
  toggleCarAvailability,
  updateCar,
} from '../controllers/carController.js';
import { protect } from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { ROLES } from '../constants/roles.js';
import { createCarValidator, getCarsQueryValidator, updateCarValidator } from '../validators/carValidator.js';

const router = Router();

router.get('/', getCarsQueryValidator, validate, getCars);
router.get('/:id', getCarById);
router.post('/', protect, authorize(ROLES.ADMIN), createCarValidator, validate, createCar);
router.put('/:id', protect, authorize(ROLES.ADMIN), updateCarValidator, validate, updateCar);
router.patch('/:id/availability', protect, authorize(ROLES.ADMIN), toggleCarAvailability);
router.delete('/:id', protect, authorize(ROLES.ADMIN), deleteCar);

export default router;
