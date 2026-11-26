# PulseCRM — Lead Management System (Mini CRM)

A full-stack Lead Management System built with **React 19 + TypeScript + Tailwind CSS**, **Java 25 + Spring Boot 4.1.3**, and **MongoDB**. PulseCRM helps sales teams capture potential customers, track pipeline stages, organize follow-ups, and convert leads with real-time dashboard analytics.

---

## Screenshots

### 1. Authentication (Login / Register)
![Login Screen](screenshots/01-login.png)

### 2. Sales Lead Dashboard (Table View)
![Dashboard Table View](screenshots/02-dashboard-table.png)

### 3. Add / Edit Lead Modal
![Add New Lead Modal](screenshots/03-add-lead-modal.png)

### 4. Sales Lead Dashboard (Card View)
![Dashboard Card View](screenshots/04-dashboard-cards.png)

---

## Key Features

- **JWT Authentication (Login / Register / Logout)**:
  - Stateless HMAC-SHA256 JWT authentication with BCrypt password hashing.
  - Protected backend APIs and persistent client session restoration (`/api/auth/me`).
  - Seeded demo account (`admin@minicrm.io` / `Password123!`) with a one-click **Use Demo** shortcut on the login screen.
- **Dashboard Analytics & Interactive Pipeline**:
  - Real-time KPI cards for **Total Leads**, **New Leads**, **Contacted Leads**, and **Converted Leads**.
  - Interactive 5-stage pipeline strip (**New**, **Contacted**, **Interested**, **Converted**, **Lost**) that filters leads on click.
- **Lead Management (Full CRUD & Follow-Ups)**:
  - Create, inspect, update, and delete leads with client-side and server-side Jakarta Bean Validation.
  - Each lead stores **Full Name**, **Email Address**, **Phone Number**, **Company Name**, **Lead Source**, **Lead Status**, **Next Follow-up Date**, **Notes**, and **Created Date**.
  - Inline status dropdown in both Table and Card views for one-click pipeline progression.
  - Follow-up status indicators (`Overdue`, `Due Today`, or upcoming date).
- **Admin User & Lead Management (`ROLE_ADMIN`)**:
  - **User Management Console**: Admins can list users, create accounts, adjust user full name/email/role (`ADMIN` / `USER`), activate/deactivate accounts, reset passwords, and delete non-self users (automatically unassigning their leads).
  - **Lead Assignment & Bulk Adjustments**: Admins can assign or reassign lead owners inline or in the Lead modal, filter leads by owner (`All Owners`, `Unassigned`, or specific team members), and bulk-update status/owner or bulk-delete selected leads.
- **Search, Filter, Sort & Responsive Views**:
  - Debounced search across full name, company name, email, and phone number.
  - Filter by **Lead Status** and **Lead Source**, and sort by newest, oldest, name, company, or follow-up date.
  - Toggle between a structured **Table View** and a responsive **Card Grid View**.

---

## Architecture & Technology Stack

### Stack Overview
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 | Component-based SPA with strict type safety |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | Responsive utility-first UI and crisp vector icons |
| **Backend** | Java 25, Spring Boot 4.1.3 | RESTful APIs, validation, security, and business logic |
| **Security** | Spring Security, BCrypt, HMAC-SHA256 JWT | Stateless authentication & protected endpoints |
| **Database** | MongoDB (Spring Data MongoDB) | Document persistence for `leads` and `users` |

### Architecture Summary
1. **Presentation Layer (`frontend/`)**:
   - `App.tsx` manages authenticated user state, dashboard metrics, debounced search, filters, sorting, and view mode.
   - `services/api.ts` centralizes HTTP communication with automatic `Authorization: Bearer <token>` injection and structured `ApiClientError` parsing (including field-level validation errors).
   - Vite proxies `/api/*` requests to `http://127.0.0.1:8080` during local development (`VITE_API_BASE_URL` can be set for separate deployments).
2. **API & Security Layer (`backend/src/main/java/com/minicrm/`)**:
   - `JwtAuthenticationFilter` + `JwtService` validate incoming Bearer tokens on protected `/api/leads/**` and `/api/auth/me` endpoints.
   - `GlobalExceptionHandler` (`@RestControllerAdvice`) returns uniform JSON error payloads (`timestamp`, `status`, `error`, `message`, `path`, `fieldErrors`) for validation, malformed requests, missing resources (`404`), duplicates (`409`), and auth failures (`401`).
3. **Service & Persistence Layer**:
   - `LeadService` uses `MongoTemplate` for case-insensitive regex search, multi-criteria filtering, and whitelisted sorting, alongside `LeadRepository` for CRUD and status counts.
   - `DataSeeder` ensures a default admin user (`admin@minicrm.io`) exists on initial startup when no users are registered; leads start empty with no mock records.

---

## Project Structure

