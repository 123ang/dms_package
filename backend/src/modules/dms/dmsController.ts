import { Response } from 'express';
import { AuthRequest } from '../../types';
import * as dmsService from './dmsService';
import { asyncHandler } from '../../middleware/errorHandler';

// Files
export const listFiles = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { folder_id, search, page = 1, limit = 50 } = req.query;

    const result = await dmsService.listFiles(userId, {
      folderId: folder_id ? Number(folder_id) : undefined,
      search: search as string,
      page: Number(page),
      limit: Number(limit),
    });

    res.json({
      success: true,
      ...result,
    });
  }
);

export const uploadFile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const file = req.file;
    const { folder_id } = req.body;

    if (!file) {
      res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
      return;
    }

    const uploadedFile = await dmsService.uploadFile(userId, file, {
      folderId: folder_id ? Number(folder_id) : undefined,
    });

    res.status(201).json({
      success: true,
      data: uploadedFile,
      message: 'File uploaded successfully',
    });
  }
);

export const downloadFile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const fileId = parseInt(req.params.id);

    const fileData = await dmsService.getFileForDownload(userId, fileId);

    res.download(fileData.file_path, fileData.original_filename);
  }
);

export const deleteFile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const fileId = parseInt(req.params.id);

    await dmsService.deleteFile(userId, fileId);

    res.json({
      success: true,
      message: 'File moved to trash',
    });
  }
);

export const restoreFile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const fileId = parseInt(req.params.id);

    await dmsService.restoreFile(userId, fileId);

    res.json({
      success: true,
      message: 'File restored',
    });
  }
);

export const permanentDeleteFile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const fileId = parseInt(req.params.id);

    await dmsService.permanentDeleteFile(userId, fileId);

    res.json({
      success: true,
      message: 'File permanently deleted',
    });
  }
);

// Folders
export const listFolders = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { parent_folder_id } = req.query;

    const folders = await dmsService.listFolders(userId, {
      parentFolderId: parent_folder_id ? Number(parent_folder_id) : undefined,
    });

    res.json({
      success: true,
      data: folders,
    });
  }
);

export const createFolder = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { name, parent_folder_id } = req.body;

    const folder = await dmsService.createFolder(userId, {
      name,
      parentFolderId: parent_folder_id,
    });

    res.status(201).json({
      success: true,
      data: folder,
      message: 'Folder created successfully',
    });
  }
);

export const deleteFolder = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const folderId = parseInt(req.params.id);

    await dmsService.deleteFolder(userId, folderId);

    res.json({
      success: true,
      message: 'Folder deleted',
    });
  }
);

// Shares
export const listShares = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const shares = await dmsService.listShares(userId);

    res.json({
      success: true,
      data: shares,
    });
  }
);

export const createShare = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const { file_id, shared_with, permission } = req.body;

    const share = await dmsService.createShare(userId, {
      fileId: file_id,
      sharedWith: shared_with,
      permission,
    });

    res.status(201).json({
      success: true,
      data: share,
      message: 'File shared successfully',
    });
  }
);

export const deleteShare = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;
    const shareId = parseInt(req.params.id);

    await dmsService.deleteShare(userId, shareId);

    res.json({
      success: true,
      message: 'Share removed',
    });
  }
);

// Trash
export const listTrash = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const files = await dmsService.listTrash(userId);

    res.json({
      success: true,
      data: files,
    });
  }
);
