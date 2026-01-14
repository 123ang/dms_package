-- ============================================================================
-- University Document Management Portal - Seed Data
-- ============================================================================
-- Run this after schema.sql to populate initial data
-- ============================================================================

-- ============================================================================
-- 1. DEPARTMENTS
-- ============================================================================
INSERT INTO departments (code, name, description) VALUES
('OYAGSB', 'Othman Yeop Abdullah Graduate School of Business', 'Graduate business school'),
('SBM', 'School of Business Management', 'Undergraduate and postgraduate business programs'),
('SEFB', 'School of Economics, Finance and Banking', 'Economics and finance programs'),
('COB', 'College of Business', 'Main business college'),
('SQS', 'School of Quantitative Sciences', 'Mathematics and statistics programs'),
('SMMTC', 'School of Multimedia Technology and Communication', 'Media and communication programs'),
('CAS', 'College of Arts and Sciences', 'Arts and sciences programs'),
('IT', 'Information Technology Department', 'IT support and infrastructure');

-- ============================================================================
-- 2. SUPER ADMIN USER
-- ============================================================================
-- Password: Admin@123 (bcrypt hash)
INSERT INTO users (email, password_hash, name, staff_id, is_active) VALUES
('admin@university.edu.my', '$2b$12$tBBcU5.jdfKsr0cXCV.KOueeSdm0cFWJMo3t4D/qLK90RMfzNKA76', 'System Administrator', 'ADMIN001', TRUE);

-- Get admin user ID and grant SUPER_ADMIN role
INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'SUPER_ADMIN', TRUE FROM users WHERE email = 'admin@university.edu.my';

-- ============================================================================
-- 3. DEMO USERS
-- ============================================================================
-- Password for all demo users: Demo@123
-- $2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

-- DMS Admin
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'dms.admin@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'DMS Administrator', 'DMS001', id, TRUE
FROM departments WHERE code = 'IT';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'DMS_ADMIN', TRUE FROM users WHERE email = 'dms.admin@university.edu.my';

-- QP Admin
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'qp.admin@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'QP Administrator', 'QP001', id, TRUE
FROM departments WHERE code = 'OYAGSB';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'QP_ADMIN', TRUE FROM users WHERE email = 'qp.admin@university.edu.my';

-- ISO Admin
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'iso.admin@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'ISO Administrator', 'ISO001', id, TRUE
FROM departments WHERE code = 'SQS';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'ISO_ADMIN', TRUE FROM users WHERE email = 'iso.admin@university.edu.my';

-- Coordinator
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'coordinator@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'Dr. Ahmad Coordinator', 'COORD001', id, TRUE
FROM departments WHERE code = 'OYAGSB';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'COORDINATOR', TRUE FROM users WHERE email = 'coordinator@university.edu.my';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'LECTURER', TRUE FROM users WHERE email = 'coordinator@university.edu.my';

-- Deputy Dean
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'deputy.dean@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'Prof. Fatimah Deputy Dean', 'DEAN001', id, TRUE
FROM departments WHERE code = 'OYAGSB';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'DEPUTY_DEAN', TRUE FROM users WHERE email = 'deputy.dean@university.edu.my';

-- Lecturer
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'lecturer@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'Dr. Aminah Lecturer', 'LEC001', id, TRUE
FROM departments WHERE code = 'OYAGSB';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'LECTURER', TRUE FROM users WHERE email = 'lecturer@university.edu.my';

-- DMS User
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'staff@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'En. Ali Staff', 'STAFF001', id, TRUE
FROM departments WHERE code = 'IT';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'DMS_USER', TRUE FROM users WHERE email = 'staff@university.edu.my';

-- ISO User
INSERT INTO users (email, password_hash, name, staff_id, department_id, is_active)
SELECT 'qa.officer@university.edu.my', '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
       'Puan Siti QA Officer', 'QA001', id, TRUE
FROM departments WHERE code = 'SQS';

INSERT INTO user_roles (user_id, role, is_active)
SELECT id, 'ISO_USER', TRUE FROM users WHERE email = 'qa.officer@university.edu.my';

-- ============================================================================
-- 4. QP SESSIONS
-- ============================================================================
INSERT INTO qp_sessions (code, name, is_active) VALUES
('A241', 'Semester 1 2024/2025', FALSE),
('A242', 'Semester 2 2024/2025', FALSE),
('A251', 'Semester 1 2025/2026', TRUE),
('A252', 'Semester 2 2025/2026', TRUE);

