# CLAUDE.md — WAIAS

## What is this project?

Legal document generation platform with AI automation and human-in-the-loop workflows. Backend API (NestJS) + Frontend dashboard (Next.js). Handles case management, client tracking, document versioning, file storage (S3), case facts extraction, timeline events, notifications, and AI document drafting via n8n webhooks. Designed for Colombian legal workflows (tutelas, EPS letters, etc.).

## Tech Stack

### Backend (NestJS)
- **NestJS 11** + **TypeScript 5.9** + **Node 20**
- **Prisma 7** + **PostgreSQL 16** (with Neon adapter support)
- **JWT** auth (Passport.js + bcrypt) — Global guard, `@Public()` decorator for open routes
- **@nestjs/swagger** — Auto-generated docs at `/api/v1/docs`
- **AWS S3** — File storage (multi-file upload, presigned URLs)
- **class-validator** + **class-transformer** — DTO validation
- **Axios** — n8n webhook calls
- **RxJS** — SSE notification streaming

### Frontend (Next.js)
- **Next.js 16** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind CSS 4** + **shadcn/ui** (Radix UI components)
- **React Hook Form** + **Zod** — Form validation
- **Recharts** — Dashboard charts
- **jsPDF** + **react-pdf** — PDF export and viewing
- **dnd-kit** — Drag & drop (Kanban board)
- **Sonner** — Toast notifications
- **Axios** — HTTP client
- **cmdk** — Command palette
- **next-themes** — Dark/light mode

### Infrastructure
- **Docker Compose** — PostgreSQL + Backend + Frontend + Nginx + pgAdmin + n8n
- **Nginx** — Reverse proxy, SSL, rate limiting, gzip
- **n8n** — Workflow automation engine for AI document generation

## Quick Start

```bash
# Docker (recommended)
cp .env.example .env
docker compose up -d
# Frontend: http://localhost:80 (via nginx)
# Backend API: http://localhost:3000
# Swagger: http://localhost:3000/api/v1/docs
# pgAdmin: http://localhost:5050
# n8n: http://localhost:5678

# Manual
cd backend && cp .env.example .env && npm install && npx prisma migrate dev && npm run start:dev
cd frontend && npm install && npm run dev
```

## Architecture

```mermaid
graph TB
    A[Browser] --> N[Nginx :80/:443]
    N --> B[Next.js Frontend :3001]
    N --> C[NestJS Backend :3000]
    C --> D[(PostgreSQL 16)]
    C --> E[AWS S3]
    C --> F[n8n :5678]
    F --> F1[Document Generation]
    F --> F2[AI Processing]
    F -->|webhook| C
    C -->|SSE| B
    G[pgAdmin :5050] --> D
```

### Core Domain Model

```
Client → Cases → CaseFiles (S3 uploads: PDF, audio, images, video)
                → Documents → DocumentVersions (AI-generated drafts)
                → Facts (extracted from files)
                → Notes (user annotations)
                → TimelineEvents (case history)
User → Notifications (real-time via SSE)
```

### Human-in-the-Loop Flow

1. User creates Case, uploads CaseFiles to S3
2. `POST /cases/:id/request-draft` triggers n8n workflow
3. n8n calls `GET /cases/:id/context` to get case data
4. AI generates document, n8n sends result via `POST /notifications/webhook/n8n`
5. DocumentVersion created, Notification pushed via SSE
6. User reviews, edits, and approves the document

## Project Structure

