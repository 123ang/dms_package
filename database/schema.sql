-- ============================================================================
-- University Document Management Portal - PostgreSQL Database Schema
-- ============================================================================
-- Version: 1.0
-- Database: PostgreSQL 15+
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For full-text search optimization

-- ============================================================================
-- SECTION 1: SHARED TABLES (Used across all modules)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1.1 Users Table
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    staff_id VARCHAR(50),
    phone VARCHAR(20),
    department_id UUID,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_users_active ON users(is_active);

-- ----------------------------------------------------------------------------
-- 1.2 Departments Table (Shared across modules)
-- ----------------------------------------------------------------------------
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_departments_code ON departments(code);

-- Add foreign key for users.department_id
ALTER TABLE users ADD CONSTRAINT fk_users_department 
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- 1.3 User Roles Table (Module-specific roles)
-- ----------------------------------------------------------------------------
CREATE TYPE role_type AS ENUM (
    'SUPER_ADMIN',
    'DMS_ADMIN',
    'DMS_USER',
    'QP_ADMIN',
    'COORDINATOR',
    'DEPUTY_DEAN',
    'LECTURER',
    'ISO_ADMIN',
    'ISO_USER'
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role role_type NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, role)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);

-- ----------------------------------------------------------------------------
-- 1.4 Refresh Tokens Table (For JWT refresh)
-- ----------------------------------------------------------------------------
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);

-- ============================================================================
-- SECTION 2: DMS MODULE TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 2.1 DMS Access Groups
-- ----------------------------------------------------------------------------
CREATE TABLE dms_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 2.2 DMS User-Group Mapping
-- ----------------------------------------------------------------------------
CREATE TABLE dms_user_groups (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID NOT NULL REFERENCES dms_groups(id) ON DELETE CASCADE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    added_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, group_id)
);

CREATE INDEX idx_dms_user_groups_user ON dms_user_groups(user_id);
CREATE INDEX idx_dms_user_groups_group ON dms_user_groups(group_id);

-- ----------------------------------------------------------------------------
-- 2.3 DMS Folders
-- ----------------------------------------------------------------------------
CREATE TABLE dms_folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES dms_folders(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES users(id),
    is_shared BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dms_folders_parent ON dms_folders(parent_id);
CREATE INDEX idx_dms_folders_owner ON dms_folders(owner_id);

-- ----------------------------------------------------------------------------
-- 2.4 DMS Folder-Group Permissions
-- ----------------------------------------------------------------------------
CREATE TYPE permission_level AS ENUM ('VIEW', 'EDIT', 'ADMIN');

CREATE TABLE dms_folder_groups (
    folder_id UUID NOT NULL REFERENCES dms_folders(id) ON DELETE CASCADE,
    group_id UUID NOT NULL REFERENCES dms_groups(id) ON DELETE CASCADE,
    permission permission_level DEFAULT 'VIEW',
    PRIMARY KEY (folder_id, group_id)
);

-- ----------------------------------------------------------------------------
-- 2.5 DMS Files
-- ----------------------------------------------------------------------------
CREATE TABLE dms_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    folder_id UUID REFERENCES dms_folders(id) ON DELETE SET NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    file_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100),
    size_bytes BIGINT NOT NULL,
    is_starred BOOLEAN DEFAULT FALSE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dms_files_folder ON dms_files(folder_id);
CREATE INDEX idx_dms_files_owner ON dms_files(owner_id);
CREATE INDEX idx_dms_files_deleted ON dms_files(is_deleted);
CREATE INDEX idx_dms_files_name_trgm ON dms_files USING gin(name gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 2.6 DMS File Shares
-- ----------------------------------------------------------------------------
CREATE TABLE dms_file_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES dms_files(id) ON DELETE CASCADE,
    shared_with_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    shared_with_group_id UUID REFERENCES dms_groups(id) ON DELETE CASCADE,
    permission permission_level DEFAULT 'VIEW',
    share_link VARCHAR(100) UNIQUE,
    link_password_hash VARCHAR(255),
    expires_at TIMESTAMP,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_share_target CHECK (
        (shared_with_user_id IS NOT NULL AND shared_with_group_id IS NULL) OR
        (shared_with_user_id IS NULL AND shared_with_group_id IS NOT NULL) OR
        (share_link IS NOT NULL)
    )
);

