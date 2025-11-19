# 🔧 Frontend Environment Variables Setup

## Overview

The frontend uses `VITE_REST_SERVER_URL` to connect to the backend API.

## Required Environment Variable

```bash
VITE_REST_SERVER_URL=http://localhost:3021
```

## Setup Instructions

### For Local Development

1. Create `.env` file in `frontend/` directory:
```bash
cd frontend
echo "VITE_REST_SERVER_URL=http://localhost:3021" > .env
```

2. Run the development server:
```bash
npm run dev
```

### For Docker Compose

1. Create `.env.compose` file in `frontend/` directory:
```bash
cd frontend
echo "VITE_REST_SERVER_URL=http://localhost:3021" > .env.compose
```

2. Build and run with Docker Compose:
```bash
# From project root
docker compose up -d --build frontend
```

> **Note:** The `.env.compose` file is loaded when running `npm run build:compose` (used in Dockerfile.compose).

## Environment File Locations

- `.env` - Used for `npm run dev` (local development)
- `.env.compose` - Used for `npm run build:compose` (Docker builds)
- `.env.docker` - Used for `npm run docker` (Docker dev mode)
- `.env.qa` - Used for `npm run qa` (QA builds)

## Vite Environment Variable Rules

- Variables must start with `VITE_` to be exposed to the client
- Variables are embedded at build time (not runtime)
- Different `.env` files can be used for different modes:
  - `.env` - All modes
  - `.env.local` - All modes (local override, ignored by git)
  - `.env.[mode]` - Specific mode (e.g., `.env.compose`)
  - `.env.[mode].local` - Specific mode local override

## Verification

After setting up, verify the environment variable is loaded:

1. Check browser console for API calls
2. Verify network requests go to the correct backend URL
3. Check that authentication works correctly

## Troubleshooting

### Frontend can't connect to backend

1. Verify `.env` or `.env.compose` file exists
2. Check that `VITE_REST_SERVER_URL` is set correctly
3. Ensure backend is running on the specified port
4. Check browser console for CORS errors
5. Verify the environment variable name starts with `VITE_`

### Docker build fails

1. Ensure `.env.compose` exists before building
2. Check Dockerfile.compose uses `--mode compose`
3. Verify the build command: `npm run build:compose`

