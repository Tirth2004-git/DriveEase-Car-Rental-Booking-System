import ApiError from '../utils/ApiError.js';

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new ApiError(403, 'You are not authorized to access this resource');
  }

  next();
};

export default authorize;
