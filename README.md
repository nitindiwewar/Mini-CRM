# Mini CRM — Lead Management System

A full-stack Lead Management System built with **React 19 (JSX) + React Router DOM + Tailwind CSS**, **Java 25 + Spring Boot 4.1.3**, and **MongoDB**. It allows a business to manage potential customers, track lead status, assign owners, manage users, and organize follow-ups across desktop, tablet, and mobile devices.

---

## Screenshots

### 1. Authentication (Sign In / Register & Admin Demo)
![Login Screen](screenshots/01-login.png)

### 2. Lead Dashboard (Table View)
![Dashboard Table View](screenshots/02-dashboard-table.png)

### 3. Add / Edit Lead Modal
![Add New Lead Modal](screenshots/03-add-lead-modal.png)

### 4. Lead Dashboard (Card View)
![Dashboard Card View](screenshots/04-dashboard-cards.png)

### 5. Admin User & Access Management (`/admin/users`)
![Admin User Management](screenshots/05-admin-users.png)

### 6. Mobile Responsive View (`375×812`)
![Mobile Responsive View](screenshots/06-mobile-responsive.png)

---

## Key Features

- **JWT Authentication & Client-Side Routing**:
  - Stateless HMAC-SHA256 JWT authentication with BCrypt password hashing and session restoration (`/api/auth/me`).
  - Client-side routing via **React Router** (`/login`, `/leads`, `/admin/users`) with route protection for authenticated users and administrator-only screens.
  - Default admin account (`admin@minicrm.io` / `Password123!`) created on first startup when no users exist, with a **Use Admin** shortcut under **Admin Demo** on the login card.
- **Responsive Dashboard Analytics**:
  - Compact, adjustable KPI cards (**Total Leads**, **New Leads**, **Contacted**, **Converted**) rendered in a `2×2` grid on mobile/tablet and `4` across on desktop; clicking any card filters the leads list.
- **Lead Management (Full CRUD & Follow-Ups)**:
  - Create, retrieve, update, and delete leads with client-side and server-side Jakarta Bean Validation.
  - Each lead stores **Full Name**, **Email Address**, **Phone Number**, **Company Name**, **Lead Source**, **Lead Status** (`NEW`, `CONTACTED`, `INTERESTED`, `CONVERTED`, `LOST`), **Next Follow-up Date**, **Notes**, **Assigned Owner**, and **Created Date**.
  - Inline status dropdowns and follow-up indicators (`Overdue`, `Due Today`, or upcoming date).
- **Role-Based Ownership & Admin Console**:
  - **Admin (`ROLE_ADMIN`)**: Can manage users (`/admin/users` — create, edit name/email/role/active status, reset passwords, delete non-self users), assign or update lead owners (`PATCH /api/leads/{id}/assign` and modal/inline selectors), and bulk-update or bulk-delete selected leads.
  - **Standard User (`ROLE_USER`)**: Can create, edit, update, and delete leads, while lead ownership remains read-only (enforced by both the UI and backend `@PreAuthorize` / `AccessDeniedException` checks).
- **Search, Filter, Sort & Adaptive Views**:
  - Debounced search across full name, company name, email, and phone number.
  - Filter by **Lead Status**, **Lead Source**, and **Assigned Owner** (`All Owners`, `Unassigned`, or specific users), and sort by newest, oldest, name, company, or follow-up date.
  - Automatically displays a card layout on mobile phones (`< 768px`), with a **Table / Card** view toggle on tablet and desktop.

---

## Architecture & Technology Stack

### Stack Overview
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19 (JSX), React Router DOM, Vite 8 | Client-side routed SPA (`/login`, `/leads`, `/admin/users`) |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | Responsive utility-first UI and crisp vector icons |
| **Backend** | Java 25, Spring Boot 4.1.3 | RESTful APIs, validation, role-based security, and business logic |
| **Security** | Spring Security, BCrypt, HMAC-SHA256 JWT | Stateless authentication & `ROLE_ADMIN` endpoint protection |
| **Database** | MongoDB (Spring Data MongoDB) | Document persistence for `leads` and `users` |

### Architecture Summary
1. **Presentation Layer (`frontend/`)**:
   - `main.jsx` wraps `App.jsx` in `<BrowserRouter>`, routing between `/login`, `/leads`, and `/admin/users` via `ProtectedShell`, `<NavLink>`, and `<Navigate>`.
   - `services/api.js` provides a centralized `API_ENDPOINTS` registry, unified `apiClient` (`get`, `post`, `put`, `patch`, `del`) with automatic `Authorization: Bearer <token>` injection, grouped domain APIs (`authApi`, `leadsApi`, `usersApi`, `adminApi`, `healthApi`), and structured `ApiClientError` parsing.
   - Vite proxies `/api/*` requests to `http://127.0.0.1:8080` during local development (`VITE_API_BASE_URL` can be set for separate deployments).
