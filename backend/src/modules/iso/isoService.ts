import pool from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import {
  ensureDirectory,
  generateUniqueFilename,
} from '../../utils/fileSystem';
import path from 'path';
import config from '../../config/env';
import { UserRole, DocumentStatus } from '../../types';

const isIsoAdmin = (roles: UserRole[]) =>
  roles.includes(UserRole.ISO_ADMIN) || roles.includes(UserRole.SUPER_ADMIN);

const canEditDocumentSet = async (
  documentSetId: number,
  userId: string,
  roles: UserRole[]
): Promise<boolean> => {
  if (isIsoAdmin(roles)) return true;

  const result = await pool.query(
    `SELECT permission FROM iso_access_control 
     WHERE document_set_id = $1 AND user_id = $2 AND permission IN ('EDIT', 'ADMIN')`,
    [documentSetId, userId]
  );

  return result.rows.length > 0;
};

const canViewDocumentSet = async (
  documentSetId: number,
  userId: string,
  roles: UserRole[]
): Promise<boolean> => {
  if (isIsoAdmin(roles)) return true;

  const result = await pool.query(
    `SELECT permission FROM iso_access_control 
     WHERE document_set_id = $1 AND user_id = $2`,
    [documentSetId, userId]
  );

  return result.rows.length > 0;
};

// Document Sets
export const listDocumentSets = async (
  userId: string,
  roles: UserRole[]
) => {
  let query = `
    SELECT ds.id, ds.title, ds.category, ds.description, ds.created_at,
           u.full_name as created_by_name,
           COUNT(DISTINCT d.id) as document_count
    FROM iso_document_sets ds
    LEFT JOIN users u ON ds.created_by = u.id
    LEFT JOIN iso_documents d ON ds.id = d.document_set_id
  `;

  if (!isIsoAdmin(roles)) {
    query += `
      WHERE EXISTS (
        SELECT 1 FROM iso_access_control ac 
        WHERE ac.document_set_id = ds.id AND ac.user_id = $1
      )
    `;
  }

  query += ' GROUP BY ds.id, u.full_name ORDER BY ds.title';

  const result = await pool.query(
    query,
    isIsoAdmin(roles) ? [] : [userId]
  );

  return result.rows;
};

