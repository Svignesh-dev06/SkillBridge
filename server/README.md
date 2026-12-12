# SkillBridge API

The backend is a versioned Express REST API backed by MongoDB and Mongoose. It owns authentication, role authorization, validation, published learning content, student activity, community moderation, and admin analytics. The client uses this API for student authentication, the published catalog, and student course and roadmap progress.

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and a private, randomly generated `JWT_SECRET` of at least 32 characters. Local development uses the isolated `skillbridge_test` database by default (`MONGODB_DB_NAME`); production should use the separate `skillbridge` database. The configured name overrides any database path in `MONGODB_URI`.
2. Set `CLIENT_URL` to the frontend origin. Firebase sign-in additionally needs the matching `FIREBASE_PROJECT_ID`. Enable Email/Password and Google providers in Firebase Authentication.
3. Install packages and start the API from this directory:

   ```sh
   npm install
   npm run dev
   ```

4. The API listens on `http://localhost:5000/api/v1`. `GET /health` is a liveness check; `GET /ready` is a readiness check that returns HTTP 503 when MongoDB is disconnected.

For the client, copy `client/.env.example` to `client/.env.local`, set `VITE_API_URL` to the API base URL, then run `npm install` and `npm run dev` from `client/`. The default development URL is `http://localhost:5000/api/v1`; deployments using separate origins must configure matching `CLIENT_URL`, CORS, and cookie settings on the server.

