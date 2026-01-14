import pool from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { ensureDirectory, generateUniqueFilename, deleteFile as deleteFileUtil } from '../../utils/fileSystem';
import path from 'path';
import config from '../../config/env';

interface ListFilesParams {
  folderId?: number;
  search?: string;
  page: number;
  limit: number;
}

export const listFiles = async (userId: string, params: ListFilesParams) => {
  const { folderId, search, page, limit } = params;
  const offset = (page - 1) * limit;

  let whereConditions = ['f.owner_id = $1', 'f.is_deleted = false'];
  let queryParams: any[] = [userId];
  let paramCount = 2;

  if (folderId !== undefined) {
    whereConditions.push(
      folderId === 0
        ? 'f.folder_id IS NULL'
        : `f.folder_id = $${paramCount++}`
    );
    if (folderId !== 0) {
      queryParams.push(folderId);
    }
  }

  if (search) {
    whereConditions.push(`f.original_name ILIKE $${paramCount++}`);
    queryParams.push(`%${search}%`);
  }

  const whereClause = whereConditions.join(' AND ');

  // Get total count
  const countQuery = `SELECT COUNT(*) FROM dms_files f WHERE ${whereClause}`;
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Get files
  queryParams.push(limit, offset);
  const filesQuery = `
    SELECT f.id, f.folder_id, f.name, f.original_name, 
           f.file_size, f.mime_type, f.created_at, f.updated_at
    FROM dms_files f
    WHERE ${whereClause}
    ORDER BY f.created_at DESC
    LIMIT $${paramCount++} OFFSET $${paramCount++}
  `;

  const filesResult = await pool.query(filesQuery, queryParams);

  return {
    data: filesResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const uploadFile = async (
  userId: string,
  file: Express.Multer.File,
  options: { folderId?: number }
) => {
  // Verify folder ownership if specified
  if (options.folderId) {
    const folderCheck = await pool.query(
      'SELECT id FROM dms_folders WHERE id = $1 AND owner_id = $2',
      [options.folderId, userId]
    );

    if (folderCheck.rows.length === 0) {
      throw new AppError('Folder not found', 404);
    }
  }

  // Ensure storage directory exists
  const userStoragePath = path.join(config.storage.path, 'dms', userId.toString());
  await ensureDirectory(userStoragePath);

  // Generate unique filename
  const uniqueFilename = generateUniqueFilename(file.originalname);
  const filePath = path.join(userStoragePath, uniqueFilename);

  // Move file to storage (file is already in temp location from multer)
  const fs = require('fs').promises;
  await fs.rename(file.path, filePath);

  // Insert file record
  const result = await pool.query(
    `INSERT INTO dms_files 
     (owner_id, folder_id, name, original_name, file_path, size_bytes, mime_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, folder_id, name, original_name, size_bytes, mime_type, created_at`,
    [
      userId,
      options.folderId || null,
      uniqueFilename,
      file.originalname,
      filePath,
      file.size,
      file.mimetype,
    ]
  );

  return result.rows[0];
};

export const getFileForDownload = async (userId: string, fileId: number) => {
  const result = await pool.query(
    `SELECT f.*, 
            CASE WHEN f.owner_id = $1 THEN true ELSE false END as is_owner,
            CASE WHEN s.id IS NOT NULL THEN true ELSE false END as is_shared
     FROM dms_files f
     LEFT JOIN dms_shares s ON f.id = s.file_id AND s.shared_with = $1
     WHERE f.id = $2 AND f.is_deleted = false`,
    [userId, fileId]
  );

  if (result.rows.length === 0) {
    throw new AppError('File not found', 404);
  }

  const file = result.rows[0];

  if (!file.is_owner && !file.is_shared) {
    throw new AppError('Access denied', 403);
  }

  return file;
};

export const deleteFile = async (userId: string, fileId: number) => {
  const result = await pool.query(
    'UPDATE dms_files SET is_deleted = true, deleted_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING id',
    [fileId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('File not found', 404);
  }
};

export const restoreFile = async (userId: string, fileId: number) => {
  const result = await pool.query(
    'UPDATE dms_files SET is_deleted = false, deleted_at = NULL WHERE id = $1 AND user_id = $2 RETURNING id',
    [fileId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('File not found', 404);
  }
};

export const permanentDeleteFile = async (userId: string, fileId: number) => {
  const fileResult = await pool.query(
    'SELECT file_path FROM dms_files WHERE id = $1 AND user_id = $2',
    [fileId, userId]
  );

  if (fileResult.rows.length === 0) {
    throw new AppError('File not found', 404);
  }

  const filePath = fileResult.rows[0].file_path;

  // Delete from database
  await pool.query('DELETE FROM dms_files WHERE id = $1', [fileId]);

  // Delete physical file
  await deleteFileUtil(filePath);
};

export const listFolders = async (
  userId: string,
  options: { parentFolderId?: number }
) => {
  let query = `
    SELECT id, name, parent_id, created_at, updated_at
    FROM dms_folders
    WHERE owner_id = $1
  `;
  const params: any[] = [userId];

  if (options.parentFolderId !== undefined) {
    if (options.parentFolderId === 0) {
      query += ' AND parent_id IS NULL';
    } else {
      query += ' AND parent_id = $2';
      params.push(options.parentFolderId);
    }
  }

  query += ' ORDER BY name';

  const result = await pool.query(query, params);
  return result.rows;
};

export const createFolder = async (
  userId: string,
  data: { name: string; parentFolderId?: number }
) => {
  // Verify parent folder if specified
  if (data.parentFolderId) {
    const parentCheck = await pool.query(
      'SELECT id FROM dms_folders WHERE id = $1 AND owner_id = $2',
      [data.parentFolderId, userId]
    );

    if (parentCheck.rows.length === 0) {
      throw new AppError('Parent folder not found', 404);
    }
  }

  // Check for duplicate folder name
  const duplicateCheck = await pool.query(
    `SELECT id FROM dms_folders 
     WHERE owner_id = $1 AND name = $2 AND parent_id ${
       data.parentFolderId ? '= $3' : 'IS NULL'
     } AND is_deleted = false`,
    data.parentFolderId
      ? [userId, data.name, data.parentFolderId]
      : [userId, data.name]
  );

  if (duplicateCheck.rows.length > 0) {
    throw new AppError('Folder with this name already exists', 400);
  }

  const result = await pool.query(
    `INSERT INTO dms_folders (owner_id, name, parent_id)
     VALUES ($1, $2, $3)
     RETURNING id, name, parent_id, created_at`,
    [userId, data.name, data.parentFolderId || null]
  );

  return result.rows[0];
};

export const deleteFolder = async (userId: string, folderId: number) => {
  const result = await pool.query(
    'UPDATE dms_folders SET is_deleted = true WHERE id = $1 AND user_id = $2 RETURNING id',
    [folderId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Folder not found', 404);
  }
};

export const listShares = async (userId: string) => {
  const result = await pool.query(
    `SELECT s.id, s.file_id, s.shared_with, s.permission, s.created_at,
            f.original_name, f.size_bytes, f.mime_type,
            u.email as shared_with_email, u.full_name as shared_with_name
     FROM dms_shares s
     JOIN dms_files f ON s.file_id = f.id
     JOIN users u ON s.shared_with = u.id
     WHERE s.shared_by = $1 OR s.shared_with = $1
     ORDER BY s.created_at DESC`,
    [userId]
  );

  return result.rows;
};

export const createShare = async (
  userId: string,
  data: { fileId: number; sharedWith: number; permission: 'VIEW' | 'EDIT' }
) => {
  // Verify file ownership
  const fileCheck = await pool.query(
    'SELECT id FROM dms_files WHERE id = $1 AND user_id = $2 AND is_deleted = false',
    [data.fileId, userId]
  );

  if (fileCheck.rows.length === 0) {
    throw new AppError('File not found or access denied', 404);
  }

  // Check if already shared
  const existingShare = await pool.query(
    'SELECT id FROM dms_shares WHERE file_id = $1 AND shared_with = $2',
    [data.fileId, data.sharedWith]
  );

  if (existingShare.rows.length > 0) {
    throw new AppError('File already shared with this user', 400);
  }

  const result = await pool.query(
    `INSERT INTO dms_shares (file_id, shared_by, shared_with, permission)
     VALUES ($1, $2, $3, $4)
     RETURNING id, file_id, shared_with, permission, created_at`,
    [data.fileId, userId, data.sharedWith, data.permission]
  );

  return result.rows[0];
};

export const deleteShare = async (userId: string, shareId: number) => {
  const result = await pool.query(
    'DELETE FROM dms_shares WHERE id = $1 AND shared_by = $2 RETURNING id',
    [shareId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Share not found', 404);
  }
};

export const listTrash = async (userId: string) => {
  const result = await pool.query(
    `SELECT id, folder_id, name, original_name, size_bytes, mime_type, deleted_at
     FROM dms_files
     WHERE user_id = $1 AND is_deleted = true
     ORDER BY deleted_at DESC`,
    [userId]
  );

  return result.rows;
};
