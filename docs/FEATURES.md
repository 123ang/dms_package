# University Document Management Portal - Feature List

## 1.0 Portal Module (Central Hub)

### 1.1 Authentication & Security
| # | Feature |
|---|---------|
| i. | User login with email and password |
| ii. | JWT-based authentication with access and refresh tokens |
| iii. | Secure password hashing using bcrypt |
| iv. | Session management with automatic logout |
| v. | Password change functionality |
| vi. | Forgot password with email reset |

### 1.2 Dashboard
| # | Feature |
|---|---------|
| i. | Portal dashboard with module tiles |
| ii. | Display accessible modules based on user roles |
| iii. | Quick statistics for each module |
| iv. | Recent activity overview |
| v. | Welcome message with user name |

### 1.3 User Profile
| # | Feature |
|---|---------|
| i. | View and edit personal profile |
| ii. | Change password |
| iii. | View assigned roles and permissions |
| iv. | View department information |

### 1.4 User Management (Super Admin)
| # | Feature |
|---|---------|
| i. | View all users in the system |
| ii. | Create new user accounts |
| iii. | Edit user information |
| iv. | Activate/deactivate user accounts |
| v. | Assign multiple roles to users |
| vi. | Remove roles from users |
| vii. | Filter users by department, role, status |
| viii. | Search users by name, email, staff ID |
| ix. | Export user list |

### 1.5 Department Management (Super Admin)
| # | Feature |
|---|---------|
| i. | View all departments |
| ii. | Create new departments |
| iii. | Edit department information |
| iv. | Activate/deactivate departments |
| v. | View users in each department |

---

## 2.0 DMS Module (Document Storage)

### 2.1 File Management
| # | Feature |
|---|---------|
| i. | Upload single or multiple files |
| ii. | Download files |
| iii. | Rename files |
| iv. | Delete files (soft delete to trash) |
| v. | Move files between folders |
| vi. | Copy files to other folders |
| vii. | Star/favorite files |
| viii. | View file details (size, type, dates) |
| ix. | File preview (images, PDFs) |
| x. | Drag and drop file upload |
| xi. | File upload progress indicator |

### 2.2 Folder Management
| # | Feature |
|---|---------|
| i. | Create folders |
| ii. | Create nested folders (hierarchy) |
| iii. | Rename folders |
| iv. | Delete folders |
| v. | Move folders |
| vi. | View folder contents |
| vii. | Breadcrumb navigation |

### 2.3 File Sharing
| # | Feature |
|---|---------|
| i. | Share files with specific users |
| ii. | Share files with access groups |
| iii. | Generate shareable links |
| iv. | Set link password protection |
| v. | Set link expiration date |
| vi. | Set permission level (view, edit) |
| vii. | View shared files list |
| viii. | Revoke file shares |
| ix. | "Shared with Me" section |

### 2.4 Trash & Recovery
| # | Feature |
|---|---------|
| i. | View deleted files in trash |
| ii. | Restore files from trash |
| iii. | Permanently delete files |
| iv. | Auto-delete after 30 days |

### 2.5 Search & Filter
| # | Feature |
|---|---------|
| i. | Search files by name |
| ii. | Filter by file type |
| iii. | Filter by date range |
| iv. | Filter by owner |
| v. | Sort by name, date, size |
| vi. | Grid and list view toggle |

### 2.6 Access Groups (DMS Admin)
| # | Feature |
|---|---------|
| i. | Create access groups |
| ii. | Edit access groups |
| iii. | Delete access groups |
| iv. | Add users to groups |
| v. | Remove users from groups |
| vi. | Assign folder permissions to groups |

### 2.7 Audit Logs (DMS Admin)
| # | Feature |
|---|---------|
| i. | View all DMS activities |
| ii. | Filter by action type |
| iii. | Filter by user |
| iv. | Filter by date range |
| v. | Export audit logs |

---

## 3.0 QP Workflow Module (Academic Documents)

### 3.1 Document Submission
| # | Feature |
|---|---------|
| i. | Create new QP submission |
| ii. | Select session, department, course |
| iii. | Select type of study (Undergraduate/Postgraduate) |
| iv. | Upload QP004 series documents (Test Spec, Final Exam, Answer Scheme) |
| v. | Upload QP005 series documents (Appointment, Schedule, Syllabus, SOW, etc.) |
| vi. | Mark optional documents as "Not Applicable" |
| vii. | Add GROUP section with multiple groups |
| viii. | Upload GROUP documents (Final Mark, Student List, Attendance, etc.) |
| ix. | Save submission as draft |
| x. | Submit for review |
| xi. | View submission status |
| xii. | Edit draft submissions |
| xiii. | Delete draft submissions |

### 3.2 My Submissions
| # | Feature |
|---|---------|
| i. | View all my submissions |
| ii. | Filter by status |
| iii. | Filter by session |
| iv. | Filter by course |
| v. | View submission details |
| vi. | Track submission progress |
| vii. | View rejection reasons |
| viii. | Resubmit rejected documents |

### 3.3 Coordinator Review
| # | Feature |
|---|---------|
| i. | View submissions pending review |
| ii. | View only assigned courses |
| iii. | View submission details |
| iv. | Download submitted documents |
| v. | Approve submission |
| vi. | Reject submission with reason |
| vii. | View submission history |

