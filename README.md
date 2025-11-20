# 🏖️ Vacations Management System

A full-stack web application for managing vacation packages with role-based access control (User/Admin), follow functionality, and comprehensive reporting.

---

## 📋 Project Overview

This system allows:
- **Users** to browse vacations, follow/unfollow destinations they're interested in
- **Admins** to manage vacation packages (CRUD operations) and view detailed reports with CSV export

---

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express** - RESTful API
- **TypeScript** - Type-safe development
- **MySQL** - Relational database
- **Sequelize** - ORM with TypeScript decorators
- **JWT** - Authentication & authorization
- **bcryptjs** - Password hashing
- **Joi** - Request validation
- **Socket.IO** - Real-time updates
- **AWS S3 (LocalStack)** - Image storage
- **express-fileupload** - File upload handling

### Frontend
- **React** - UI library
- **TypeScript** - Type-safe components
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time updates
- **CSS3** - Modern styling with gradients

### DevOps
- **Docker** + **Docker Compose** - Containerization
- **Vite** - Fast build tool
- **LocalStack** - AWS S3 emulation

---

## 📊 Database Schema

### Tables

#### `roles`
- `id` (PK, auto-increment)
- `role_name` (User/Admin)

#### `users`
- `id` (PK, auto-increment)
- `first_name`, `last_name`, `username` (unique), `email` (unique)
- `password` (hashed)
- `role_id` (FK → roles)

#### `vacations`
- `id` (PK, auto-increment)
- `destination`, `description`
- `start_date`, `end_date`
- `price`, `image_file_name`

#### `followers` (junction table)
- `user_id` (FK → users)
- `vacation_id` (FK → vacations)
- Composite primary key: (`user_id`, `vacation_id`)

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Git

### Run with Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/EytanA1983/45782-1-project-3.git
cd "Project 3"

# Start all services
docker compose up -d

# Check status
docker compose ps
```

**Access the application:**
- Frontend: http://localhost:3013
- Backend API: http://localhost:3021
- Database: localhost:3310
- LocalStack S3: localhost:4566

**Default Test Credentials:**

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | `admin`  | `admin123` |
| User  | `john`   | `admin123` |
| User  | `jane`   | `admin123` |

> **Note:** All test users use the same password for development convenience.

---

## 🔧 Development Setup

### Backend

```bash
cd backend
npm install
npm run dev      # Development mode
npm run build    # Production build
```

**Environment:** `backend/config/default.json` or `compose.json`

### Frontend

```bash
cd frontend
npm install
npm run dev      # Development mode (port 5173)
npm run build    # Production build
```

**Environment Files:**

Create `.env` or `.env.compose` file in `frontend/` directory:

```bash
# frontend/.env (for local development)
VITE_REST_SERVER_URL=http://localhost:3021

# frontend/.env.compose (for Docker Compose build)
VITE_REST_SERVER_URL=http://localhost:3021
```

> **Important:** The `.env.compose` file is used during `npm run build:compose` for Docker builds.
> Make sure to create this file before building the Docker image.

---

## 📡 API Endpoints

### Authentication
- `POST /auth/register` - Register new user (requires unique email & username)
- `POST /auth/login` - Login (returns JWT)

### Vacations (Protected)
- `GET /vacations` - Get all vacations (with follow status)
- `GET /vacations/:id` - Get vacation by ID
- `POST /vacations` - Create vacation (Admin only, supports image upload)
- `PUT /vacations/:id` - Update vacation (Admin only, supports image upload)
- `DELETE /vacations/:id` - Delete vacation (Admin only)

### Followers (User only)
- `POST /followers/:vacationId` - Follow vacation (triggers Socket.IO event)
- `DELETE /followers/:vacationId` - Unfollow vacation (triggers Socket.IO event)

### Reports (Admin only)
- `GET /reports` - Get vacations with follower counts
- `GET /reports/csv` - Download CSV report

**Authorization:** Add header: `Authorization: Bearer <token>`

---

## 🎨 Features

### User Features
✅ Register & Login with JWT authentication  
✅ Browse all available vacations  
✅ Follow/Unfollow vacations of interest  
✅ See follower counts for each vacation (real-time updates via Socket.IO)  
✅ Responsive card-based UI with modern design  

### Admin Features
✅ Full CRUD operations on vacations  
✅ Image upload with preview  
✅ AWS S3 (LocalStack) image storage  
✅ View detailed reports with statistics  
✅ Bar chart visualization of followers  
✅ Export data to CSV (Excel compatible)  
✅ Table view for vacation management  

### Real-time Features
✅ Socket.IO integration for live follower count updates  
✅ When one user follows/unfollows, all connected users see the update instantly  

### Security
✅ Password hashing with bcrypt  
✅ JWT token-based authentication  
✅ Role-based authorization middleware  
✅ Request validation with Joi  
✅ Protected routes on frontend & backend  
✅ Unique email and username validation  

---

## 📁 Project Structure

```
Project 3/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Business logic
│   │   │   ├── auth/          # Register, Login
│   │   │   ├── vacations/     # CRUD operations
│   │   │   ├── followers/     # Follow/Unfollow
│   │   │   └── reports/       # Statistics & CSV
│   │   ├── models/            # Sequelize models
│   │   ├── routers/           # Express routes
│   │   ├── middlewares/       # Auth, validation, errors, upload
│   │   ├── services/          # S3 service
│   │   ├── socket/            # Socket.IO server
│   │   ├── db/                # Database connection
│   │   └── app.ts             # Express app
│   ├── config/                # Environment configs
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          # Login, Register
│   │   │   ├── vacations/     # User vacation view
│   │   │   ├── admin/         # Admin management
│   │   │   ├── reports/       # Reports & charts
│   │   │   └── layout/        # Header, Footer, Main
│   │   ├── models/            # TypeScript interfaces
│   │   ├── services/          # API calls (Axios), Socket.IO
│   │   └── utils/             # Auth helpers
│   ├── package.json
│   └── Dockerfile.compose
├── database/
│   ├── vacations_system.sql  # Database schema + seed data (12 vacations)
│   └── Dockerfile
├── localstack-init/
│   └── init-s3.sh            # S3 bucket initialization script
└── docker-compose.yaml        # Orchestration (4 services)
```

---

## 🧪 Testing

### Automated Testing (Jest)

The project includes comprehensive automated tests:

#### Unit Tests
- ✅ `hasPassword` function tests
- ✅ `verifyToken` middleware tests (mocked)
- ✅ `verifyAdmin` middleware tests (mocked)

#### Integration Tests
- ✅ Auth routes (register, login, protected routes)
- ✅ Vacation CRUD operations
- ✅ Follow/Unfollow functionality
- ✅ All 422 validation errors
- ✅ All 401 authentication errors
- ✅ Happy path 200/201/204 responses

#### Test Database
- Separate test database: `vacations_system_test` (port 3307)
- Automatically reset before each test run

#### Running Tests

```bash
cd backend