CREATE INDEX idx_dms_file_shares_file ON dms_file_shares(file_id);
CREATE INDEX idx_dms_file_shares_user ON dms_file_shares(shared_with_user_id);
CREATE INDEX idx_dms_file_shares_link ON dms_file_shares(share_link);

-- ----------------------------------------------------------------------------
-- 2.7 DMS Audit Logs
-- ----------------------------------------------------------------------------
CREATE TABLE dms_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dms_audit_user ON dms_audit_logs(user_id);
CREATE INDEX idx_dms_audit_action ON dms_audit_logs(action);
CREATE INDEX idx_dms_audit_created ON dms_audit_logs(created_at);

-- ============================================================================
-- SECTION 3: QP WORKFLOW MODULE TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 3.1 QP Sessions (Academic sessions)
-- ----------------------------------------------------------------------------
CREATE TABLE qp_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_sessions_code ON qp_sessions(code);

-- ----------------------------------------------------------------------------
-- 3.2 QP Courses
-- ----------------------------------------------------------------------------
CREATE TABLE qp_courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    department_id UUID NOT NULL REFERENCES departments(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_courses_code ON qp_courses(code);
CREATE INDEX idx_qp_courses_department ON qp_courses(department_id);

-- ----------------------------------------------------------------------------
-- 3.3 QP Course-Role Mappings
-- ----------------------------------------------------------------------------
CREATE TABLE qp_course_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES qp_courses(id) ON DELETE CASCADE,
    coordinator_id UUID REFERENCES users(id) ON DELETE SET NULL,
    deputy_dean_id UUID REFERENCES users(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(course_id)
);

CREATE INDEX idx_qp_course_roles_course ON qp_course_roles(course_id);
CREATE INDEX idx_qp_course_roles_coordinator ON qp_course_roles(coordinator_id);
CREATE INDEX idx_qp_course_roles_dean ON qp_course_roles(deputy_dean_id);

-- ----------------------------------------------------------------------------
-- 3.4 QP Submissions
-- ----------------------------------------------------------------------------
CREATE TYPE qp_status AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'COORDINATOR_APPROVED',
    'DEAN_ENDORSED',
    'REJECTED'
);

CREATE TYPE study_type AS ENUM ('UNDERGRADUATE', 'POSTGRADUATE');

CREATE TABLE qp_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lecturer_id UUID NOT NULL REFERENCES users(id),
    session_id UUID NOT NULL REFERENCES qp_sessions(id),
    department_id UUID NOT NULL REFERENCES departments(id),
    course_id UUID NOT NULL REFERENCES qp_courses(id),
    study_type study_type NOT NULL,
    status qp_status DEFAULT 'DRAFT',
    current_assignee_id UUID REFERENCES users(id),
    submitted_at TIMESTAMP,
    coordinator_approved_at TIMESTAMP,
    coordinator_approved_by UUID REFERENCES users(id),
    dean_endorsed_at TIMESTAMP,
    dean_endorsed_by UUID REFERENCES users(id),
    rejected_at TIMESTAMP,
    rejected_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_submissions_lecturer ON qp_submissions(lecturer_id);
CREATE INDEX idx_qp_submissions_session ON qp_submissions(session_id);
CREATE INDEX idx_qp_submissions_course ON qp_submissions(course_id);
CREATE INDEX idx_qp_submissions_status ON qp_submissions(status);
CREATE INDEX idx_qp_submissions_assignee ON qp_submissions(current_assignee_id);

