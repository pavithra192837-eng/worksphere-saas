# WorkSphere – Company Operations Management Platform

WorkSphere is a multi-company SaaS application designed to help organizations manage their company workspaces and internal operations.

Each company has its own workspace, with user accounts associated with that company. The application currently supports company registration, owner authentication, secure login, and protected dashboard access.

## Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- React Router
- CSS

### Backend
- Node.js
- Express.js
- TypeScript
- Zod – Request validation
- JSON Web Token (JWT) – Authentication
- bcryptjs – Password hashing

### Database
- PostgreSQL
- Prisma ORM

## Features

- Company registration with owner details.
- Input validation on frontend and backend.
- Duplicate company and owner email checking.
- Secure password hashing using bcrypt.
- Login using email or employee ID.
- JWT-based authentication.
- Protected routes and role-based authorization.
- Company and user data stored in PostgreSQL.
- Dashboard displaying owner and company information.
- Automatic redirection to login when an unauthenticated user accesses protected pages.

## User Roles

- Company Owner
- Manager
- Employee

The initial registration flow creates the first user with the Company Owner role.

## Project Structure

```text
WorkSphere/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   └── test-db.ts
│   ├── prisma7.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Database Design

### Company
- id
- companyName
- companyEmail
- contactNumber
- website
- createdAt

### User
- id
- employeeId
- name
- email
- passwordHash
- role
- companyId
- createdAt

### Relationship

One company can have multiple users. Each user belongs to one company through the `companyId` foreign key.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/register-company` | Register a company and its owner |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get authenticated user and company details |
| GET | `/api/auth/owner-only` | Example owner-only protected route |

Protected endpoints require a valid JWT access token in the Authorization header.

```http
Authorization: Bearer <your_access_token>
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/pavithra192837-eng/worksphere-saas
cd worksphere-saas
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/worksphere"
JWT_SECRET="YOUR_SECRET_KEY"
PORT=3000
```

Replace the database username and password with your local PostgreSQL credentials.

Generate the Prisma Client and apply migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:3000`.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Testing

The following functionalities have been tested:

- Backend health check.
- Valid company registration.
- Duplicate company email validation.
- Invalid registration data validation.
- Successful login.
- Invalid login credentials.
- Protected API access with a valid JWT.
- Protected API access without a JWT.
- Owner-only route authorization.
- Database persistence of company and owner records.
- Frontend registration and login flow.
- Dashboard access and refresh.
- Logout and protected-route redirection.

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected backend routes verify JWT tokens.
- Role-based middleware restricts access to authorized roles.
- Zod validates incoming API request data.
- Environment variables are used for database credentials and JWT secrets.

## Build Verification

Both frontend and backend TypeScript builds have been tested successfully.

Backend:

```bash
npm run build
```

Frontend:

```bash
npm run build
```

## Development Status

- Project initialization completed.
- Frontend registration and login interfaces implemented.
- Backend authentication APIs implemented.
- PostgreSQL database integration completed.
- Prisma schema and migration configured.
- JWT authentication and authorization implemented.
- Protected dashboard implemented.
- End-to-end registration, login, dashboard and logout flow tested.

## Author

Developed as part of the 15-Day AI-Powered Full Stack Developer Internship at Infynux Solutions.