### 3.4 Deputy Dean Endorsement
| # | Feature |
|---|---------|
| i. | View coordinator-approved submissions |
| ii. | View only assigned courses |
| iii. | View submission details |
| iv. | Download submitted documents |
| v. | Endorse submission |
| vi. | Reject submission with reason |
| vii. | View submission history |

### 3.5 Review Dashboard
| # | Feature |
|---|---------|
| i. | Table view of all submissions |
| ii. | Show document completion indicators |
| iii. | Filter by status, session, department, course |
| iv. | Search by lecturer name, course code |
| v. | Sort by date, status |
| vi. | Export submissions report |

### 3.6 Session Management (QP Admin)
| # | Feature |
|---|---------|
| i. | View all sessions |
| ii. | Create new sessions |
| iii. | Edit sessions |
| iv. | Activate/deactivate sessions |

### 3.7 Course Management (QP Admin)
| # | Feature |
|---|---------|
| i. | View all courses |
| ii. | Create new courses |
| iii. | Edit courses |
| iv. | Assign courses to departments |
| v. | Activate/deactivate courses |

### 3.8 Course-Role Mapping (QP Admin)
| # | Feature |
|---|---------|
| i. | View all course-role mappings |
| ii. | Assign coordinator to course |
| iii. | Assign deputy dean to course |
| iv. | Update mappings |
| v. | Remove mappings |

### 3.9 Audit Logs (QP Admin)
| # | Feature |
|---|---------|
| i. | View all QP workflow activities |
| ii. | Filter by action type |
| iii. | Filter by user |
| iv. | Filter by date range |
| v. | Track submission status changes |
| vi. | Export audit logs |

---

## 4.0 ISO Module (Quality Documents)

### 4.1 Document Sets
| # | Feature |
|---|---------|
| i. | View accessible document sets |
| ii. | Browse documents within sets |
| iii. | Search document sets |
| iv. | Filter by category |
| v. | Sort by name, date |

### 4.2 Document Viewing
| # | Feature |
|---|---------|
| i. | View document details |
| ii. | View document code |
| iii. | View current version |
| iv. | View version history |
| v. | Download current version |
| vi. | Download specific versions |
| vii. | View change notes |

### 4.3 My Documents
| # | Feature |
|---|---------|
| i. | View all documents accessible to user |
| ii. | Based on group membership |
| iii. | Quick access to frequently viewed |
| iv. | Search within accessible documents |

### 4.4 Document Set Management (ISO Admin)
| # | Feature |
|---|---------|
| i. | Create document sets |
| ii. | Edit document sets |
| iii. | Delete document sets |
| iv. | Set category and description |
| v. | Set sort order |
| vi. | Assign access groups |

### 4.5 Document Management (ISO Admin)
| # | Feature |
|---|---------|
| i. | Create documents within sets |
| ii. | Edit document information |
| iii. | Delete documents |
| iv. | Assign document codes |
| v. | Upload new versions |
| vi. | Set current version |
| vii. | Add change notes |

### 4.6 Version Control
| # | Feature |
|---|---------|
| i. | Major and minor version numbers |
| ii. | Version labels (1.0, 1.1, 2.0) |
| iii. | Change notes per version |
| iv. | File integrity checksum (SHA256) |
| v. | Version history tracking |
| vi. | Set active/current version |

### 4.7 Access Groups (ISO Admin)
| # | Feature |
|---|---------|
| i. | Create access groups |
| ii. | Edit access groups |
| iii. | Delete access groups |
| iv. | Add users to groups |
| v. | Remove users from groups |
| vi. | Assign document sets to groups |
| vii. | Set download permissions |

### 4.8 Audit Logs (ISO Admin)
| # | Feature |
|---|---------|
| i. | View all ISO module activities |
| ii. | Track document downloads |
| iii. | Track version uploads |
| iv. | Filter by action type |
| v. | Filter by user |
| vi. | Filter by date range |
| vii. | Export audit logs |

---

## 5.0 Common Technical Features

### 5.1 Security
| # | Feature |
|---|---------|
| i. | JWT-based authentication |
| ii. | Role-based access control (RBAC) |
| iii. | Password hashing (bcrypt) |
| iv. | HTTPS/TLS encryption |
| v. | Input validation and sanitization |
| vi. | SQL injection prevention |
| vii. | XSS prevention |
| viii. | CORS configuration |
| ix. | Rate limiting |

### 5.2 User Interface
| # | Feature |
|---|---------|
| i. | Responsive design (desktop, tablet, mobile) |
| ii. | Modern UI with Material Design |
| iii. | Dark/light mode toggle |
| iv. | Loading indicators |
| v. | Error notifications |
| vi. | Success notifications |
| vii. | Confirmation dialogs |

### 5.3 Performance
| # | Feature |
|---|---------|
| i. | Pagination for large lists |
| ii. | Lazy loading |
| iii. | File upload chunking |
| iv. | Database query optimization |
| v. | Index optimization |

### 5.4 Administration
| # | Feature |
|---|---------|
| i. | Separate audit logs per module |
| ii. | User activity tracking |
| iii. | IP address logging |
| iv. | Timestamp tracking |
| v. | Export capabilities |

---

## Feature Summary

| Module | Features |
|--------|----------|
| Portal | 28 features |
| DMS | 46 features |
| QP Workflow | 54 features |
| ISO | 40 features |
| Technical | 22 features |
| **Total** | **190 features** |

---

**Document Version**: 1.0  
**Last Updated**: January 2026