-- ----------------------------------------------------------------------------
-- 3.5 QP Submission Documents
-- ----------------------------------------------------------------------------
CREATE TABLE qp_submission_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES qp_submissions(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    is_not_applicable BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES users(id)
);

CREATE INDEX idx_qp_docs_submission ON qp_submission_documents(submission_id);
CREATE INDEX idx_qp_docs_type ON qp_submission_documents(document_type);

-- ----------------------------------------------------------------------------
-- 3.6 QP Submission Groups (For GROUP section documents)
-- ----------------------------------------------------------------------------
CREATE TABLE qp_submission_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID NOT NULL REFERENCES qp_submissions(id) ON DELETE CASCADE,
    group_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_sub_groups_submission ON qp_submission_groups(submission_id);

-- ----------------------------------------------------------------------------
-- 3.7 QP Group Documents
-- ----------------------------------------------------------------------------
CREATE TABLE qp_group_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID NOT NULL REFERENCES qp_submission_groups(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_group_docs_group ON qp_group_documents(group_id);

-- ----------------------------------------------------------------------------
-- 3.8 QP Audit Logs
-- ----------------------------------------------------------------------------
CREATE TABLE qp_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qp_audit_user ON qp_audit_logs(user_id);
CREATE INDEX idx_qp_audit_action ON qp_audit_logs(action);
CREATE INDEX idx_qp_audit_created ON qp_audit_logs(created_at);

-- ============================================================================
-- SECTION 4: ISO MODULE TABLES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 4.1 ISO Access Groups
-- ----------------------------------------------------------------------------
CREATE TABLE iso_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 4.2 ISO User-Group Mapping
-- ----------------------------------------------------------------------------
CREATE TABLE iso_user_groups (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID NOT NULL REFERENCES iso_groups(id) ON DELETE CASCADE,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    added_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, group_id)
);

CREATE INDEX idx_iso_user_groups_user ON iso_user_groups(user_id);
CREATE INDEX idx_iso_user_groups_group ON iso_user_groups(group_id);

-- ----------------------------------------------------------------------------
-- 4.3 ISO Document Sets
-- ----------------------------------------------------------------------------
CREATE TABLE iso_document_sets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    sort_order INT DEFAULT 0,
    created_by UUID NOT NULL REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_iso_doc_sets_category ON iso_document_sets(category);
CREATE INDEX idx_iso_doc_sets_sort ON iso_document_sets(sort_order);
CREATE INDEX idx_iso_doc_sets_title_trgm ON iso_document_sets USING gin(title gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 4.4 ISO Document Set-Group Permissions
-- ----------------------------------------------------------------------------
CREATE TABLE iso_document_set_groups (
    document_set_id UUID NOT NULL REFERENCES iso_document_sets(id) ON DELETE CASCADE,
    group_id UUID NOT NULL REFERENCES iso_groups(id) ON DELETE CASCADE,
    can_download BOOLEAN DEFAULT TRUE,
    PRIMARY KEY (document_set_id, group_id)
);

CREATE INDEX idx_iso_set_groups_set ON iso_document_set_groups(document_set_id);
CREATE INDEX idx_iso_set_groups_group ON iso_document_set_groups(group_id);

-- ----------------------------------------------------------------------------
-- 4.5 ISO Documents
-- ----------------------------------------------------------------------------
CREATE TABLE iso_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_set_id UUID NOT NULL REFERENCES iso_document_sets(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    doc_code VARCHAR(50),
    current_version_id UUID,
    created_by UUID NOT NULL REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_iso_docs_set ON iso_documents(document_set_id);
CREATE INDEX idx_iso_docs_code ON iso_documents(doc_code);
CREATE INDEX idx_iso_docs_title_trgm ON iso_documents USING gin(title gin_trgm_ops);

-- ----------------------------------------------------------------------------
-- 4.6 ISO Document Versions
-- ----------------------------------------------------------------------------
CREATE TABLE iso_document_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID NOT NULL REFERENCES iso_documents(id) ON DELETE CASCADE,
    version_major INT NOT NULL DEFAULT 1,
    version_minor INT NOT NULL DEFAULT 0,
    version_label VARCHAR(20) NOT NULL,
    change_notes TEXT,
    file_path VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100),
    size_bytes BIGINT NOT NULL,
    checksum_sha256 CHAR(64),
    is_current BOOLEAN DEFAULT FALSE,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(document_id, version_label)
);

