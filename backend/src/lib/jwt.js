import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET || 'TZW-FEMS-Change-This-Secret-In-Production-Min-32-Chars';
const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

export function signToken(payload) {
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyToken(token) {
  return jwt.verify(token, secret);
}