2. **API & Security Layer (`backend/src/main/java/com/minicrm/`)**:
   - `JwtAuthenticationFilter` + `JwtService` validate incoming Bearer tokens and verify user `active` status on protected endpoints.
   - `SecurityConfig` (`@EnableMethodSecurity`) protects `/api/admin/**` with `hasRole("ADMIN")`, and `@PreAuthorize("hasRole('ADMIN')")` restricts lead owner assignment.
   - `GlobalExceptionHandler` (`@RestControllerAdvice`) returns uniform JSON `ApiErrorResponse` payloads (`timestamp`, `status`, `error`, `message`, `path`, `fieldErrors`) for validation (`400`), auth (`401`), forbidden (`403`), missing resources/routes (`404`), unsupported methods (`405`), and conflicts (`409`).
3. **Service & Persistence Layer**:
   - `LeadService` uses `MongoTemplate` for case-insensitive regex search, multi-criteria filtering (`status`, `source`, `assignedTo`), and whitelisted sorting, alongside `LeadRepository` for CRUD, stats, and bulk updates.
   - `AdminUserService` handles admin user management, self-protection guardrails, and automatic lead unassignment when a user is deleted.
   - `DataSeeder` ensures a default admin account (`admin@minicrm.io`) exists on first startup when no users exist; leads start empty with no mock records.

---

## Project Structure

```text
Mini CRM/
├── backend/
│   ├── src/
│   │   ├── main/java/com/minicrm/
│   │   │   ├── config/        # DataSeeder (default admin account)
│   │   │   ├── controller/    # AuthController, LeadController, AdminController, UserController, HealthController
│   │   │   ├── dto/           # Validated request/response records
│   │   │   ├── exception/     # GlobalExceptionHandler & custom exceptions
│   │   │   ├── model/         # Lead, User, LeadStatus, LeadSource
│   │   │   ├── repository/    # Spring Data MongoDB repositories
│   │   │   ├── security/      # SecurityConfig, JwtService, JwtAuthenticationFilter, CustomUserDetailsService
│   │   │   └── service/       # AuthService, LeadService, AdminUserService
│   │   ├── main/resources/
│   │   │   └── application.properties
│   │   └── test/              # JUnit 5 + MockMvc integration tests
│   ├── mvnw / mvnw.cmd        # Maven Wrapper (no global Maven install required)
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/        # AuthScreen, StatsCards, LeadTable, LeadCardGrid, LeadControls,
│   │   │                      # LeadFormModal, AdminUsersPanel, AdminUserModal, ModalShell, ConfirmDeleteModal, ToastBanner
│   │   ├── constants/         # Status and source metadata helpers (crm.js)
│   │   ├── services/          # Centralized API registry & client (api.js)
│   │   ├── utils/             # Shared date, follow-up, validation, and avatar helpers (formatters.js)
│   │   ├── App.jsx            # React Router setup & dashboard orchestration
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── Mini-CRM.postman_collection.json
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
git clone https://github.com/nitindiwewar/Mini-CRM.git
cd "Mini-CRM"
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

- **Default Admin Account:** `admin@minicrm.io` / `Password123!` (click **Use Admin** in the **Admin Demo** section on `/login`, or register a standard user via the **Register** tab).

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
| `GET` | `/api/leads` | List leads (supports `search`, `status`, `source`, `assignedTo`, `sortBy`, `sortDir`) |
| `GET` | `/api/leads/stats` | Get dashboard counts (`totalLeads`, `newLeads`, `contactedLeads`, `interestedLeads`, `convertedLeads`, `lostLeads`) |
| `GET` | `/api/leads/{id}` | Retrieve a single lead by ID |
| `POST` | `/api/leads` | Create a new lead (validated) |
| `PUT` | `/api/leads/{id}` | Update full lead details and status (validated) |
| `PATCH` | `/api/leads/{id}/status` | Update only the lead's status |
| `PATCH` | `/api/leads/{id}/assign` | Assign or update a lead owner (`ROLE_ADMIN` only) |
| `DELETE` | `/api/leads/{id}` | Delete a lead by ID |

### Admin & Team Endpoints (`/api/admin`, `/api/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/assignees` | Bearer JWT | List active users for lead assignment & owner filtering |
| `GET` | `/api/admin/users` | `ROLE_ADMIN` | List all users with assigned lead counts and active status |
| `POST` | `/api/admin/users` | `ROLE_ADMIN` | Create a new user or admin account |
| `PUT` | `/api/admin/users/{id}` | `ROLE_ADMIN` | Adjust user name, email, role, active status, or password |
| `DELETE` | `/api/admin/users/{id}` | `ROLE_ADMIN` | Delete a user and unassign their leads |
| `PATCH` | `/api/admin/leads/bulk-update` | `ROLE_ADMIN` | Bulk-update status and/or owner for selected leads |
| `POST` | `/api/admin/leads/bulk-delete` | `ROLE_ADMIN` | Bulk-delete selected leads |

### Health Check
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service health & timestamp |

> A ready-to-import Postman collection for all endpoints is available at [Mini-CRM.postman_collection.json](docs/Mini-CRM.postman_collection.json).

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
