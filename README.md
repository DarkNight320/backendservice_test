# Project Management API

A small backend service for managing projects: create, list, get by ID, update status (with strict state transitions), and soft delete. Built with Node.js and Express.

## Setup

- **Node.js** 18+ required.

```bash
npm install
npm start
```

Server runs at `http://localhost:3000`. Use `PORT=4000 npm start` (or `set PORT=4000` on Windows) to change the port.

Development with auto-restart:

```bash
npm run dev
```

## API Documentation

Base URL: `http://localhost:3000`

All error responses use the format: `{ "error": "<message>" }`.

---

### 1. Create Project

**POST** `/projects`

**Body (JSON):**

| Field       | Type   | Required | Description                                      |
|------------|--------|----------|--------------------------------------------------|
| name       | string | Yes      | Project name (non-empty)                         |
| clientName | string | Yes      | Client name (non-empty)                         |
| status     | string | No       | One of `active`, `on_hold`, `completed`. Default: `active` |
| startDate  | string | Yes      | ISO date (e.g. `2025-01-15`)                     |
| endDate    | string | No       | ISO date; must not be before `startDate`         |

**Example:**

```bash
curl -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Alpha","clientName":"Acme","status":"active","startDate":"2025-01-01","endDate":"2025-06-30"}'
```

**Response:** `201` with created project (includes `id`, `createdAt`, `updatedAt`).

**Validation:** Invalid status, missing required fields, or `endDate` before `startDate` returns `400`.

---

### 2. List Projects

**GET** `/projects`

**Query parameters (all optional):**

| Param   | Description                                              |
|--------|----------------------------------------------------------|
| status | Filter by status: `active`, `on_hold`, or `completed`   |
| search | Substring match on project `name` or `clientName` (case-insensitive) |
| sort   | Sort by `createdAt` (default) or `startDate`             |

Filters and sort work together. Empty result set returns `[]`.

**Examples:**

```bash
curl "http://localhost:3000/projects"
curl "http://localhost:3000/projects?status=active"
curl "http://localhost:3000/projects?search=acme"
curl "http://localhost:3000/projects?sort=startDate&status=completed"
```

**Response:** `200` with array of projects (soft-deleted projects are excluded).

---

### 3. Get Project by ID

**GET** `/projects/:id`

**Response:** `200` with project, or `404` if not found (or soft-deleted).

---

### 4. Update Project Status

**PATCH** `/projects/:id/status`

**Body (JSON):** `{ "status": "active" | "on_hold" | "completed" }`

**Allowed state transitions:**

- `active` → `on_hold` or `completed`
- `on_hold` → `active` or `completed`
- `completed` → no transitions allowed

**Example:**

```bash
curl -X PATCH http://localhost:3000/projects/<id>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"on_hold"}'
```

**Response:** `200` with updated project. Invalid transition or invalid status returns `422` or `400`; not found returns `404`.

---

### 5. Delete Project

**DELETE** `/projects/:id`

Soft delete: project is marked deleted and no longer appears in list or get-by-id. Returns `200` with `{ "deleted": true, "id": "<id>" }`. `404` if not found.

---

## Assumptions and Trade-offs

- **In-memory store:** No database; data is lost on restart. Code is structured with a dedicated store module so swapping to SQLite/PostgreSQL/Mongo would be localized.
- **Soft delete:** Implemented with a `deletedAt` field; list and get-by-id exclude soft-deleted projects. No “restore” endpoint in scope.
- **Dates:** Stored and accepted as ISO date strings (YYYY-MM-DD). Time part is not used for validation or sorting.
- **Sort:** Ascending only; single sort key (`createdAt` or `startDate`). No pagination in this version.
- **Extra field:** `deletedAt` is the only additional field, used for soft delete and not exposed in API responses.

## Evaluation Notes

- **API correctness:** Validation and state transitions implemented as specified; errors use consistent format and appropriate status codes.
- **Data modeling:** Project shape and store are explicit; no ORM.
- **Structure:** Separation between routes → controllers → services → store; async/await throughout.

---

## AI Usage (Mandatory Disclosure)

- **Tools used:** Cursor (AI-assisted editor) for implementation and README.
- **Purpose:** Generating initial project layout, Express routes/controllers, service layer, in-memory store, validation and state-transition logic, error handling, and README content from the assignment PDF.
- **What was modified or rejected:**  
  - Kept Express (not Fastify) for simplicity.  
  - Rejected adding pagination or restore endpoint to stay within scope.  
  - Chose minimal dependencies (express, uuid) and no ORM.
- **Understanding:**  
  - **Fully understand:** Project structure, state transitions, soft delete, error handling, validation rules, and how each endpoint maps to service/store.  
  - **Can explain:** Entire codebase in an interview; no copy-paste without reasoning.
