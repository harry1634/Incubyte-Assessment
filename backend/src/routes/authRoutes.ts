import { Router } from 'express';
import * as authService from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { loginSchema, registerSchema } from '../validation/authSchemas';

export const authRouter = Router();

authRouter.post(
  '/register',
  asyncHandler(async (req, res) => {
    res.status(201).json(await authService.register(registerSchema.parse(req.body)));
  }),
);

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    res.json(await authService.login(loginSchema.parse(req.body)));
  }),
);
