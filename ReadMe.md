Perfect! Here's a **clean, concise README-ready summary** of your database schema. You can copy this directly into your `README.md` file:

---

# PostgreSQL Database Schema Summary

This project uses PostgreSQL to manage projects, tasks, users, roles, and permissions. Below is a summary of the database structure.

---

## **Extensions & Functions**

- **Extension:** `pgcrypto` — for cryptographic functions.
- **Function:** `update_updated_at_column()` — auto-updates `updated_at` timestamp for certain tables.

---

## **Tables**

### **Users**

- **Columns:** `id` (PK), `full_name`, `email` (unique), `password`, `created_at`, `updated_at`

### **Roles**

- **Columns:** `role_id` (PK), `name` (unique), `permissions` (jsonb), `created_at`, `updated_at`

### **Permissions**

- **Columns:** `permission_id` (PK), `name` (unique), `description`

### **User Roles**

- **Columns:** `id` (PK), `user_id` (FK → users.id), `role_id` (FK → roles.role_id)
- **Unique Constraint:** `(user_id, role_id)`

### **Role Permissions**

- **Columns:** `id` (PK), `role_id` (FK → roles.role_id), `permission_id` (FK → permissions.permission_id)

### **Projects**

- **Columns:** `project_id` (PK), `title`, `start_date`, `end_date`, `status`, `created_by`, `approved_by`, `manager`, `completion_percent`, `created_at`, `updated_at`
- **Status Options:** `pending`, `in-progress`, `delayed`, `completed`

### **Activities**

- **Columns:** `activity_id` (PK), `project_id` (FK → projects.project_id), `activity_name`, `start_date`, `end_date`, `weight`, `status`, `created_at`, `updated_at`
- **Constraints:** `end_date >= start_date`

### **Human Resources**

- **Columns:** `id` (PK), `activity_id` (FK → activities.activity_id), `gender`, `amount`, `experience`, `department`, `created_at`, `updated_at`

### **Materials**

- **Columns:** `id` (PK), `activity_id` (FK → activities.activity_id), `resource_name`, `amount`, `specification`, `price`, `created_at`, `updated_at`

### **Tasks**

- **Columns:** `task_id` (PK), `title`, `project_id` (FK → projects.project_id), `activity_id` (FK → activities.activity_id), `status`, `created_at`, `updated_at`
- **Status Options:** `todo`, `in-progress`, `done`

### **Task Assignments**

- **Columns:** `assignment_id` (PK), `task_id` (FK → tasks.task_id), `user_id` (FK → users.id), `assigned_at`
- **Unique Constraint:** `(task_id, user_id)`

### **Project User Roles**

- **Columns:** `id` (PK), `project_id` (FK → projects.project_id), `user_id` (FK → users.id), `role_id` (FK → roles.role_id)
- **Unique Constraint:** `(project_id, user_id, role_id)`

---

## **Sequences**

- Auto-increment sequences for all integer primary keys.

---

## **Triggers**

- `update_updated_at_column()` applied to:
  `activities`, `human_resources`, `materials`, `projects`, `tasks`

---

## **Indexes**

- Task and assignment tables indexed for faster lookups:
  `idx_task_project`, `idx_task_activity`, `idx_assignment_task`, `idx_assignment_user`

---

## **Relationships**

- **Users ↔ Roles:** Many-to-many (`user_roles`)
- **Roles ↔ Permissions:** Many-to-many (`role_permissions`)
- **Projects ↔ Users:** Creator, approver, manager
- **Projects ↔ Activities ↔ Tasks:** Project has activities → activities have tasks
- **Tasks ↔ Users:** Many-to-many via `task_assignments`
- **Activities ↔ Human Resources & Materials:** One-to-many

---
