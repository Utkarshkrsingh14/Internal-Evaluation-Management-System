# Internal Evaluation Management System

A full-stack application for assigning internal submissions, collecting final evaluator decisions, and checking evaluation integrity.

## Features

- JWT authentication for administrators and evaluators
- Role-based API and frontend access
- Admin assignment creation and reassignment
- Evaluator submission queue
- One-time, immutable evaluation records
- HMAC-SHA256 integrity seals
- Admin integrity verification
- Audit trail for submissions, blocked edits, and integrity checks

## Technology

- Frontend: React 18, React Router, Axios, Vite
- Backend: Node.js, Express, Mongoose
- Database: MongoDB Atlas
- Authentication: JWT and bcryptjs
- Deployment: Vercel serverless API and frontend

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB Atlas cluster or a local MongoDB instance
- Git, if cloning the repository

## Project Structure

```text
Internal-Evaluation-Management-System/
├── .env                 # Local root environment variables
├── .env.example         # Root environment template
├── api/
│   ├── index.js         # Vercel API entry point
│   ├── local-dev.js     # Local API server
│   └── server.js        # Serverless Express handler
├── backend/
│   ├── .env.example
│   ├── api/server.js    # Backend serverless handler
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js        # Standalone backend server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── vite.config.js
│   └── package.json
├── package.json         # Root development scripts
└── vercel.json
```

Do not commit `.env`, `node_modules`, or generated build output.

## Local Setup

### 1. Install dependencies

From the repository root:

```powershell
npm run install:all
```

This installs root and frontend dependencies. The backend also has its own `package.json`; if you run the backend independently, install its dependencies:

```powershell
npm install --prefix backend
```

### 2. Create the environment file

Copy the root template:

```powershell
Copy-Item .env.example .env
```

Set the values in `.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-address>/evaluation_db?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=1d
SEAL_SECRET=<long-random-secret>
ADMIN_CODE=<admin-signup-code>
CLIENT_URL=http://localhost:5173
```

Generate random secrets:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run the command twice to create separate `JWT_SECRET` and `SEAL_SECRET` values.

For MongoDB Atlas:

1. Create a database user.
2. Add your IP address or `0.0.0.0/0` under Network Access.
3. Replace `<username>`, `<password>`, and `<cluster-address>` in `MONGO_URI`.
4. Include a database name such as `evaluation_db`.

Do not use angle brackets literally in the final MongoDB URI.

### 3. Start the project

From the repository root:

```powershell
npm run dev
```

This starts:

- API: `http://localhost:5000`
- Frontend: `http://localhost:5173`

The frontend proxies `/api` requests to the API server.

To run the backend independently:

```powershell
cd backend
npm run dev
```

The standalone backend loads the root `.env` first and falls back to `backend/.env`.

## Environment Variables

| Variable | Required | Description |
|---|:---:|---|
| `PORT` | No | API port. Defaults to `5000`. |
| `MONGO_URI` | Yes | MongoDB connection string including a database name. |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens. |
| `JWT_EXPIRES_IN` | No | JWT lifetime, for example `1d`. |
| `SEAL_SECRET` | Yes | HMAC key used for evaluation integrity seals. |
| `ADMIN_CODE` | Yes | Code required during administrator registration. |
| `CLIENT_URL` | No | Allowed frontend origin for CORS. |

`SEAL_SECRET` must remain unchanged after evaluations are created. Changing it makes existing seals fail verification.

## Running the Frontend

The frontend uses the same-domain `/api` URL by default. For a separate API URL, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart Vite after changing frontend environment variables.

## Available Scripts

### Root

| Command | Description |
|---|---|
| `npm run install:all` | Install root and frontend dependencies |
| `npm run dev` | Start API and frontend together |
| `npm run dev:api` | Start only the local API |
| `npm run dev:frontend` | Start only the frontend |
| `npm run build` | Build the frontend into `frontend/dist` |

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start `backend/server.js` |
| `npm start` | Start `backend/server.js` |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |

