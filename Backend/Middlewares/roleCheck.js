import User from '../models/User.js';

export const requireRole =
  (...roles) =>
  async (req, res, next) => {
    const user = await User.findById(req.userId);
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