```
waias/
├── backend/                          # NestJS API (port 3000)
│   ├── src/
│   │   ├── auth/                     # JWT auth (register, login)
│   │   │   ├── strategies/jwt.strategy.ts
│   │   │   └── dto/ (login, register)
│   │   ├── users/                    # User CRUD
│   │   ├── clients/                  # Client CRUD
│   │   ├── cases/                    # Case management (core entity)
│   │   │   └── dto/ (create, update, filter, request-draft)
│   │   ├── case-files/               # S3 file upload (single + multi)
│   │   ├── documents/                # Document lifecycle
│   │   ├── document-versions/        # Version tracking
│   │   ├── facts/                    # Case fact extraction
│   │   ├── notes/                    # Case notes
│   │   ├── timeline-events/          # Case timeline
│   │   ├── notifications/            # Notifications + n8n webhooks + SSE
│   │   ├── common/
│   │   │   ├── decorators/ (Public, CurrentUser)
│   │   │   ├── guards/ (JwtAuthGuard — global)
│   │   │   ├── filters/ (AllExceptionsFilter)
│   │   │   ├── interceptors/ (TransformInterceptor)
│   │   │   ├── services/ (S3Service)
│   │   │   └── dto/ (PaginationDto)
│   │   ├── prisma/                   # PrismaService
│   │   ├── config/
│   │   ├── app.module.ts
│   │   └── main.ts                   # Bootstrap + Swagger + global prefix
│   ├── prisma/
│   │   ├── schema.prisma             # 10 models
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/                         # Next.js dashboard (port 3001)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # Dashboard
│   │   │   ├── cases/page.tsx        # Case list + Kanban
│   │   │   └── clients/page.tsx      # Client management
│   │   └── components/
│   │       ├── cases/ (CaseList, CaseForm, CaseTimeline, Kanban, PDFExport)
│   │       ├── clients/ (ClientList, ClientForm)
│   │       └── dashboard/ (Charts)
│   ├── Dockerfile
│   └── next.config.ts
│
├── nginx/
│   ├── nginx.conf                    # Reverse proxy + SSL + rate limit
│   └── ssl/
│
├── docker-compose.yml                # 6 services (pg + backend + frontend + nginx + pgadmin + n8n)
├── .env.example                      # Root env vars (Docker Compose)
└── CLAUDE.md                         # This file
```

## Database Schema (Prisma — 10 models)

| Model | Key Fields | Description |
|-------|-----------|-------------|
| **User** | name, email, password, role | System users (lawyers) |
| **Client** | name, documentId, email, phone | Legal clients |
| **Case** | clientId, createdById, caseType, status, title, description, contextJson | Legal cases (core entity) |
| **CaseFile** | caseId, kind (input/artifact), fileType, fileUrl, originalName, aiAnalysis | S3 file uploads |
| **Document** | caseId, documentType, title, status | Generated legal documents |
| **DocumentVersion** | documentId, versionNumber, fileUrl, generatedBy, stepName | Version tracking (AI vs human) |
| **Fact** | caseId, caseFileId, content, type, isRelevant, order | Extracted case facts |
| **Note** | caseId, userId, content | User annotations on cases |
| **TimelineEvent** | caseId, type, description, metadata | Case history timeline |
| **Notification** | userId, type, title, message, isRead, relatedId, relatedType | User notifications |

All models use UUID primary keys and DateTime timestamps.

## API Endpoints

Global prefix: `/api/v1` — Swagger UI at `/api/v1/docs`.

### Auth (Public)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login → JWT token |
| GET | `/api/v1/health` | Health check |

### Cases (Protected — JWT)
| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/v1/cases` | List (filter, paginate, search) / Create |
| GET/PATCH/DELETE | `/api/v1/cases/:id` | Get / Update / Delete |
| GET | `/api/v1/cases/:id/context` | Full case context for AI agents |
| POST | `/api/v1/cases/:id/request-draft` | Request AI document draft (n8n) |

### Case Files (Protected — JWT)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/v1/case-files/upload` | Upload single file to S3 |
| POST | `/api/v1/case-files/upload/multiple` | Upload multiple files (max 10) |
| GET/POST | `/api/v1/case-files` | List (filter by caseId) / Create |
| GET/PATCH/DELETE | `/api/v1/case-files/:id` | Get / Update / Delete |

### Documents (Protected — JWT)
| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/v1/documents` | List / Create |
| GET | `/api/v1/documents/case/:caseId` | List by case |
| GET | `/api/v1/documents/:id/progress` | Document generation progress |
| GET/PATCH/DELETE | `/api/v1/documents/:id` | Get / Update / Delete |

### Resources (Protected — JWT, full CRUD each)
| Resource | Base Route | Notes |
|----------|-----------|-------|
| Users | `/api/v1/users` | With pagination |
| Clients | `/api/v1/clients` | |
| Document Versions | `/api/v1/document-versions` | Filter by documentId |
| Facts | `/api/v1/facts` | Filter by caseId |
| Notes | `/api/v1/notes` | Filter by caseId, userId |
| Timeline Events | `/api/v1/timeline-events` | Filter by caseId, type |

### Notifications (Mixed auth)
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/notifications/webhook/n8n` | Public | n8n webhook callback |
| POST | `/api/v1/notifications/webhook/n8n/test` | Public | Test webhook endpoint |
| GET | `/api/v1/notifications/stream` | Token query | SSE real-time stream |
| GET/POST | `/api/v1/notifications` | JWT | List / Create |
| GET | `/api/v1/notifications/unread-count` | JWT | Unread count |
| PATCH | `/api/v1/notifications/:id/read` | JWT | Mark as read |
| POST | `/api/v1/notifications/mark-all-read` | JWT | Mark all as read |