export const getDocumentSet = async (
  setId: number,
  userId: string,
  roles: UserRole[]
) => {
  const result = await pool.query(
    `SELECT ds.*, u.full_name as created_by_name
     FROM iso_document_sets ds
     JOIN users u ON ds.created_by = u.id
     WHERE ds.id = $1`,
    [setId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Document set not found', 404);
  }

  if (!(await canViewDocumentSet(setId, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  return result.rows[0];
};

export const createDocumentSet = async (
  userId: string,
  data: { name: string; code: string; description?: string }
) => {
  const result = await pool.query(
    `INSERT INTO iso_document_sets (name, code, description, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, code, description, created_at`,
    [data.name, data.code, data.description, userId]
  );

  return result.rows[0];
};

export const updateDocumentSet = async (
  setId: number,
  userId: string,
  roles: UserRole[],
  data: { name?: string; code?: string; description?: string }
) => {
  if (!(await canEditDocumentSet(setId, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.name !== undefined) {
    updates.push(`name = $${paramCount++}`);
    values.push(data.name);
  }

  if (data.code !== undefined) {
    updates.push(`code = $${paramCount++}`);
    values.push(data.code);
  }

  if (data.description !== undefined) {
    updates.push(`description = $${paramCount++}`);
    values.push(data.description);
  }

  if (updates.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  updates.push(`updated_at = NOW()`);
  values.push(setId);

  const query = `UPDATE iso_document_sets SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Documents
export const listDocuments = async (
  userId: string,
  roles: UserRole[],
  params: {
    documentSetId?: number;
    status?: string;
    page: number;
    limit: number;
  }
) => {
  const { documentSetId, status, page, limit } = params;
  const offset = (page - 1) * limit;

  let whereConditions: string[] = [];
  let queryParams: any[] = [];
  let paramCount = 1;

  if (documentSetId !== undefined) {
    whereConditions.push(`d.document_set_id = $${paramCount++}`);
    queryParams.push(documentSetId);
  }

  if (status) {
    whereConditions.push(`d.status = $${paramCount++}`);
    queryParams.push(status);
  }

  // Access control
  if (!isIsoAdmin(roles)) {
    whereConditions.push(
      `EXISTS (SELECT 1 FROM iso_access_control ac WHERE ac.document_set_id = d.document_set_id AND ac.user_id = $${paramCount++})`
    );
    queryParams.push(userId);
  }

  const whereClause =
    whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const countQuery = `SELECT COUNT(*) FROM iso_documents d ${whereClause}`;
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Get documents
  queryParams.push(limit, offset);
  const documentsQuery = `
    SELECT d.id, d.document_set_id, d.title, d.doc_code, 
           d.current_version_id, d.created_at, d.updated_at,
           ds.title as document_set_name,
           u.full_name as created_by_name
    FROM iso_documents d
    JOIN iso_document_sets ds ON d.document_set_id = ds.id
    JOIN users u ON d.created_by = u.id
    ${whereClause}
    ORDER BY d.created_at DESC
    LIMIT $${paramCount++} OFFSET $${paramCount++}
  `;

  const result = await pool.query(documentsQuery, queryParams);

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getDocument = async (
  documentId: number,
  userId: string,
  roles: UserRole[]
) => {
  const result = await pool.query(
    `SELECT d.*, ds.title as document_set_name, u.full_name as created_by_name
     FROM iso_documents d
     JOIN iso_document_sets ds ON d.document_set_id = ds.id
     JOIN users u ON d.created_by = u.id
     WHERE d.id = $1`,
    [documentId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  const document = result.rows[0];

  if (!(await canViewDocumentSet(document.document_set_id, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  return document;
};

export const createDocument = async (
  userId: string,
  roles: UserRole[],
  data: { documentSetId: number; title: string; documentNumber: string }
) => {
  if (!(await canEditDocumentSet(data.documentSetId, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  const result = await pool.query(
    `INSERT INTO iso_documents 
     (document_set_id, title, doc_code, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, document_set_id, title, doc_code, created_at`,
    [data.documentSetId, data.title, data.documentNumber, userId]
  );

  return result.rows[0];
};

export const updateDocument = async (
  documentId: number,
  userId: string,
  roles: UserRole[],
  data: { title?: string; documentNumber?: string; status?: DocumentStatus }
) => {
  const docResult = await pool.query(
    'SELECT document_set_id FROM iso_documents WHERE id = $1',
    [documentId]
  );

  if (docResult.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  if (!(await canEditDocumentSet(docResult.rows[0].document_set_id, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.title !== undefined) {
    updates.push(`title = $${paramCount++}`);
    values.push(data.title);
  }

  if (data.documentNumber !== undefined) {
    updates.push(`doc_code = $${paramCount++}`);
    values.push(data.documentNumber);
  }

  if (data.status !== undefined) {
    updates.push(`status = $${paramCount++}`);
    values.push(data.status);
  }

  if (updates.length === 0) {
    throw new AppError('No fields to update', 400);
  }

  updates.push(`updated_at = NOW()`);
  values.push(documentId);

  const query = `UPDATE iso_documents SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Document Versions
export const uploadVersion = async (
  documentId: number,
  userId: string,
  roles: UserRole[],
  file: Express.Multer.File,
  options: { changeDescription?: string }
) => {
  const docResult = await pool.query(
    'SELECT document_set_id, current_version_id FROM iso_documents WHERE id = $1',
    [documentId]
  );

  if (docResult.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  const document = docResult.rows[0];

  if (!(await canEditDocumentSet(document.document_set_id, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  // Ensure storage directory exists
  const isoStoragePath = path.join(config.storage.path, 'iso', documentId.toString());
  await ensureDirectory(isoStoragePath);

  // Generate unique filename
  const uniqueFilename = generateUniqueFilename(file.originalname);
  const filePath = path.join(isoStoragePath, uniqueFilename);

  // Move file to storage
  const fs = require('fs').promises;
  await fs.rename(file.path, filePath);

  // Get the latest version number from versions table
  const versionCount = await pool.query(
    'SELECT COUNT(*) as count FROM iso_document_versions WHERE document_id = $1',
    [documentId]
  );
  const newVersion = parseInt(versionCount.rows[0].count) + 1;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert version record
    const versionResult = await client.query(
      `INSERT INTO iso_document_versions 
       (document_id, version_number, file_path, original_filename, uploaded_by, change_description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, version_number, original_filename, uploaded_at`,
      [documentId, newVersion, filePath, file.originalname, userId, options.changeDescription]
    );

    // Update document current version
    await client.query(
      'UPDATE iso_documents SET current_version_id = $1, updated_at = NOW() WHERE id = $2',
      [versionResult.rows[0].id, documentId]
    );

    await client.query('COMMIT');

    return versionResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const listVersions = async (
  documentId: number,
  userId: string,
  roles: UserRole[]
) => {
  const docResult = await pool.query(
    'SELECT document_set_id FROM iso_documents WHERE id = $1',
    [documentId]
  );

  if (docResult.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  if (!(await canViewDocumentSet(docResult.rows[0].document_set_id, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  const result = await pool.query(
    `SELECT v.id, v.version_number, v.original_filename, v.change_description, v.uploaded_at,
            u.full_name as uploaded_by_name
     FROM iso_document_versions v
     JOIN users u ON v.uploaded_by = u.id
     WHERE v.document_id = $1
     ORDER BY v.version_number DESC`,
    [documentId]
  );

  return result.rows;
};

export const getVersionFile = async (
  documentId: number,
  versionId: number,
  userId: string,
  roles: UserRole[]
) => {
  const docResult = await pool.query(
    'SELECT document_set_id FROM iso_documents WHERE id = $1',
    [documentId]
  );

  if (docResult.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  if (!(await canViewDocumentSet(docResult.rows[0].document_set_id, userId, roles))) {
    throw new AppError('Access denied', 403);
  }

  const versionResult = await pool.query(
    'SELECT file_path, original_filename FROM iso_document_versions WHERE id = $1 AND document_id = $2',
    [versionId, documentId]
  );

  if (versionResult.rows.length === 0) {
    throw new AppError('Version not found', 404);
  }

  return versionResult.rows[0];
};

// Access Control
export const listAccessControl = async (
  documentSetId: number,
  roles: UserRole[]
) => {
  if (!isIsoAdmin(roles)) {
    throw new AppError('Access denied', 403);
  }

  const result = await pool.query(
    `SELECT ac.id, ac.user_id, ac.permission, ac.granted_at,
            u.full_name, u.email,
            granter.full_name as granted_by_name
     FROM iso_access_control ac
     JOIN users u ON ac.user_id = u.id
     JOIN users granter ON ac.granted_by = granter.id
     WHERE ac.document_set_id = $1
     ORDER BY ac.granted_at DESC`,
    [documentSetId]
  );

  return result.rows;
};

export const grantAccess = async (
  documentSetId: number,
  grantedBy: string,
  roles: UserRole[],
  data: { userId: string; permission: 'VIEW' | 'EDIT' | 'ADMIN' }
) => {
  if (!isIsoAdmin(roles)) {
    throw new AppError('Access denied', 403);
  }

  // Check if access already exists
  const existingAccess = await pool.query(
    'SELECT id FROM iso_access_control WHERE document_set_id = $1 AND user_id = $2',
    [documentSetId, data.userId]
  );

  if (existingAccess.rows.length > 0) {
    throw new AppError('User already has access to this document set', 400);
  }

  const result = await pool.query(
    `INSERT INTO iso_access_control (document_set_id, user_id, permission, granted_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, permission, granted_at`,
    [documentSetId, data.userId, data.permission, grantedBy]
  );

  return result.rows[0];
};

export const revokeAccess = async (accessId: number, roles: UserRole[]) => {
  if (!isIsoAdmin(roles)) {
    throw new AppError('Access denied', 403);
  }

  const result = await pool.query(
    'DELETE FROM iso_access_control WHERE id = $1 RETURNING id',
    [accessId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Access control entry not found', 404);
  }
};