-- ============================================================================
-- 5. QP COURSES
-- ============================================================================
INSERT INTO qp_courses (code, name, department_id, is_active)
SELECT 'BPMN3123', 'Strategic Management', id, TRUE FROM departments WHERE code = 'OYAGSB';

INSERT INTO qp_courses (code, name, department_id, is_active)
SELECT 'BWFF2043', 'Advanced Financial Management', id, TRUE FROM departments WHERE code = 'OYAGSB';

INSERT INTO qp_courses (code, name, department_id, is_active)
SELECT 'BPMN1013', 'Principles of Management', id, TRUE FROM departments WHERE code = 'SBM';

INSERT INTO qp_courses (code, name, department_id, is_active)
SELECT 'BWBB3033', 'International Banking', id, TRUE FROM departments WHERE code = 'SEFB';

-- ============================================================================
-- 6. QP COURSE-ROLE MAPPINGS
-- ============================================================================
INSERT INTO qp_course_roles (course_id, coordinator_id, deputy_dean_id, is_active)
SELECT 
    c.id,
    coord.id,
    dean.id,
    TRUE
FROM qp_courses c
CROSS JOIN users coord
CROSS JOIN users dean
WHERE c.code = 'BPMN3123'
  AND coord.email = 'coordinator@university.edu.my'
  AND dean.email = 'deputy.dean@university.edu.my';

-- ============================================================================
-- 7. DMS ACCESS GROUPS
-- ============================================================================
INSERT INTO dms_groups (name, description) VALUES
('All Staff', 'All university staff members'),
('Management', 'Senior management and executives'),
('IT Department', 'IT support staff'),
('Finance Team', 'Finance and accounting staff'),
('HR Team', 'Human resources staff');

-- Add DMS admin to all groups
INSERT INTO dms_user_groups (user_id, group_id)
SELECT u.id, g.id
FROM users u
CROSS JOIN dms_groups g
WHERE u.email = 'dms.admin@university.edu.my';

-- Add staff user to relevant groups
INSERT INTO dms_user_groups (user_id, group_id)
SELECT u.id, g.id
FROM users u
CROSS JOIN dms_groups g
WHERE u.email = 'staff@university.edu.my'
  AND g.name IN ('All Staff', 'IT Department');

-- ============================================================================
-- 8. ISO ACCESS GROUPS
-- ============================================================================
INSERT INTO iso_groups (name, description) VALUES
('Quality Assurance Team', 'QA officers and ISO coordinators'),
('Internal Auditors', 'Staff who conduct internal audits'),
('Senate Members', 'University senate members'),
('Management', 'Senior management'),
('All Staff', 'All staff for general ISO documents');

-- Add ISO admin to all groups
INSERT INTO iso_user_groups (user_id, group_id)
SELECT u.id, g.id
FROM users u
CROSS JOIN iso_groups g
WHERE u.email = 'iso.admin@university.edu.my';

-- Add QA officer to relevant groups
INSERT INTO iso_user_groups (user_id, group_id)
SELECT u.id, g.id
FROM users u
CROSS JOIN iso_groups g
WHERE u.email = 'qa.officer@university.edu.my'
  AND g.name IN ('Quality Assurance Team', 'All Staff');

-- ============================================================================
-- 9. ISO DOCUMENT SETS
-- ============================================================================
INSERT INTO iso_document_sets (title, category, description, sort_order, created_by)
SELECT 'ISO 9001:2015 Quality Manual', 'Quality Management', 
       'Main quality management system documentation', 1, id
FROM users WHERE email = 'iso.admin@university.edu.my';

INSERT INTO iso_document_sets (title, category, description, sort_order, created_by)
SELECT 'Internal Audit Reports', 'Audit', 
       'Internal audit reports and findings', 2, id
FROM users WHERE email = 'iso.admin@university.edu.my';

INSERT INTO iso_document_sets (title, category, description, sort_order, created_by)
SELECT 'Management Review Minutes', 'Administration', 
       'Management review meeting minutes', 3, id
FROM users WHERE email = 'iso.admin@university.edu.my';

INSERT INTO iso_document_sets (title, category, description, sort_order, created_by)
SELECT 'Procedures and Guidelines', 'Operations', 
       'Standard operating procedures', 4, id
FROM users WHERE email = 'iso.admin@university.edu.my';

