import { readAuthCookie, verifyToken } from '../config/token.js';

export const checkAuth = (req, res, next) => {
  const token = readAuthCookie(req);
  if (!token) return res.status(401).json({ message: 'Not authenticated' });

  try {
    req.userId = verifyToken(token).userId;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
