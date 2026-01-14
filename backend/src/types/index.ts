import { Request } from 'express';

// User Roles
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  DMS_ADMIN = 'DMS_ADMIN',
  QP_ADMIN = 'QP_ADMIN',
  ISO_ADMIN = 'ISO_ADMIN',
  COORDINATOR = 'COORDINATOR',
  DEPUTY_DEAN = 'DEPUTY_DEAN',
  LECTURER = 'LECTURER',
  DMS_USER = 'DMS_USER',
  ISO_USER = 'ISO_USER',
}

// User Status
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

// User interface
export interface User {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  department_id?: number;
  status: UserStatus;
  roles: UserRole[];
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
}

// Auth Token Payload
export interface TokenPayload {
  userId: string; // UUID from database
  email: string;
  roles: UserRole[];
}

// Authenticated Request
export interface AuthRequest extends Request {
  user?: TokenPayload;
}

// Department
export interface Department {
  id: number;
  name: string;
  code: string;
  created_at: Date;
  updated_at: Date;
}

// DMS Types
export interface DmsFile {
  id: number;
  user_id: number;
  folder_id?: number;
  filename: string;
  original_filename: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  is_deleted: boolean;
  deleted_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface DmsFolder {
  id: number;
  user_id: number;
  parent_folder_id?: number;
  name: string;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface DmsShare {
  id: number;
  file_id: number;
  shared_by: number;
  shared_with: number;
  permission: 'VIEW' | 'EDIT';
  created_at: Date;
}

// QP Workflow Types
export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  COORDINATOR_REVIEW = 'COORDINATOR_REVIEW',
  COORDINATOR_APPROVED = 'COORDINATOR_APPROVED',
  COORDINATOR_REJECTED = 'COORDINATOR_REJECTED',
  DEAN_REVIEW = 'DEAN_REVIEW',
  DEAN_ENDORSED = 'DEAN_ENDORSED',
  DEAN_REJECTED = 'DEAN_REJECTED',
  COMPLETED = 'COMPLETED',
}

export interface QpSubmission {
  id: number;
  lecturer_id: number;
  course_code: string;
  course_name: string;
  semester: string;
  academic_year: string;
  status: SubmissionStatus;
  file_path: string;
  original_filename: string;
  submitted_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface QpReview {
  id: number;
  submission_id: number;
  reviewer_id: number;
  reviewer_role: UserRole;
  action: 'APPROVE' | 'REJECT';
  comments?: string;
  reviewed_at: Date;
}

// ISO Document Types
export enum DocumentStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  OBSOLETE = 'OBSOLETE',
}

export interface IsoDocumentSet {
  id: number;
  name: string;
  code: string;
  description?: string;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface IsoDocument {
  id: number;
  document_set_id: number;
  title: string;
  document_number: string;
  current_version: number;
  status: DocumentStatus;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface IsoDocumentVersion {
  id: number;
  document_id: number;
  version_number: number;
  file_path: string;
  original_filename: string;
  uploaded_by: number;
  change_description?: string;
  uploaded_at: Date;
}

export interface IsoAccessControl {
  id: number;
  document_set_id: number;
  user_id: number;
  permission: 'VIEW' | 'EDIT' | 'ADMIN';
  granted_by: number;
  granted_at: Date;
}

// Audit Log
export enum AuditAction {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  UPLOAD = 'UPLOAD',
  DOWNLOAD = 'DOWNLOAD',
  SHARE = 'SHARE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
}

export interface AuditLog {
  id: number;
  user_id: number;
  module: 'PORTAL' | 'DMS' | 'QP' | 'ISO';
  action: AuditAction;
  entity_type: string;
  entity_id?: number;
  details?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
