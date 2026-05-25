import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { generateToken, requireAuth } from '../middleware/auth';
import { userModel } from '../models/userModel';
import { LoginRequest, RegisterRequest, AuthResponse, UserProfile } from '../types';

type ErrorBody = {
  error: string;
  message: string;
};

const router = Router();

function errorBody(message: string): ErrorBody {
  return { error: message, message };
}

router.post(
  '/register',
  async (req: Request<never, never, RegisterRequest>, res: Response<AuthResponse | ErrorBody>) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password) {
        return res.status(400).json(errorBody('Email and password are required'));
      }

      const existing = await userModel.findByEmail(email);
      if (existing) {
        return res.status(409).json(errorBody('User already exists'));
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await userModel.createUser({
        email,
        password_hash: hashedPassword,
        name,
      });
      const token = generateToken(user.id, user.email);

      return res.status(201).json({ token, user });
    } catch (error) {
      console.error('Register error:', error);
      return res.status(500).json(errorBody('Internal server error'));
    }
  }
);

router.post(
  '/login',
  async (req: Request<never, never, LoginRequest>, res: Response<AuthResponse | ErrorBody>) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json(errorBody('Email and password are required'));
      }

      const user = await userModel.findByEmail(email);

      if (!user) {
        return res.status(401).json(errorBody('Invalid credentials'));
      }

      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        return res.status(401).json(errorBody('Invalid credentials'));
      }

      const token = generateToken(user.id, user.email);
      const response: AuthResponse = {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };

      return res.json(response);
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json(errorBody('Internal server error'));
    }
  }
);

router.get('/me', requireAuth, (req: Request, res: Response<UserProfile | ErrorBody>) => {
  if (!req.userId || !req.userEmail) {
    return res.status(401).json(errorBody('Unauthorized'));
  }

  return res.json({
    id: req.userId,
    email: req.userEmail,
  });
});

export default router;
