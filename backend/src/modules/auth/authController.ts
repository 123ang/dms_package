import { Response } from 'express';
import { AuthRequest } from '../../types';
import * as authService from './authService';
import { asyncHandler } from '../../middleware/errorHandler';

export const login = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;

    const result = await authService.login(email, password, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.json({
      success: true,
      data: result,
    });
  }
);

export const logout = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;

    await authService.logout(refreshToken, req.user?.userId);

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  }
);

export const refresh = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;

    const result = await authService.refreshTokens(refreshToken);

    res.json({
      success: true,
      data: result,
    });
  }
);

export const getCurrentUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const user = await authService.getUserById(userId);

    res.json({
      success: true,
      data: user,
    });
  }
);

export const changePassword = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { currentPassword, newPassword } = req.body;

    await authService.changePassword(userId, currentPassword, newPassword);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  }
);

export const updateProfile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { full_name, department_id } = req.body;

    const user = await authService.updateProfile(userId, {
      full_name,
      department_id,
    });

    res.json({
      success: true,
      data: user,
      message: 'Profile updated successfully',
    });
  }
);