-- ============================================================================
-- 10. ISO DOCUMENT SET - GROUP PERMISSIONS
-- ============================================================================
-- Quality Manual - accessible by QA Team and Management
INSERT INTO iso_document_set_groups (document_set_id, group_id, can_download)
SELECT ds.id, g.id, TRUE
FROM iso_document_sets ds
CROSS JOIN iso_groups g
WHERE ds.title = 'ISO 9001:2015 Quality Manual'
  AND g.name IN ('Quality Assurance Team', 'Management');

-- Internal Audit Reports - accessible by QA Team and Internal Auditors
INSERT INTO iso_document_set_groups (document_set_id, group_id, can_download)
SELECT ds.id, g.id, TRUE
FROM iso_document_sets ds
CROSS JOIN iso_groups g
WHERE ds.title = 'Internal Audit Reports'
  AND g.name IN ('Quality Assurance Team', 'Internal Auditors');

-- Management Review Minutes - accessible by Senate and Management
INSERT INTO iso_document_set_groups (document_set_id, group_id, can_download)
SELECT ds.id, g.id, TRUE
FROM iso_document_sets ds
CROSS JOIN iso_groups g
WHERE ds.title = 'Management Review Minutes'
  AND g.name IN ('Senate Members', 'Management');

-- Procedures - accessible by all
INSERT INTO iso_document_set_groups (document_set_id, group_id, can_download)
SELECT ds.id, g.id, TRUE
FROM iso_document_sets ds
CROSS JOIN iso_groups g
WHERE ds.title = 'Procedures and Guidelines';

-- ============================================================================
-- 11. SAMPLE ISO DOCUMENTS (Without files)
-- ============================================================================
INSERT INTO iso_documents (document_set_id, title, doc_code, created_by)
SELECT ds.id, 'Quality Manual', 'QM-001', u.id
FROM iso_document_sets ds
CROSS JOIN users u
WHERE ds.title = 'ISO 9001:2015 Quality Manual'
  AND u.email = 'iso.admin@university.edu.my';

INSERT INTO iso_documents (document_set_id, title, doc_code, created_by)
SELECT ds.id, 'Document Control Procedure', 'QP-001', u.id
FROM iso_document_sets ds
CROSS JOIN users u
WHERE ds.title = 'ISO 9001:2015 Quality Manual'
  AND u.email = 'iso.admin@university.edu.my';

INSERT INTO iso_documents (document_set_id, title, doc_code, created_by)
SELECT ds.id, 'Internal Audit Procedure', 'QP-002', u.id
FROM iso_document_sets ds
CROSS JOIN users u
WHERE ds.title = 'Procedures and Guidelines'
  AND u.email = 'iso.admin@university.edu.my';

-- ============================================================================
-- 12. INITIAL AUDIT LOG ENTRIES
-- ============================================================================
INSERT INTO dms_audit_logs (user_id, action, entity_type, entity_id, details)
SELECT id, 'SYSTEM_INIT', 'SYSTEM', NULL, '{"message": "DMS module initialized with seed data"}'::jsonb
FROM users WHERE email = 'admin@university.edu.my';

INSERT INTO qp_audit_logs (user_id, action, entity_type, entity_id, details)
SELECT id, 'SYSTEM_INIT', 'SYSTEM', NULL, '{"message": "QP Workflow module initialized with seed data"}'::jsonb
FROM users WHERE email = 'admin@university.edu.my';

INSERT INTO iso_audit_logs (user_id, action, entity_type, entity_id, details)
SELECT id, 'SYSTEM_INIT', 'SYSTEM', NULL, '{"message": "ISO module initialized with seed data"}'::jsonb
FROM users WHERE email = 'admin@university.edu.my';

-- ============================================================================
-- END OF SEED DATA
-- ============================================================================
-- 
-- Demo Account Credentials:
-- ===========================
-- Super Admin:    admin@university.edu.my / Admin@123
-- DMS Admin:      dms.admin@university.edu.my / Demo@123
-- QP Admin:       qp.admin@university.edu.my / Demo@123
-- ISO Admin:      iso.admin@university.edu.my / Demo@123
-- Coordinator:    coordinator@university.edu.my / Demo@123
-- Deputy Dean:    deputy.dean@university.edu.my / Demo@123
-- Lecturer:       lecturer@university.edu.my / Demo@123
-- Staff (DMS):    staff@university.edu.my / Demo@123
-- QA Officer:     qa.officer@university.edu.my / Demo@123
-- 
-- ============================================================================