## Authentication

- **Global JWT Guard** — Applied via `APP_GUARD` in AppModule
- **Public routes** — Decorated with `@Public()` (auth/register, auth/login, health, n8n webhooks)
- **Token format** — `Authorization: Bearer <token>`
- **Payload** — `{ sub: userId, email, role }`
- **Password** — bcrypt hashing
- **Expiration** — Configurable via `JWT_EXPIRES_IN` (default: 7d)
- **SSE auth** — Token passed via `?token=` query parameter (manually verified)

## External Integrations

### AWS S3
- File storage for case files and document versions
- Multi-file upload (up to 10 files per request)
- Supported types: PDF, audio, images, video, transcriptions, OCR, summaries
- S3Service with presigned URLs and metadata

### n8n Webhooks
- **Document drafting** — `POST /cases/:id/request-draft` sends case context to n8n
- **Webhook callback** — `POST /notifications/webhook/n8n` receives AI results
- Processes `completed` (with documentUrl) and `failed` statuses
- Enriched metadata includes: hallazgos, riesgo, estado, camposFaltantes, recomendacionFinal
- Document progress tracked via `/documents/:id/progress`

## Code Conventions

### Backend
- **NestJS modules** — Controller + Service + Module + DTOs per domain
- **Global prefix** — `/api/v1`
- **Validation** — class-validator on DTOs, global ValidationPipe (whitelist, forbidNonWhitelisted, transform)
- **Auth** — Global JwtAuthGuard + `@Public()` decorator
- **S3** — Centralized S3Service in common/services
- **Swagger** — Decorators on all controllers (@ApiTags, @ApiOperation, @ApiResponse, @ApiBearerAuth)
- **Error handling** — Global AllExceptionsFilter
- **Database** — Prisma with snake_case table/column mapping (`@@map`)

### Frontend
- **App Router** — File-based routing under `src/app/`
- **Components** — Domain-organized (cases/, clients/, dashboard/)
- **HTTP** — Axios client
- **Forms** — React Hook Form + Zod validation
- **UI** — shadcn/ui (Radix primitives) + Tailwind CSS 4
- **Kanban** — dnd-kit sortable for case management
- **Theme** — next-themes for dark/light mode
- **Toasts** — Sonner

## Environment Variables

### Root (.env.example — Docker Compose)
| Variable | Description |
|----------|-------------|
| `POSTGRES_DB` | Database name |
| `POSTGRES_USER` | Database user |
| `POSTGRES_PASSWORD` | Database password |
| `NODE_ENV` | Environment |
| `JWT_SECRET` | JWT signing secret (min 32 chars) |
| `JWT_EXPIRATION` | Token expiration (e.g., 7d) |
| `AWS_REGION` | S3 region |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `S3_BUCKET_NAME` | S3 bucket name |
| `CORS_ORIGIN` | Allowed CORS origin |
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `DOMAIN` | Production domain |
| `PGADMIN_EMAIL` | pgAdmin admin email |
| `PGADMIN_PASSWORD` | pgAdmin admin password |
| `N8N_HOST` | n8n host |
| `N8N_PROTOCOL` | n8n protocol (http/https) |
| `WEBHOOK_URL` | n8n webhook base URL |
| `TIMEZONE` | Timezone (e.g., America/Bogota) |
| `N8N_BASIC_AUTH_ACTIVE` | Enable n8n basic auth |
| `N8N_BASIC_AUTH_USER` | n8n basic auth user |
| `N8N_BASIC_AUTH_PASSWORD` | n8n basic auth password |

### Backend (.env.example)
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | Server port (default: 3000) |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiration |
| `AWS_REGION` | S3 region |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `AWS_S3_BUCKET` | S3 bucket name |
| `CORS_ORIGIN` | Allowed CORS origin |

### Frontend (.env.example)
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |
