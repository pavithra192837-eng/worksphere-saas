# WorkSphere – Company Operations Management Platform

WorkSphere is a multi-company SaaS application designed to help organizations manage their employees, daily work activities and internal operations.

Each company has its own secure workspace, with user accounts associated with that company. The platform supports company registration, authentication, employee management, daily work reporting and Standard Operating Procedure (SOP) management.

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

### 1. Company Registration and Authentication
- Company registration with owner details.
- Input validation on frontend and backend.
- Duplicate company and owner email checking.
- Secure password hashing using bcrypt.
- Login using email or employee ID.
- JWT-based authentication.
- Protected routes and role-based authorization.
- Dashboard displaying owner and company information.
- Automatic redirection to login when an unauthenticated user accesses protected pages.

### 2. Employee Management
- Employee management within company workspaces.
- Department-based employee organization.
- Role-based access for Company Owners, Managers and Employees.

### 3. Daily Work Reports

**Employee Features**
- Create daily work reports with report date and work details.
- Add work summary, completed tasks, work in progress, pending tasks and challenges.
- Save reports as drafts and edit them.
- Submit daily reports.
- View report details and submission status.
- Update and resubmit reports when revisions are requested.
- Approved reports cannot be edited.

**Manager Features**
- View daily reports submitted by department employees.
- Filter reports by date and status.
- Review individual employee reports.
- Approve reports or request revisions with feedback.
- View report summary counts.
- Identify employees who have not submitted their daily reports.

### 4. SOP Management

**Company Owner and Manager Features**
- Create SOPs for different departments or company-wide.
- Add SOP title, description and instructions.
- Add multiple checklist items.
- Publish and deactivate SOPs.
- View SOP details and department information.

**Employee Features**
- View published company-wide and department-specific SOPs.
- Read SOP instructions.
- Acknowledge SOPs before completing checklist items.
- Mark checklist items as completed or incomplete.
- Track checklist completion progress and percentage.

## User Roles

- Company Owner
- Manager
- Employee

Each role has access to features based on its assigned permissions.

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
│   │   └── server.ts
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

The application uses PostgreSQL with Prisma ORM.

### Main Models

- Company – Stores company information.
- User – Stores user accounts, credentials and roles.
- Department – Stores company departments.
- Employee – Stores employee details and department associations.
- DailyReport – Stores employee daily work reports and review statuses.
- SOP – Stores standard operating procedures.
- SOPChecklistItem – Stores individual SOP checklist items.
- SOPAcknowledgement – Stores employee SOP acknowledgements.

### Relationships

- One company can have multiple users and departments.
- Each user belongs to a company.
- Employees are associated with departments.
- Employees can create multiple daily work reports.
- Managers review reports based on their permitted department scope.
- SOPs can be associated with a department or made company-wide.
- An SOP can contain multiple checklist items.
- Employee acknowledgements are stored against the corresponding SOP.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/register-company` | Register a company and its owner |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Get authenticated user details |
| GET | `/api/auth/owner-only` | Owner-only protected route |

### Daily Work Reports

Base URL: `/api/reports`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reports` | Create a daily report |
| GET | `/api/reports` | View reports with filters |
| GET | `/api/reports/my` | View employee's own reports |
| GET | `/api/reports/missing-submissions` | View employees with missing submissions |
| GET | `/api/reports/:id` | View report details |
| PUT | `/api/reports/:id` | Update a draft or revision-requested report |
| PATCH | `/api/reports/:id/submit` | Submit a daily report |
| PATCH | `/api/reports/:id/review` | Approve or request revision |

### SOP Management

Base URL: `/api/sops`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/sops` | Create an SOP |
| GET | `/api/sops` | View accessible SOPs |
| GET | `/api/sops/:id` | View SOP details |
| PATCH | `/api/sops/:id` | Update a draft SOP |
| PATCH | `/api/sops/:id/status` | Publish or deactivate an SOP |
| POST | `/api/sops/:id/acknowledge` | Acknowledge an SOP |
| PATCH | `/api/sops/:id/checklist/:itemId` | Update checklist completion |
| GET | `/api/sops/:id/progress` | View employee SOP progress |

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

### 1. Clone the Repository

```bash
git clone https://github.com/pavithra192837-eng/worksphere-saas
cd worksphere-saas
```

### 2. Backend Setup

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

Backend URL: `http://localhost:3000`

### 3. Frontend Setup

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

Frontend URL: `http://localhost:5173`

## Testing

The application supports testing of the following workflows:

- Company registration and duplicate email validation.
- User login and invalid credential handling.
- JWT-protected API access.
- Role-based route authorization.
- Employee daily report creation, editing and submission.
- Manager report review, approval and revision requests.
- Missing daily report submission tracking.
- SOP creation, publishing and deactivation.
- Employee SOP acknowledgement and checklist completion.
- Department-level and company-level data access restrictions.

API endpoints can be tested using Postman, and frontend workflows can be verified through the application.

## Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected backend routes verify JWT tokens.
- Role-based middleware restricts access to authorized roles.
- Zod validates incoming API request data.
- Company and department-level access restrictions help protect organizational data.
- Environment variables are used for database credentials and JWT secrets.

## Development Progress

### Day 1 – Project Initialization and Authentication
- Initialized the frontend and backend projects.
- Implemented company registration and login interfaces.
- Developed authentication APIs.
- Integrated PostgreSQL using Prisma ORM.
- Implemented JWT authentication and role-based authorization.
- Developed the protected dashboard.
- Implemented registration, login, dashboard and logout workflows.

### Day 2 – Employee Management and Dashboard
- Developed the dashboard interface and employee management features.
- Implemented frontend and backend integration.
- Organized React components and API services.
- Improved dashboard functionality and user experience.

### Day 3 – Daily Work Reports and SOP Management
- Implemented employee daily work report creation, editing, submission and status tracking.
- Developed the manager report dashboard with filtering, approval, revision requests and missing submission tracking.
- Implemented SOP creation, department selection, checklist management, publishing and deactivation.
- Developed the employee SOP interface with acknowledgement and checklist progress tracking.
- Added backend REST APIs, Zod validation, Prisma models and database migrations for reports and SOPs.
- Integrated the new modules with the React frontend.

## Build Verification

Frontend:

```bash
npm run build
```

Backend:

```bash
npm run build
```

## Author

Developed as part of the 15-Day AI-Powered Full Stack Developer Internship at Infynux Solutions.

**GitHub Repository:**  
https://github.com/pavithra192837-eng/worksphere-saas
