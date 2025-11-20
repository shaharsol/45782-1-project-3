# Testing Documentation

## Overview

This project includes comprehensive testing covering:
- ✅ Unit tests
- ✅ Mocked unit tests
- ✅ Integration tests
- ✅ Separate test database
- ✅ All 422 validation errors
- ✅ All 401 authentication errors
- ✅ Happy path 200 tests

## Test Structure

```
backend/src/__tests__/
├── setup.ts                    # Test database setup
├── unit/
│   ├── password.test.ts        # hasPassword unit tests
│   └── auth.middleware.test.ts # verifyToken/verifyAdmin mocked tests
└── integration/
    ├── auth.integration.test.ts      # Auth routes integration tests
    ├── vacations.integration.test.ts # Vacation CRUD integration tests
    └── followers.integration.test.ts # Follow/unfollow integration tests
```

## Running Tests

### Prerequisites

1. Start the test database:
```bash
docker compose up -d database-test
```

2. Install dependencies:
```bash
cd backend
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

## Test Database

The test database is configured separately from the main database:
- **Main DB**: `vacations_system` (port 3310)
- **Test DB**: `vacations_system_test` (port 3307)

Configuration is in `backend/config/test.json`.

## Test Coverage

### Unit Tests

#### `hasPassword` Function
- ✅ Returns true when user has password
- ✅ Returns false when password is null
- ✅ Returns false when password is empty
- ✅ Returns false when password is whitespace-only
- ✅ Returns false when password field is undefined

#### `verifyToken` Middleware (Mocked)
- ✅ Returns 401 when no token provided
- ✅ Returns 401 when token is invalid
- ✅ Calls next() when token is valid
- ✅ Handles token without Bearer prefix

#### `verifyAdmin` Middleware (Mocked)
- ✅ Returns 401 when user is not authenticated
- ✅ Returns 403 when user is not admin
- ✅ Calls next() when user is admin

### Integration Tests

#### Auth Routes (`/auth`)
- ✅ **422 Errors:**
  - Missing email
  - Missing username
  - Password too short
  - Invalid email format
- ✅ **401 Errors:**
  - Invalid username
  - Invalid password
- ✅ **400 Errors:**
  - Email already exists
  - Username already exists
- ✅ **200/201 Success:**
  - Successful registration
  - Successful login
  - Protected route access with valid token

#### Vacation Routes (`/vacations`)
- ✅ **401 Errors:**
  - No token provided
- ✅ **403 Errors:**
  - User is not admin
- ✅ **422 Errors:**
  - Missing destination
  - Description too short
  - Start date in the past
  - End date before start date
  - Negative price
- ✅ **404 Errors:**
  - Vacation not found
- ✅ **200/201 Success:**
  - Create vacation (admin)
  - Update vacation (admin)
  - Delete vacation (admin)
  - List vacations (authenticated)

#### Follower Routes (`/followers`)
- ✅ **401 Errors:**
  - No token provided
- ✅ **404 Errors:**
  - Vacation not found
  - Not following vacation
- ✅ **400 Errors:**
  - Already following
- ✅ **200/201 Success:**
  - Follow vacation
  - Unfollow vacation

## Test Statistics

- **Total Tests**: ~50+ test cases
- **Unit Tests**: 10+ tests
- **Integration Tests**: 40+ tests
- **Coverage**: All critical paths covered

## Notes

- Tests use a separate test database to avoid affecting production data
- Test database is reset before each test run (`force: true`)
- All tests are isolated and can run independently
- Mocking is used for middleware tests to avoid database dependencies

