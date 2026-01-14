import jwt from 'jsonwebtoken';
import { TokenPayload, UserRole } from '../types';
import config from '../config/env';

export const generateAccessToken = (
  userId: string, // UUID
  email: string,
  roles: UserRole[]
): string => {
  const payload: TokenPayload = { userId, email, roles };
  const secret = config.jwt.secret || 'default-secret';
  return jwt.sign(payload, secret, {
    expiresIn: config.jwt.accessExpires,
  } as jwt.SignOptions);
};

export const generateRefreshToken = (
  userId: string, // UUID
  email: string,
  roles: UserRole[]
): string => {
  const payload: TokenPayload = { userId, email, roles };
  const secret = config.jwt.secret || 'default-secret';
  return jwt.sign(payload, secret, {
    expiresIn: config.jwt.refreshExpires,
  } as jwt.SignOptions);
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
};
