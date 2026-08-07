import User from '../models/User.js';
import { createToken, setAuthCookie, clearAuthCookie } from '../config/token.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage,
  role: user.role,
  loyaltyPoints: user.loyaltyPoints,
});

export const signUp = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  if (await User.exists({ email: email.toLowerCase() })) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    profileImage: req.file ? `/uploads/${req.file.filename}` : undefined,
    loyaltyPoints: 100,
  });

  setAuthCookie(res, createToken(user._id));
  res.status(201).json({ user: publicUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');

  if (!user || !(await user.matchesPassword(password ?? ''))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  setAuthCookie(res, createToken(user._id));
  res.json({ user: publicUser(user) });
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
};

export const getUserData = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: publicUser(user) });
};
