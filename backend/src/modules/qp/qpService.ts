import pool from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import {
  ensureDirectory,
  generateUniqueFilename,
} from '../../utils/fileSystem';
import path from 'path';
import config from '../../config/env';
import { UserRole, SubmissionStatus } from '../../types';

interface ListSubmissionsParams {
  status?: string;
  page: number;
  limit: number;
}

export const listSubmissions = async (
  userId: string,
  userRoles: UserRole[],
  params: ListSubmissionsParams
) => {
  const { status, page, limit } = params;
  const offset = (page - 1) * limit;

  let whereConditions: string[] = [];
  let queryParams: any[] = [];
  let paramCount = 1;

  // Role-based filtering
  if (userRoles.includes(UserRole.LECTURER)) {
    whereConditions.push(`s.lecturer_id = $${paramCount++}`);
    queryParams.push(userId);
  }

  if (status) {
    whereConditions.push(`s.status = $${paramCount++}`);
    queryParams.push(status);
  }

  const whereClause =
    whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const countQuery = `SELECT COUNT(*) FROM qp_submissions s ${whereClause}`;
  const countResult = await pool.query(countQuery, queryParams);
  const total = parseInt(countResult.rows[0].count);

  // Get submissions
  queryParams.push(limit, offset);
  const submissionsQuery = `
    SELECT s.id, s.course_id, s.session_id, s.department_id, s.study_type,
           s.status, s.submitted_at, s.created_at, s.updated_at,
           u.name as lecturer_name, u.email as lecturer_email
    FROM qp_submissions s
    JOIN users u ON s.lecturer_id = u.id
    ${whereClause}
    ORDER BY s.created_at DESC
    LIMIT $${paramCount++} OFFSET $${paramCount++}
  `;

  const result = await pool.query(submissionsQuery, queryParams);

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

export const getSubmission = async (
  submissionId: number,
  userId: string,
  userRoles: UserRole[]
) => {
  const result = await pool.query(
    `SELECT s.*, u.full_name as lecturer_name, u.email as lecturer_email
     FROM qp_submissions s
     JOIN users u ON s.lecturer_id = u.id
     WHERE s.id = $1`,
    [submissionId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Submission not found', 404);
  }

  const submission = result.rows[0];

  // Check access
  const isLecturer = submission.lecturer_id === userId;
  const canReview =
    userRoles.includes(UserRole.COORDINATOR) ||
    userRoles.includes(UserRole.DEPUTY_DEAN) ||
    userRoles.includes(UserRole.QP_ADMIN) ||
    userRoles.includes(UserRole.SUPER_ADMIN);

  if (!isLecturer && !canReview) {
    throw new AppError('Access denied', 403);
  }

  return submission;
};

export const createSubmission = async (
  userId: string,
  file: Express.Multer.File,
  data: {
    courseId: string;
    sessionId: string;
    departmentId: string;
    studyType: string;
  }
) => {
  // Ensure storage directory exists
  const qpStoragePath = path.join(config.storage.path, 'qp');
  await ensureDirectory(qpStoragePath);

  // Generate unique filename
  const uniqueFilename = generateUniqueFilename(file.originalname);
  const filePath = path.join(qpStoragePath, uniqueFilename);

  // Move file to storage
  const fs = require('fs').promises;
  await fs.rename(file.path, filePath);

  // Insert submission record
  const result = await pool.query(
    `INSERT INTO qp_submissions 
     (lecturer_id, course_id, session_id, department_id, study_type, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, course_id, session_id, department_id, study_type, status, created_at`,
    [
      userId,
      data.courseId,
      data.sessionId,
      data.departmentId,
      data.studyType,
      'DRAFT',
    ]
  );

  return result.rows[0];
};

export const submitForReview = async (
  submissionId: number,
  userId: string
) => {
  // Verify ownership and status
  const checkResult = await pool.query(
    'SELECT id, status FROM qp_submissions WHERE id = $1 AND lecturer_id = $2',
    [submissionId, userId]
  );

  if (checkResult.rows.length === 0) {
    throw new AppError('Submission not found', 404);
  }

  const submission = checkResult.rows[0];

  if (submission.status !== SubmissionStatus.DRAFT) {
    throw new AppError('Only draft submissions can be submitted', 400);
  }

  // Update status
  await pool.query(
    `UPDATE qp_submissions 
     SET status = $1, submitted_at = NOW(), updated_at = NOW() 
     WHERE id = $2`,
    [SubmissionStatus.COORDINATOR_REVIEW, submissionId]
  );
};

export const getSubmissionFile = async (
  submissionId: number,
  userId: string,
  userRoles: UserRole[]
) => {
  const result = await pool.query(
    'SELECT * FROM qp_submissions WHERE id = $1',
    [submissionId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Submission not found', 404);
  }

  const submission = result.rows[0];

  // Check access
  const isLecturer = submission.lecturer_id === userId;
  const canAccess =
    userRoles.includes(UserRole.COORDINATOR) ||
    userRoles.includes(UserRole.DEPUTY_DEAN) ||
    userRoles.includes(UserRole.QP_ADMIN) ||
    userRoles.includes(UserRole.SUPER_ADMIN);

  if (!isLecturer && !canAccess) {
    throw new AppError('Access denied', 403);
  }

  return submission;
};

export const getCoordinatorQueue = async (params: {
  page: number;
  limit: number;
}) => {
  const { page, limit } = params;
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM qp_submissions WHERE status = $1`,
    [SubmissionStatus.COORDINATOR_REVIEW]
  );
  const total = parseInt(countResult.rows[0].count);

  const result = await pool.query(
    `SELECT s.id, s.course_id, s.session_id, s.department_id, s.study_type,
            s.status, s.submitted_at, s.created_at,
            u.name as lecturer_name, u.email as lecturer_email,
            d.name as department_name
     FROM qp_submissions s
     JOIN users u ON s.lecturer_id = u.id
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE s.status = $1
     ORDER BY s.submitted_at ASC
     LIMIT $2 OFFSET $3`,
    [SubmissionStatus.COORDINATOR_REVIEW, limit, offset]
  );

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

export const coordinatorReview = async (
  submissionId: number,
  reviewerId: string,
  data: { action: 'APPROVE' | 'REJECT'; comments?: string }
) => {
  // Verify submission status
  const submissionResult = await pool.query(
    'SELECT id, status FROM qp_submissions WHERE id = $1',
    [submissionId]
  );

  if (submissionResult.rows.length === 0) {
    throw new AppError('Submission not found', 404);
  }

  const submission = submissionResult.rows[0];

  if (submission.status !== SubmissionStatus.COORDINATOR_REVIEW) {
    throw new AppError('Submission not in coordinator review', 400);
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert review record
    await client.query(
      `INSERT INTO qp_reviews 
       (submission_id, reviewer_id, reviewer_role, action, comments, reviewed_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [
        submissionId,
        reviewerId,
        UserRole.COORDINATOR,
        data.action,
        data.comments,
      ]
    );

    // Update submission status
    const newStatus =
      data.action === 'APPROVE'
        ? SubmissionStatus.DEAN_REVIEW
        : SubmissionStatus.COORDINATOR_REJECTED;

    await client.query(
      'UPDATE qp_submissions SET status = $1, updated_at = NOW() WHERE id = $2',
      [newStatus, submissionId]
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getDeanQueue = async (params: { page: number; limit: number }) => {
  const { page, limit } = params;
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM qp_submissions WHERE status = $1`,
    [SubmissionStatus.DEAN_REVIEW]
  );
  const total = parseInt(countResult.rows[0].count);

  const result = await pool.query(
    `SELECT s.id, s.course_id, s.session_id, s.department_id, s.study_type,
            s.status, s.submitted_at, s.created_at,
            u.name as lecturer_name, u.email as lecturer_email,
            d.name as department_name
     FROM qp_submissions s
     JOIN users u ON s.lecturer_id = u.id
     LEFT JOIN departments d ON u.department_id = d.id
     WHERE s.status = $1
     ORDER BY s.submitted_at ASC
     LIMIT $2 OFFSET $3`,
    [SubmissionStatus.DEAN_REVIEW, limit, offset]
  );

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

export const deanReview = async (
  submissionId: number,
  reviewerId: string,
  data: { action: 'APPROVE' | 'REJECT'; comments?: string }
) => {
  // Verify submission status
  const submissionResult = await pool.query(
    'SELECT id, status FROM qp_submissions WHERE id = $1',
    [submissionId]
  );

  if (submissionResult.rows.length === 0) {
    throw new AppError('Submission not found', 404);
  }

  const submission = submissionResult.rows[0];

  if (submission.status !== SubmissionStatus.DEAN_REVIEW) {
    throw new AppError('Submission not in dean review', 400);
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert review record
    await client.query(
      `INSERT INTO qp_reviews 
       (submission_id, reviewer_id, reviewer_role, action, comments, reviewed_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [submissionId, reviewerId, UserRole.DEPUTY_DEAN, data.action, data.comments]
    );

    // Update submission status
    const newStatus =
      data.action === 'APPROVE'
        ? SubmissionStatus.COMPLETED
        : SubmissionStatus.DEAN_REJECTED;

    await client.query(
      'UPDATE qp_submissions SET status = $1, updated_at = NOW() WHERE id = $2',
      [newStatus, submissionId]
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getReviewHistory = async (submissionId: number) => {
  const result = await pool.query(
    `SELECT r.id, r.reviewer_role, r.action, r.comments, r.reviewed_at,
            u.full_name as reviewer_name, u.email as reviewer_email
     FROM qp_reviews r
     JOIN users u ON r.reviewer_id = u.id
     WHERE r.submission_id = $1
     ORDER BY r.reviewed_at ASC`,
    [submissionId]
  );

  return result.rows;
};
