import jwt from 'jsonwebtoken';

const TOKEN_LIFETIME_DAYS = 7;
const COOKIE_NAME = 'token';

export const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: `${TOKEN_LIFETIME_DAYS}d` });

export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

export const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TOKEN_LIFETIME_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => res.clearCookie(COOKIE_NAME);

export const readAuthCookie = (req) => req.cookies?.[COOKIE_NAME];