# Install dependencies (if not already done)
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

**Prerequisites:**
- Test database container must be running: `docker compose up -d database-test`
- See `backend/TESTING.md` for detailed documentation

### Manual Testing with Postman

A Postman collection is available: `backend/vacations-system.postman_collection.json`

### Test Scenarios

1. **Register a new user** → Login → Browse vacations → Follow a vacation
2. **Login as admin** → Manage vacations (Add/Edit/Delete with images) → View reports → Download CSV
3. **Test authorization** → Try accessing admin routes as regular user (should fail)
4. **Test real-time updates** → Open 2 browser windows, follow/unfollow in one, see update in the other

---

## 🐳 Docker Services

| Service      | Container Name      | Port  | Description           |
|--------------|---------------------|-------|-----------------------|
| Database     | vacations-db        | 3310  | MySQL 8               |
| Database-Test| vacations-db-test  | 3307  | MySQL 8 (for tests)   |
| Backend      | vacations-backend   | 3021  | Node.js API           |
| Frontend     | vacations-frontend  | 3013  | React SPA (Nginx)     |
| LocalStack   | vacations-localstack| 4566  | AWS S3 emulation      |

### Useful Docker Commands

```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart a service
docker compose restart backend

# Stop all
docker compose down

# Rebuild
docker compose up -d --build

# Clean everything
docker compose down -v
```

---

## 🎯 Requirements Checklist

✅ **Database:** MySQL with 4 tables (roles, users, vacations, followers)  
✅ **Backend:** Node.js + Express + TypeScript RESTful API  
✅ **Frontend:** React + TypeScript with role-based UI  
✅ **Authentication:** Register, Login with JWT  
✅ **Authorization:** User vs Admin role enforcement  
✅ **User Features:** Follow/Unfollow vacations  
✅ **Admin Features:** CRUD vacations, Reports, CSV export  
✅ **Dynamic Menu:** Based on user role  
✅ **Docker:** Full containerization with Compose  
✅ **Validation:** Joi validators on all inputs  
✅ **Modern UI:** Responsive design with gradients  
✅ **Socket.IO:** Real-time follower count updates  
✅ **AWS S3:** Image storage with LocalStack  
✅ **Image Upload:** Preview before upload  
✅ **Testing:** Jest unit & integration tests with separate test database  
✅ **Email Validation:** Unique email requirement  

---

## 📝 Notes

- All passwords are hashed with bcrypt (10 rounds)
- JWT tokens expire after 3 hours
- Database uses `utf8mb4` charset for emoji support
- CSV export uses double-quotes for Excel compatibility
- Follow/Unfollow operations are instantaneous (no page reload)
- Real-time updates via Socket.IO when users follow/unfollow
- Images stored in LocalStack S3 bucket (non-persistent by default)
- Image filenames use UUID for uniqueness
- 12 vacation entries with real data in database

---

## 👨‍💻 Author

Created for Full-Stack Development Course Exam

---

## 📄 License

This project is for educational purposes only.
