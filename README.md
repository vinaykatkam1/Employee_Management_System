# Employee Management

This repository contains a Spring Boot backend and a Vite + React frontend for an Employee Management system.

Quick start (development)

- Start backend (uses Supabase / Postgres when `supabase` profile is active):

```powershell
$env:SPRING_PROFILES_ACTIVE='supabase'
$env:SUPABASE_JDBC_URL='jdbc:postgresql://<host>:5432/<db>?sslmode=require'
$env:SUPABASE_USER='postgres'
$env:SUPABASE_PASSWORD='<your_db_password>'
.\mvnw spring-boot:run
```

- Start frontend (from repo root):

```powershell
npm --prefix frontend run dev
```

API base: `http://localhost:8080/api`

Security
- Do not commit secrets. Rotate any exposed DB passwords and store credentials in your environment or CI secrets.
- Use the `.gitignore` to avoid committing local files and `.env` files.

Building production artifacts
- Backend:

```powershell
.\mvnw package
```

- Frontend:

```powershell
npm --prefix frontend run build
```

Pushing to GitHub
- Create a remote repository on GitHub and then run:

```powershell
# replace with your repo URL
git remote add origin https://github.com/<your-username>/employee-management.git
git push -u origin main
```
# EmpStudio - Employee Management System

EmpStudio is a modern, full-stack Employee Management System designed to handle organizational structuring and employee profiles. It features a robust **Spring Boot** REST API backend, a normalized **MySQL** database configuration, and a responsive **React (Vite)** frontend styled with custom Glassmorphism Vanilla CSS.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Java 24 / Spring Boot 3.x, Spring Data JPA, Hibernate, Lombok, Spring Validation
- **Frontend**: React 19, Vite, HTML5, Vanilla CSS3 (Custom Glassmorphic Theme)
- **Database**: H2 by default (zero setup) or MySQL through an optional profile

---

## 📋 Prerequisites

To run this project locally, ensure you have the following installed:
1. **Java Runtime Environment (JRE) / JDK 21 or 24**
2. **Node.js (v20+) & npm**
3. **MySQL Server** only when you choose the optional MySQL profile

---

## 🚀 Getting Started

### 1. Database Setup
No database setup is required for the default development experience. The application
starts with a file-backed H2 database and persists data in `backend/data/`.

To use MySQL instead, create the database automatically at startup by setting the
following environment variables before starting the backend:

```powershell
$env:SPRING_PROFILES_ACTIVE = 'mysql'
$env:MYSQL_USER = 'root'
$env:MYSQL_PASSWORD = 'your-password'
```

The MySQL profile connects to `localhost:3306/employee_management_db`. Its settings
are located in `backend/src/main/resources/application-mysql.properties`.

### 2. Run the Spring Boot Backend
From the root workspace, navigate to the `backend/` directory and execute the Maven wrapper command:

```powershell
cd backend
# Build and run the application
.\mvnw spring-boot:run
```

- The API will start up on `http://localhost:8080`.
- **Automatic Seeding**: If the database tables are empty on startup, the backend automatically seeds initial departments, job roles, and employee records.

### 3. Run the React Frontend
In a new terminal window, navigate to the `frontend/` directory, install packages, and launch the Vite development server:

```powershell
cd frontend
# Install package dependencies (if not already done)
npm install
# Start local development server
npm run dev
```

- The frontend dashboard will launch on `http://localhost:5173`.
- Open your browser and navigate to `http://localhost:5173`.

---

## 🔗 REST API Reference

The backend exposes the following endpoints:

### Employee Management
- `GET /api/employees` - Retrieve employees (supports optional query parameters: `keyword`, `departmentId`, `roleId`)
- `GET /api/employees/{id}` - Get employee details
- `POST /api/employees` - Register a new employee (validated body)
- `PUT /api/employees/{id}` - Modify employee profile
- `DELETE /api/employees/{id}` - Remove an employee record

### Department Registry
- `GET /api/departments` - List departments with active employee counts
- `GET /api/departments/{id}` - Get department details
- `POST /api/departments` - Create a new department
- `PUT /api/departments/{id}` - Edit department details
- `DELETE /api/departments/{id}` - Delete department (guarded: fails if department has active employees)

### Role Catalog
- `GET /api/roles` - List job roles with employee counts
- `GET /api/roles/{id}` - Get role details
- `POST /api/roles` - Create a new role (validates base salary > 0)
- `PUT /api/roles/{id}` - Edit role details
- `DELETE /api/roles/{id}` - Delete role (guarded: fails if assigned to active employees)

---

## 🎨 Design Features
- **Responsive Dark Theme**: Fully optimized layout for desktop and tablet screens.
- **Micro-Animations**: Hover animations on dashboard cards, interactive tables, and button states.
- **Relational Integrity Protection**: Guarded deletion mechanisms on the backend prevent accidental orphaned references, pushing descriptive error payloads to the frontend toast handlers instead.
- **Glassmorphism Modals**: Translucent form overlays with backdrop-filters for record creation.
