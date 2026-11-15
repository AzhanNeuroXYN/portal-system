# Setup & Installation Guide
## AI-Powered Smart University Management & Learning Portal (SmartUni)

**Document Version:** 1.1.0  
**Target Environment:** Local Development / Production Ready

---

## 1. Prerequisites

1. **Node.js:** v18+ LTS or v20+ LTS (Tested on v26.13.1 LTS)
2. **Package Manager:** npm (v10+)
3. **Database:** MongoDB Community Server (v6.0+) running locally or a MongoDB Atlas URI
4. **Git:** v2.30+

---

## 2. Environment Variables Configuration

### 2.1 Backend (`server/.env`)
```env
# Server
PORT=5000
NODE_ENV=development
API_PREFIX=/api/v1
CLIENT_ORIGIN=http://localhost:5173

# Database (MongoDB)
MONGODB_URI=mongodb://localhost:27017/smartuni_dev

# JWT Authentication (Step 2)
JWT_ACCESS_SECRET=your_super_secret_jwt_access_key_change_in_production!
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_SECRET=your_super_secret_jwt_refresh_key_change_in_production!
JWT_REFRESH_EXPIRY=7d

# Initial Administrator Provisioning (Step 2 Seed Script)
INITIAL_ADMIN_EMAIL=admin@nust.edu.pk
INITIAL_ADMIN_PASSWORD=Admin@Secure2026!
INITIAL_ADMIN_FIRST_NAME=University
INITIAL_ADMIN_LAST_NAME=Administrator
INITIAL_ADMIN_UNIVERSITY_NAME=National University of Sciences & Technology
INITIAL_ADMIN_UNIVERSITY_CODE=NUST
INITIAL_ADMIN_UNIVERSITY_DOMAIN=nust.edu.pk

# AI Service Provider (Default Mock for Step 1/2)
AI_PROVIDER=mock
GEMINI_API_KEY=
OPENAI_API_KEY=

# Storage & Email Drivers (Placeholders for later stages)
STORAGE_DRIVER=local
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
EMAIL_FROM=no-reply@smartuni.edu
```

### 2.2 Frontend (`client/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME="SmartUni - AI University Portal"
VITE_ENV=development
```

---

## 3. Installation, Seeding & Execution

### 3.1 Backend Setup & Seed
```bash
cd server
npm install

# 1. Provision foundational university and initial administrator securely
npm run seed:admin

# 2. Execute automated test suite for Step 2 Authentication & RBAC
npm run test:auth

# 3. Launch backend API development server
npm run dev
```

* Backend will be live at: `http://localhost:5000`
* Health probe: `http://localhost:5000/api/v1/health`

### 3.2 Frontend Setup & Launch
```bash
cd client
npm install
npm run dev
```

* Frontend single-page application will be live at: `http://localhost:5173`
* Features live login, registration, and role-protected workspaces for Student, Teacher, and Admin.