To create the initial administrator, configure `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, and a `SEED_ADMIN_PASSWORD` of at least 12 characters in the private `.env`, then run `npm run seed:admin`. The command will not promote or overwrite an existing account. `npm run db:indexes` safely creates declared indexes; it does not drop existing indexes.

Use `npm test` for the HTTP validation tests. Tests provide local-only fallback configuration and do not connect to MongoDB.

## Authentication and request security

- Register, login, and Google sign-in use Firebase Authentication when the client and server Firebase settings are configured. The API verifies Firebase identity through Firebase Identity Toolkit, stores the Firebase UID alongside the platform account, then issues an `HttpOnly` platform JWT cookie. The cookie is verified against the current user record on every authenticated request. Existing email/password accounts can still sign in through the legacy login during migration.
- Before any state-changing request, call `GET /auth/csrf`; send the returned `data.csrfToken` in the `X-CSRF-Token` header. Keep the cookie sent by the browser as well.
- Browsers must send requests with credentials enabled. CORS allows only `CLIENT_URL`.
- Production requires an HTTPS `CLIENT_URL`; `COOKIE_SECURE` is enabled automatically. `COOKIE_SAME_SITE=none` requires `COOKIE_SECURE=true`.
- Public registration always creates a student account. Only an existing administrator can manage roles.
- Requests are size-limited, validated with strict schemas, and protected by Helmet, rate limits, CSRF checks, and backend role checks.
- Never commit `.env` or put server secrets in frontend variables.

## Response format

Successful requests return `{ "success": true, "message": "...", "data": ... }`; list responses also include `pagination` with `page`, `limit`, `total`, and `totalPages`. Errors return `{ "success": false, "message": "...", "errors": [] }`. Unknown fields and invalid identifiers are rejected.

## API endpoints

All paths below are relative to `/api/v1`. Requests with bodies use JSON. Mutating requests require the CSRF header; routes marked **student/admin** also require the corresponding signed-in role.

### Health and authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Liveness check; remains available when MongoDB is disconnected |
| GET | `/ready` | Public | Readiness check; returns HTTP 503 when MongoDB is disconnected |
| GET | `/auth/csrf` | Public | Issue CSRF token and cookie |
| POST | `/auth/register` | Public, rate-limited | Create a student account |
| POST | `/auth/login` | Public, rate-limited | Sign in with email/password |
| POST | `/auth/google` | Public, rate-limited | Verify a Google ID token (`credential`) |
| POST | `/auth/logout` | Public | Clear auth and CSRF cookies |
| GET | `/auth/me` | Student/admin | Current account |
| PATCH | `/users/me` | Student/admin | Update profile |
| PATCH | `/users/me/password` | Student/admin | Change password |

### Public learning catalog

`GET /careers`, `/roadmaps`, `/courses`, and `/projects` return published records. `GET /{resource}/:slug` returns a published detail record. Lists accept `page`, `limit` (maximum 50), `search`, and `sort` (`newest`, `oldest`, or `title`); supported filters include `category`, `difficulty`, `careerPath`, `priceType`, and `availabilityStatus`.

Course price and certificate fields are only retained as claims when the course is verified. Unverified courses are explicitly marked `unverified`; a verified price requires `lastVerifiedAt`.

Courses may also define `learningOutcomes` and `modules`. Each module requires at least one lesson; lessons contain plain-text `content` and may include a `resourceUrl` for supplementary external material. Every in-platform lesson is required for SkillBridge completion. A lesson's external URL is not treated as a verified completion activity. Existing course records remain valid with an empty `modules` array; no data migration is required.

Example curriculum fields for `POST /admin/courses`:

```json
{
  "learningOutcomes": ["Build a responsive page", "Explain the page structure"],
  "modules": [{
    "title": "HTML foundations",
    "description": "Create a semantic page structure.",
    "lessons": [{
      "title": "Semantic elements",
      "content": "Use headings, paragraphs, and landmarks to describe a page.",
      "duration": "15 minutes",
      "resourceUrl": "https://example.com/reference"
    }]
  }]
}
```

### Student learning activity

| Method | Path | Purpose |
| --- | --- | --- |
| GET, POST | `/enrollments` | List or enroll in a published course, roadmap, or project |
| PATCH | `/enrollments/:id` | Drop an active course or update non-course enrollment state |
| GET | `/enrollments/:id/course-progress` | Read progress for an owned course enrollment |
| POST | `/enrollments/:id/lessons/:lessonId/complete` | Complete a lesson belonging to an owned course enrollment |
| GET, POST | `/progress` | List or save roadmap stage progress |
| PATCH | `/progress/:id` | Update an owned roadmap progress record |
| GET, POST | `/bookmarks` | List or bookmark a published career, course, or project |
| DELETE | `/bookmarks/:id` | Remove an owned bookmark |
| GET | `/notifications` | List own notifications |
| PATCH | `/notifications/:id/read` | Mark an owned notification read |
| PATCH | `/notifications/read-all` | Mark all own notifications read |
| POST | `/reports` | Submit a report against an existing supported record |
| GET | `/reports/me` | List own reports |

Enrollment, progress, bookmarks, and notifications are scoped to the authenticated user. Roadmap completion is calculated from required stages; optional stages do not reduce the completion percentage.
Course completion is derived on the server from the enrollment's completed lesson IDs and the course's current in-platform curriculum. Course progress cannot be set with `PATCH /enrollments/:id`. All lesson completions are owner-checked, and stale lesson IDs no longer count if the curriculum changes. External course activity is not counted.

### Community

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/community/posts` | Public | Paginated published posts |
| GET | `/community/posts/:postId` | Public | Published post details |
| GET | `/community/posts/:postId/comments` | Public | Paginated published comments/replies |
| POST | `/community/posts` | Student/admin | Create a post |
| PATCH, DELETE | `/community/posts/:postId` | Author/admin | Edit or hide a post |
| POST, DELETE | `/community/posts/:postId/like` | Student/admin | Like or unlike a post |
| POST | `/community/posts/:postId/comments` | Student/admin | Add a comment or reply |
| DELETE | `/community/comments/:id` | Author/admin | Hide a comment |

### Administration

Every `/admin` route requires an active administrator account.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/dashboard` | Live account, catalog, and pending-report totals |
| GET | `/admin/analytics` | Registration trends, report totals, and content-created counts; optional `from`/`to` dates |
| GET | `/admin/audit-logs` | Paginated administrator action history |
| GET, PATCH | `/admin/users`, `/admin/users/:id` | Search accounts and update role/active state |
| GET, PATCH | `/admin/reports`, `/admin/reports/:id` | Review and update report status |
| GET, POST | `/admin/careers`, `/admin/roadmaps`, `/admin/courses`, `/admin/projects` | List or create catalog records |
| PATCH, DELETE | `/admin/{careers,roadmaps,courses,projects}/:id` | Update or unpublish a catalog record |
| PATCH | `/admin/{careers,roadmaps,courses,projects}/:id/publication` | Publish/unpublish a record |
| PATCH | `/admin/community/posts/:postId` | Set post status to `published`, `hidden`, or `flagged` |
| PATCH | `/admin/community/comments/:id` | Set comment status to `published`, `hidden`, or `flagged` |

Catalog DELETE is intentionally a soft action: it unpublishes the record so existing enrollments and references are preserved. Admin account changes prevent removing the last active administrator.
