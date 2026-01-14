import { Response } from 'express';
import { AuthRequest } from '../../types';
import * as usersService from './usersService';
import { asyncHandler } from '../../middleware/errorHandler';

export const listUsers = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 20, search, status, role } = req.query;

    const result = await usersService.listUsers({
      page: Number(page),
      limit: Number(limit),
      search: search as string,
      status: status as string,
      role: role as string,
    });

    res.json({
      success: true,
      ...result,
    });
  }
);

export const getUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.params.id; // UUID string

    const user = await usersService.getUserById(userId);

    res.json({
      success: true,
      data: user,
    });
  }
);

export const createUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userData = req.body;

    const user = await usersService.createUser(userData);

    res.status(201).json({
      success: true,
      data: user,
      message: 'User created successfully',
    });
  }
);

export const updateUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.params.id; // UUID string
    const userData = req.body;

    const user = await usersService.updateUser(userId, userData);

    res.json({
      success: true,
      data: user,
      message: 'User updated successfully',
    });
  }
);

export const updateUserRoles = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.params.id; // UUID string
    const { roles } = req.body;

    await usersService.updateUserRoles(userId, roles);

    res.json({
      success: true,
      message: 'User roles updated successfully',
    });
  }
);

export const deleteUser = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.params.id; // UUID string

    await usersService.deleteUser(userId);

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  }
);

export const getDepartments = asyncHandler(
  async (_req: AuthRequest, res: Response) => {
    const departments = await usersService.getDepartments();

    res.json({
      success: true,
      data: departments,
    });
  }
);
