<div align="center">
  <img src="frontend/public/logo.svg" alt="AegisVault" width="92" />
  <h1>AegisVault</h1>
  <p><strong>See every permission. Control every action.</strong></p>
  <p>A full-stack role-based access control dashboard with live permission enforcement, audit visibility, and a polished administration workspace.</p>
  <img src="docs/aegisvault-hero.svg" alt="Animated AegisVault access-control illustration" width="760" />
  <br />
  <a href="https://github.com/m-dan686/AegisVault-RBAC-Dashboard/stargazers"><img src="https://img.shields.io/github/stars/m-dan686/AegisVault-RBAC-Dashboard?style=for-the-badge&color=7c3aed&label=STARS" alt="GitHub stars" /></a>
  <img src="https://img.shields.io/badge/license-not%20specified-64748b?style=for-the-badge" alt="License not specified" />
  <img src="https://img.shields.io/badge/Java-21-ef4444?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/React-19-0891b2?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
</div>

---

## What is AegisVault?

AegisVault is an interactive RBAC dashboard for demonstrating and managing application access. A Spring Boot API authenticates users with JWTs and checks fine-grained permissions on protected operations. The React interface brings those controls together in a user directory, editable role-permission matrix, action sandbox, and access-denied audit log.

> **Demo notice:** The sandbox's create, update, delete, export, and batch-approval operations are simulated. They demonstrate authorization and audit behavior; they do not modify real business records.

## Highlights

- **JWT authentication** — register, sign in, and fetch the current profile with live permissions.
- **Permission-level authorization** — backend method security guards each protected API action.
- **Role management** — inspect built-in roles, create custom roles, and update the permission matrix.
- **User administration** — browse users and manage their role assignments and account status.
- **Access-denied auditing** — search and review denied requests with paginated logs.
- **Action sandbox** — try protected operations and see authorization decisions in context.
- **MySQL persistence** — schema and starter role/permission data are included.
- **API explorer** — OpenAPI documentation is available from the running backend.

## Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios |
| Backend | Java 21, Spring Boot 3, Spring Security, Spring Data JPA, JWT |
| Database | MySQL 8 |
| API docs | springdoc OpenAPI / Swagger UI |

## Get started

### Prerequisites

- Java 21+
- Maven 3.6+
- Node.js 20.19+ or 22.12+
- Docker with Docker Compose (or a local MySQL 8 instance)

### 1. Start MySQL

From the project root:

```powershell
docker compose up -d mysql
```

Compose creates the `rbac_dashboard` database and initializes it with `database/schema.sql` and `database/seed.sql` on the first run.

### 2. Configure and run the API

Copy the example configuration and edit the database password and JWT secret:

```powershell
Copy-Item backend\src\main\resources\application-local.yml.example backend\application-local.yml
```

Set `spring.datasource.password` and `app.jwt.secret` in `backend/application-local.yml`. Keep this local file private; it is ignored by Git.

```powershell
Set-Location backend
mvn spring-boot:run
```

The API starts at `http://localhost:8080`. Swagger UI is at `http://localhost:8080/swagger-ui.html`.

### 3. Run the frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
$env:VITE_API_BASE_URL = "http://localhost:8080/api"
npm run dev
```

Open the Vite URL shown in the terminal (typically `http://localhost:5173`).

### Demo accounts

The seed script creates one demo account for each built-in role. Its documented sample password is `Password123!`; use these accounts only in a local demo. Change or remove the seeded accounts and credentials before deploying anywhere accessible to others.

## Access model

The database seeds five built-in roles: **Super Admin**, **Admin**, **Manager**, **Editor**, and **Viewer**. Ten permission keys cover users, role management, logs, records, exports, and batch approvals. New registrations receive the least-privilege Viewer role.

| Permission area | Keys |
| --- | --- |
| Users | `USER_VIEW`, `USER_MANAGE` |
| Roles | `ROLE_VIEW`, `ROLE_MANAGE` |
| Audit | `LOG_VIEW` |
| Records | `RECORD_CREATE`, `RECORD_UPDATE`, `RECORD_DELETE` |
| Operations | `DATA_EXPORT`, `BATCH_APPROVE` |

The API enforces permissions server-side; hiding a control in the frontend is not treated as an authorization boundary.

## API at a glance

| Area | Routes |
| --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Users | `GET /api/users` and user-management operations |
| Roles & matrix | `GET /api/matrix`, `PUT /api/matrix/toggle`, `POST /api/roles`, `DELETE /api/roles/{id}` |
| Sandbox | `/api/sandbox/create-record`, `/update-record`, `/delete-record`, `/export-csv`, `/approve-batch` |
| Audit | `GET /api/logs/denied` |
| Health | `GET /api/health` |

Use Swagger UI for request schemas, authorization details, and the complete endpoint contract.

## Development checks

Run the backend tests:

```powershell
Set-Location backend
mvn test
```

Lint and build the frontend:

```powershell
Set-Location frontend
npm run lint
npm run build
```

## Repository layout

```text
backend/      Spring Boot REST API and security tests
database/     MySQL schema and demo seed data
docs/         README artwork
frontend/     React dashboard
docker-compose.yml
```

## Security notes

- Never commit `.env`, `application-local.yml`, production credentials, or real JWT signing keys.
- Replace the development JWT secret with a strong, unique secret outside local development.
- Do not deploy the seed accounts as-is; remove them or change their credentials first.
- The UI is a management/demo interface, not a substitute for backend authorization checks.

## License

No license file is currently included. Unless a license is added, all rights remain with the repository owner.
