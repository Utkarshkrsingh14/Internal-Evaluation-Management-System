# Evaluation System


# Internal Evaluation Management System (FSD-35)

## 1. Project Overview

A full-stack web application where **evaluators** assess assigned submissions and **administrators** manage assignments and review all evaluation records.

The critical business rule is **score finality**: once an evaluation is submitted, it can never be modified or deleted. This is enforced at four levels:

1. **Database model:** evaluation fields are `immutable`, update/delete hooks throw errors, and a unique index allows only one evaluation per submission.
2. **API:** `PUT`, `PATCH` and `DELETE` on an evaluation always return `409 Conflict`, and each attempt is written to an audit log.
3. **Integrity seal (unique feature):** every evaluation is signed with an HMAC-SHA256 seal. Admins can run **Verify Integrity** to detect any record altered directly in the database.
4. **UI:** after submission, the form is replaced by a read-only locked view.

### Key Features
- JWT authentication with role-based access control (RBAC) on APIs and frontend routes
- Evaluator and admin dashboards
- Admin assignment management (create and reassign, locked once evaluated)
- Tamper-evident evaluations with an admin integrity verifier
- Audit log of submissions, blocked modification attempts and integrity checks

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| Integrity | Node `crypto` (HMAC-SHA256) |
| Deployment | Render (backend), Vercel (frontend), MongoDB Atlas (database) |

## 3. User Roles and Permissions

| Action | EVALUATOR | ADMIN |
|---|:---:|:---:|
| Register and log in | ✅ | ✅ (requires admin signup code) |
| View own assigned submissions | ✅ | – |
| Submit evaluation score and remarks (once) | ✅ | ❌ |
| View own evaluations | ✅ | – |
| View all evaluations | ❌ | ✅ |
| Create and assign submissions | ❌ | ✅ |
| Reassign a submission (only while pending) | ❌ | ✅ |
| Verify evaluation integrity | ❌ | ✅ |
| View audit log | ❌ | ✅ |
| Modify or delete a submitted evaluation | ❌ | ❌ |

## 4. API Endpoints

Base URL: `/api`. All endpoints except register and login require the header `Authorization: Bearer <token>`.

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user (`name`, `email`, `password`, `role`, `adminCode` for admins) |
| POST | `/auth/login` | Public | Log in and receive a JWT |
| GET | `/auth/me` | Authenticated | Get the current user |

### Users
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users/evaluators` | Admin | List all evaluators |

### Submissions
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/submissions` | Authenticated | Admin: all submissions. Evaluator: only assigned ones |
| POST | `/submissions` | Admin | Create a submission and assign it to an evaluator |
| GET | `/submissions/:id` | Assigned evaluator or Admin | Get a submission with its evaluation, if any |
| PATCH | `/submissions/:id/assign` | Admin | Reassign (rejected with 409 once evaluated) |

### Evaluations
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/evaluations` | Evaluator | Submit score (0–100) and remarks. Final, one per submission |
| GET | `/evaluations` | Authenticated | Admin: all evaluations. Evaluator: own only |
| GET | `/evaluations/:id` | Owner evaluator or Admin | Get one evaluation |
| PUT / PATCH / DELETE | `/evaluations/:id` | Authenticated | Always returns `409` (evaluation is final) and is logged |
| GET | `/evaluations/verify/all` | Admin | Recompute all integrity seals and report tampering |

### Audit
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/audit` | Admin | Latest 200 audit log entries |

## 5. Database Schema (MongoDB Collections)

### users
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase |
| password | String | bcrypt hash, min 6 characters |
| role | String | `EVALUATOR` or `ADMIN` |
| createdAt, updatedAt | Date | auto |

### submissions
| Field | Type | Notes |
|---|---|---|
| title | String | required |
| description | String | optional |
| assignedTo | ObjectId → User | required |
| createdBy | ObjectId → User | the admin who created it |
| status | String | `PENDING` or `EVALUATED` |
| createdAt, updatedAt | Date | auto |

### evaluations (all fields immutable)
| Field | Type | Notes |
|---|---|---|
| submission | ObjectId → Submission | required, **unique** (one evaluation per submission) |
| evaluator | ObjectId → User | required |
| score | Number | 0–100 |
| remarks | String | required, max 1000 characters |
| submittedAt | Date | set by the server |
| seal | String | HMAC-SHA256 of the evaluation data |

### auditlogs
| Field | Type | Notes |
|---|---|---|
| action | String | e.g. `EVALUATION_SUBMITTED`, `MODIFY_ATTEMPT_BLOCKED`, `INTEGRITY_CHECK` |
| user | ObjectId → User | who performed the action |
| role | String | role at that time |
| details | String | description |
| createdAt, updatedAt | Date | auto |

## 6. Steps to Run the Project Locally

### Prerequisites
- Node.js 18 or newer
- A free MongoDB Atlas cluster (database user created, Network Access set to `0.0.0.0/0`)
- Git

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd evaluation-system
```

### 2. Set up the backend
```bash
cd backend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster-address>/evaluation_db?retryWrites=true&w=majority
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=1d
SEAL_SECRET=<another long random string>
ADMIN_CODE=<code needed to register an admin>
CLIENT_URL=http://localhost:5173
```

Generate secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the backend:
```bash
npm run dev
```
You should see `MongoDB connected` and `Server running on port 5000`.

### 3. Set up the frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```
Open **http://localhost:5173**.

### 4. Try it out
1. Register an **Admin** (enter the `ADMIN_CODE`) and two **Evaluators**.
2. As Admin: **Assignments** → create a submission and assign it to an evaluator.
3. As that Evaluator: open the submission, enter a score and remarks, and submit. The form becomes a locked, read-only view.
4. As a different Evaluator: the submission is not visible, and the API returns `403`.
5. Try `PUT /api/evaluations/:id` with a valid token: it returns `409` and appears in the Audit Log.
6. As Admin: **Evaluations** → **Verify Integrity** to check every record.

### Environment variables
| Variable | Purpose |
|---|---|
| PORT | Backend port |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Signs JWT tokens |
| JWT_EXPIRES_IN | Token lifetime (e.g. `1d`) |
| SEAL_SECRET | Key for integrity seals (do not change after evaluations exist) |
| ADMIN_CODE | Secret code required to register an admin |
| CLIENT_URL | Allowed frontend origin for CORS |
| VITE_API_URL | Backend API base URL (frontend) |

## 7. Project Structure

```
evaluation-system/
├── README.md
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/          User, Submission, Evaluation, AuditLog
│   ├── middleware/auth.js
│   ├── controllers/     auth, user, submission, evaluation, audit
│   ├── routes/          auth, user, submission, evaluation, audit
│   └── utils/seal.js
└── frontend/
    └── src/
        ├── api.js, App.jsx, main.jsx
        ├── context/AuthContext.jsx
        ├── components/  Navbar, ProtectedRoute, AdminEvaluations, AdminAssignments, AdminAudit
        └── pages/       Login, Register, EvaluatorDashboard, EvaluationForm, AdminDashboard
```

## 8. Live Links

- **Frontend:** https://your-frontend.vercel.app
- **Backend API:** https://your-backend.onrender.com

> Note: the backend is on a free tier, so the first request after inactivity may take about 30–60 seconds to respond.## Setup

1. Install dependencies:
   ```powershell
   npm install
   npm run install:all
   ```
2. Configure `backend\.env` and `frontend\.env` from the provided example files.
3. Start both applications:
   ```powershell
   npm run dev
   ```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Admin signup code: use `ADMIN_CODE` from `backend\.env`
