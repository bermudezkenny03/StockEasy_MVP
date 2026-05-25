import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/environment';

type TokenPayload = {
  sub?: string;
  email?: string;
  userId?: number;
  userEmail?: string;
};

type ErrorBody = {
  error: string;
  message: string;
};

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userEmail?: string;
    }
  }
}

function errorBody(message: string): ErrorBody {
  return { error: message, message };
}

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json(errorBody('Authorization required'));
    return;
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    res.status(401).json(errorBody('Invalid authorization header'));
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload | string;
    if (typeof decoded === 'string') {
      res.status(401).json(errorBody('Invalid token payload'));
      return;
    }

    const userId = Number(decoded.sub ?? decoded.userId);
    const userEmail = decoded.email ?? decoded.userEmail;

    if (!Number.isFinite(userId) || !userEmail) {
      res.status(401).json(errorBody('Invalid token payload'));
      return;
    }

    req.userId = userId;
    req.userEmail = userEmail;

    next();
  } catch (error) {
    res.status(401).json(errorBody('Invalid or expired token'));
  }
};

export const generateToken = (userId: number, userEmail: string): string => {
  const payload: TokenPayload = {
    sub: String(userId),
    email: userEmail,
    userId,
    userEmail,
  };
  const options: SignOptions = { expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'] };

  return jwt.sign(payload, config.jwt.secret, options);
};