```text
Mini CRM/
├── backend/
│   ├── src/
│   │   ├── main/java/com/minicrm/
│   │   │   ├── config/        # Startup demo data seeder
│   │   │   ├── controller/    # AuthController, LeadController, HealthController
│   │   │   ├── dto/           # Validated request/response records
│   │   │   ├── exception/     # GlobalExceptionHandler & custom exceptions
│   │   │   ├── model/         # Lead, User, LeadStatus, LeadSource
│   │   │   ├── repository/    # Spring Data MongoDB repositories
│   │   │   ├── security/      # SecurityConfig, JwtService, JwtAuthenticationFilter
│   │   │   └── service/       # AuthService, LeadService
│   │   ├── main/resources/
│   │   │   └── application.properties
│   │   └── test/              # JUnit 5 + MockMvc integration tests
│   ├── mvnw / mvnw.cmd        # Maven Wrapper (no global Maven install required)
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/        # AuthScreen, StatsCards, LeadTable, LeadCardGrid, modals
│   │   ├── services/          # API client & token management
│   │   ├── types/             # TypeScript models and status/source metadata
│   │   ├── utils/             # Shared date, follow-up, and avatar helpers
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── screenshots/               # Application screenshots
├── .gitignore
└── README.md
```

---

## Setup & Installation Instructions

### Prerequisites
- **Java 25** (JDK 25+)
- **Node.js 20+** and **npm**
- **MongoDB** running locally on `127.0.0.1:27017` (or a remote MongoDB Atlas URI)

> Note: The backend includes the Maven Wrapper (`mvnw` / `mvnw.cmd`), so a global Maven installation is not required.

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd "Mini CRM"
```

### 2. Configure Environment Variables (Optional)
Default settings connect to `mongodb://127.0.0.1:27017/minicrm` on backend port `8080`. You may override them via environment variables:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Backend HTTP port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/minicrm` | MongoDB connection string |
| `JWT_SECRET` | *(dev fallback)* | Signing key for HMAC-SHA256 JWTs |
| `JWT_EXPIRATION_MS` | `86400000` | Token lifetime in milliseconds (24h) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `SEED_DATA_ENABLED` | `true` | Creates default admin account if no users exist |
| `VITE_API_BASE_URL` | `""` (uses Vite `/api` proxy in dev) | Backend base URL for production frontend builds |

### 3. Run the Backend (Spring Boot)
On Windows (PowerShell):
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
On macOS / Linux:
```bash
cd backend
./mvnw spring-boot:run
```
The API will start at `http://127.0.0.1:8080`.

### 4. Run the Frontend (React + Vite)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173` (or `http://localhost:5173`) in your browser.

### Demo Login Credentials
- **Email:** `admin@minicrm.io`
- **Password:** `Password123!`
- Or click **Use Demo** on the login page to fill them automatically, or register a new account via the **Register** tab.

---

## REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `POST` | `/api/auth/register` | Public | Register a new user and issue JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Retrieve current authenticated user |
| `POST` | `/api/auth/logout` | Public | Acknowledge client logout |

### Leads (`/api/leads`) — Protected by Bearer JWT
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/leads` | List leads (supports `search`, `status`, `source`, `sortBy`, `sortDir`) |
| `GET` | `/api/leads/stats` | Get dashboard counts (`totalLeads`, `newLeads`, `contactedLeads`, `interestedLeads`, `convertedLeads`, `lostLeads`) |
| `GET` | `/api/leads/{id}` | Retrieve a single lead by ID |
| `POST` | `/api/leads` | Create a new lead (validated) |
| `PUT` | `/api/leads/{id}` | Update full lead details and status (validated) |
| `PATCH` | `/api/leads/{id}/status` | Update only the lead's status |
| `DELETE` | `/api/leads/{id}` | Delete a lead by ID |

### Admin & Team Endpoints (`/api/admin`, `/api/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/assignees` | Bearer JWT | List active users for lead assignment & owner filtering |
| `GET` | `/api/admin/users` | `ROLE_ADMIN` | List all users with assigned lead counts and active status |
| `POST` | `/api/admin/users` | `ROLE_ADMIN` | Create a new user or admin account |
| `PUT` | `/api/admin/users/{id}` | `ROLE_ADMIN` | Adjust user name, email, role, active status, or password |
| `DELETE` | `/api/admin/users/{id}` | `ROLE_ADMIN` | Delete a user and unassign their leads |
| `PATCH` | `/api/admin/leads/{id}/assign` | `ROLE_ADMIN` | Assign or unassign a lead owner |
| `PATCH` | `/api/admin/leads/bulk-update` | `ROLE_ADMIN` | Bulk-update status and/or owner for selected leads |
| `POST` | `/api/admin/leads/bulk-delete` | `ROLE_ADMIN` | Bulk-delete selected leads |

### Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service health & timestamp |

---

## Verification & Testing

### Backend Integration Tests
Uses the `test` profile (`minicrm_test` database) so development data is untouched:
```powershell
cd backend
.\mvnw.cmd test
```

### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```
