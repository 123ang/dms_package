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

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  department_id?: number;
  department_name?: string;
  status: UserStatus;
  roles: UserRole[];
  created_at: string;
  last_login?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// DMS Types
export interface DmsFile {
  id: number;
  folder_id?: number;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  created_at: string;
  updated_at: string;
}

export interface DmsFolder {
  id: number;
  parent_folder_id?: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface DmsShare {
  id: number;
  file_id: number;
  shared_with: number;
  shared_with_email: string;
  shared_with_name: string;
  permission: 'VIEW' | 'EDIT';
  original_filename: string;
  created_at: string;
}

// QP Types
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
  course_code: string;
  course_name: string;
  semester: string;
  academic_year: string;
  status: SubmissionStatus;
  submitted_at?: string;
  created_at: string;
  updated_at: string;
  lecturer_name?: string;
  lecturer_email?: string;
  department_name?: string;
}

export interface QpReview {
  id: number;
  reviewer_role: UserRole;
  reviewer_name: string;
  reviewer_email: string;
  action: 'APPROVE' | 'REJECT';
  comments?: string;
  reviewed_at: string;
}

// ISO Types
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
  created_by_name: string;
  document_count?: number;
  created_at: string;
}

export interface IsoDocument {
  id: number;
  document_set_id: number;
  document_set_name: string;
  title: string;
  document_number: string;
  current_version: number;
  status: DocumentStatus;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface IsoDocumentVersion {
  id: number;
  version_number: number;
  original_filename: string;
  change_description?: string;
  uploaded_by_name: string;
  uploaded_at: string;
}

export interface IsoAccessControl {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  permission: 'VIEW' | 'EDIT' | 'ADMIN';
  granted_by_name: string;
  granted_at: string;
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

export interface Department {
  id: number;
  name: string;
  code: string;
  created_at: string;
}