CREATE INDEX idx_iso_versions_doc ON iso_document_versions(document_id);
CREATE INDEX idx_iso_versions_current ON iso_document_versions(is_current);

-- Add foreign key for current_version_id
ALTER TABLE iso_documents ADD CONSTRAINT fk_iso_docs_current_version 
    FOREIGN KEY (current_version_id) REFERENCES iso_document_versions(id) ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- 4.7 ISO Audit Logs
-- ----------------------------------------------------------------------------
CREATE TABLE iso_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_iso_audit_user ON iso_audit_logs(user_id);
CREATE INDEX idx_iso_audit_action ON iso_audit_logs(action);
CREATE INDEX idx_iso_audit_created ON iso_audit_logs(created_at);

-- ============================================================================
-- SECTION 5: FUNCTIONS AND TRIGGERS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 5.1 Function to update updated_at timestamp
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON departments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dms_folders_updated_at BEFORE UPDATE ON dms_folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dms_files_updated_at BEFORE UPDATE ON dms_files
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dms_groups_updated_at BEFORE UPDATE ON dms_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qp_sessions_updated_at BEFORE UPDATE ON qp_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qp_courses_updated_at BEFORE UPDATE ON qp_courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qp_submissions_updated_at BEFORE UPDATE ON qp_submissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_qp_course_roles_updated_at BEFORE UPDATE ON qp_course_roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_iso_groups_updated_at BEFORE UPDATE ON iso_groups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_iso_document_sets_updated_at BEFORE UPDATE ON iso_document_sets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_iso_documents_updated_at BEFORE UPDATE ON iso_documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SECTION 6: VIEWS FOR COMMON QUERIES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 6.1 User with roles view
-- ----------------------------------------------------------------------------
CREATE VIEW v_users_with_roles AS
SELECT 
    u.id,
    u.email,
    u.name,
    u.staff_id,
    u.department_id,
    d.code as department_code,
    d.name as department_name,
    u.is_active,
    u.last_login_at,
    ARRAY_AGG(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL) as roles
FROM users u
LEFT JOIN departments d ON u.department_id = d.id
LEFT JOIN user_roles ur ON u.id = ur.user_id AND ur.is_active = TRUE
GROUP BY u.id, d.code, d.name;

-- ----------------------------------------------------------------------------
-- 6.2 QP Submissions with details view
-- ----------------------------------------------------------------------------
CREATE VIEW v_qp_submissions_detail AS
SELECT 
    s.id,
    s.status,
    s.study_type,
    s.submitted_at,
    s.coordinator_approved_at,
    s.dean_endorsed_at,
    s.rejected_at,
    s.rejection_reason,
    s.created_at,
    u.id as lecturer_id,
    u.name as lecturer_name,
    u.email as lecturer_email,
    sess.id as session_id,
    sess.code as session_code,
    sess.name as session_name,
    dept.id as department_id,
    dept.code as department_code,
    dept.name as department_name,
    c.id as course_id,
    c.code as course_code,
    c.name as course_name,
    assignee.name as current_assignee_name
FROM qp_submissions s
JOIN users u ON s.lecturer_id = u.id
JOIN qp_sessions sess ON s.session_id = sess.id
JOIN departments dept ON s.department_id = dept.id
JOIN qp_courses c ON s.course_id = c.id
LEFT JOIN users assignee ON s.current_assignee_id = assignee.id;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
