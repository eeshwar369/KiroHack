import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { UserRepository } from '../repositories';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { config } from '../config';

const router = Router();
const userRepo = new UserRepository();

// Register
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const { email, username, password } = req.body;

  // Validate input
  if (!email || !username || !password) {
    throw new AppError('Email, username, and password are required', 400);
  }

  // Check if user exists
  const existingUser = await userRepo.findByEmail(email);
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const existingUsername = await userRepo.findByUsername(username);
  if (existingUsername) {
    throw new AppError('Username already taken', 409);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create user
  const user = await userRepo.create({
    id: uuidv4(),
    email,
    username,
    passwordHash
  });

  // Generate token
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      createdAt: user.createdAt
    }
  });
}));

// Login
router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // Find user
  const user = await userRepo.findByEmail(email);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  // Verify password
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Generate token
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      createdAt: user.createdAt
    }
  });
}));

export default router;