## Roles and Permissions

| Action | Evaluator | Administrator |
|---|:---:|:---:|
| Register and log in | Yes | Yes, with `ADMIN_CODE` |
| View assigned submissions | Yes | — |
| Submit a final evaluation | Yes | No |
| View own evaluations | Yes | — |
| View all evaluations | No | Yes |
| Create submissions | No | Yes |
| Reassign pending submissions | No | Yes |
| Run integrity verification | No | Yes |
| View audit log | No | Yes |
| Modify or delete an evaluation | No | No |

## API

Base URL: `/api`

Authenticated endpoints require:

```text
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/auth/register` | Public |
| `POST` | `/auth/login` | Public |
| `GET` | `/auth/me` | Authenticated |

### Users

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/users/evaluators` | Administrator |

### Submissions

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/submissions` | Authenticated |
| `POST` | `/submissions` | Administrator |
| `GET` | `/submissions/:id` | Assigned evaluator or administrator |
| `PATCH` | `/submissions/:id/assign` | Administrator |

### Evaluations

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/evaluations` | Evaluator |
| `GET` | `/evaluations` | Authenticated |
| `GET` | `/evaluations/:id` | Owner or administrator |
| `PUT`, `PATCH`, `DELETE` | `/evaluations/:id` | Always returns `409` |
| `GET` | `/evaluations/verify/all` | Administrator |

### Audit

| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/audit` | Administrator |

## Evaluation Finality

An evaluation is write-once:

- The database schema marks evaluation fields immutable.
- The model blocks update and delete operations.
- The API rejects modification and deletion attempts with `409 Conflict`.
- A unique submission index allows only one evaluation per submission.
- An HMAC-SHA256 seal detects direct database changes.
- The frontend displays submitted evaluations as locked records.

## Basic Verification

1. Start the project with `npm run dev`.
2. Open `http://localhost:5173`.
3. Register an administrator using the `ADMIN_CODE` from `.env`.
4. Register at least one evaluator.
5. Create and assign a submission as the administrator.
6. Submit an evaluation as the assigned evaluator.
7. Confirm that the evaluation is locked.
8. Run the administrator integrity check.

## Troubleshooting

### `MONGO_URI is not configured`

Ensure `.env` exists in the repository root and contains a valid `MONGO_URI`.

If running `backend/server.js` independently, it also checks `backend/.env`.

### `EADDRINUSE`

Port 5000 or 5173 is already in use. Stop the existing process or change `PORT` in `.env`.

### `Invalid admin signup code`

The entered code must exactly match `ADMIN_CODE` in `.env`. Restart the backend after changing `.env`.

### MongoDB connection or query timeout

- Confirm the URI contains a database name.
- Confirm the username and password are correct.
- URL-encode special characters in the MongoDB password.
- Confirm the cluster allows your IP address.
- Confirm the database user has permission to access the database.

### Frontend cannot reach the API

- Confirm the API is running on port 5000.
- Confirm `npm run dev` is running from the repository root.
- If using `frontend/.env`, confirm `VITE_API_URL` is correct.
- Restart Vite after changing frontend environment variables.

### Dependency vulnerabilities

Run:

```powershell
npm audit
npm --prefix backend audit
npm --prefix frontend audit
```

Do not use `npm audit fix --force` without reviewing breaking dependency changes.

## Vercel Deployment

The root `vercel.json` builds the frontend and rewrites `/api/*` to the serverless API handler.

Configure these Vercel environment variables:

- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `SEAL_SECRET`
- `ADMIN_CODE`
- `CLIENT_URL` if CORS should be restricted

Leave `VITE_API_URL` unset in production so the frontend uses the same-domain `/api` URL.

After changing environment variables, redeploy the project.

## Security Notes

- Never commit real database credentials or secrets.
- Use a dedicated MongoDB database user with minimum required permissions.
- Rotate credentials if they have ever been committed to Git.
- Keep `SEAL_SECRET` stable and private.
- Keep `ADMIN_CODE` private.
