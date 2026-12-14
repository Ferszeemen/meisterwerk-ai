# MeisterWerk — AI-assisted order management for tradespeople

[Live demo](https://ai-handwerker-demo.de) · [Privacy notice](https://ai-handwerker-demo.de/datenschutz)

MeisterWerk is a full-stack portfolio project that models the workflow of a small German trades business: receiving project enquiries, organizing orders and attachments, and preparing indicative cost estimates with AI. The German-language application runs on a self-managed VPS and uses managed authentication, PostgreSQL and object storage.

The interesting part of the project is not just the AI integration. It is making a normally internal administration tool available as a public demo, with isolated workspaces, bounded resource consumption and automatic removal of temporary data.

> **Demo only.** No real trades services are offered. Estimates are illustrative, not binding quotations. Use fictional contact details and non-sensitive files; the login email must be your own.

## 1. Try the application

1. Open the [live demo](https://ai-handwerker-demo.de) and select **Live-Demo starten**.
2. Confirm your email using the six-digit one-time code. Check the spam folder if the email does not arrive.
3. Enter the order-management workspace or submit a new project enquiry. A new workspace normally starts with five sample orders and lasts 24 hours.
4. Create an order, upload photos or PDFs, edit its status and notes, or request an AI estimate. A suitable website enquiry can be analyzed automatically; a manual analysis can be started without sending an email.

Try a description such as *"12 m² Bodenfliesen im Flur verlegen, ebener Estrich, Feinsteinzeug 30 × 60 cm, Fliesen bereits vorhanden."* The estimate depends on the configured price catalogue and whether enough information is available. An image without a reliable description or quantity should not produce an invented price.

The Owner Console is a separate, restricted operational view, not part of the visitor demo.

## 2. System architecture

```mermaid
flowchart LR
    B["Browser"] -->|"HTTPS"| C["Caddy reverse proxy"]
    DNS["Cloudflare DNS"] -.-> C
    B -->|"OTP / CAPTCHA"| A["Supabase Auth"]
    B -->|"Signed upload / download"| S["Private Storage"]
    C --> N["Next.js application"]
    N -->|"Server-side API and RPC"| P["Supabase PostgreSQL"]
    N --> S
    N -->|"Manual analysis webhook"| W["Self-hosted n8n"]
    P -->|"Ready-order event"| W
    W -->|"Claim / persist result"| P
    W -->|"Signed photo URLs"| S
    W -->|"Vision and estimation"| AI["OpenAI API"]
    W -->|"Result emails"| E["Resend"]
    A -->|"OTP via SMTP"| E
    T["systemd cleanup timer"] -->|"Authenticated internal request"| N
```

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| UI and application | Next.js 16 App Router, React, TypeScript, Tailwind CSS | Public pages, enquiry form, admin workspace, server-rendered views and API endpoints |
| Data and identity | Supabase Auth, PostgreSQL, private Storage | Email verification, isolated sessions, order records, transactional limits and files |
| File processing | TUS, Sharp | Resumable intake uploads, image thumbnails |
| Automation | n8n, OpenAI | Asynchronous photo analysis, price-list matching, validated estimates and email orchestration |
| Infrastructure | Linux VPS, Docker Compose, Caddy, systemd | Container deployment, HTTPS, cleanup and operations |
| External services | Cloudflare, Resend, UptimeRobot | DNS, bot protection, email delivery and availability monitoring |
| Engineering | GitHub Actions, Node test runner, ESLint, TypeScript | Automated verification and version-controlled changes |

The application uses Next.js as both the frontend and the backend-for-frontend. There is no separate REST application server: route handlers orchestrate work, PostgreSQL handles transactional invariants, and n8n handles longer-running external calls.

## 3. Frontend and order lifecycle

The interface contains three distinct areas:

- **Public website and enquiry form**: project description, contact details, verified email and optional attachments. The form provides field validation, session-scoped draft recovery and upload progress. Selecting additional photos or PDFs appends to the selection; repeated selections are deduplicated by file metadata.
- **Demo administration**: searchable, filterable orders with status changes, customer and project editing, internal notes, manual and AI price ranges, photo gallery and document management. Orders can also be created directly with only a customer name required; the verified email is assigned by the server.
- **Owner Console**: session metadata, usage counts, configurable platform limits and session termination. It does not expose a regular view of private order contents.

The public enquiry and admin workspace use the same order model instead of maintaining two independent systems.

### Upload pipeline

Uploading large files through the Next.js server would increase memory use and make interrupted submissions harder to recover. The intake flow uses a server-authorized upload plan and direct resumable uploads to Storage:

```mermaid
sequenceDiagram
    participant U as Browser
    participant N as Next.js API
    participant D as PostgreSQL
    participant S as Private Storage
    participant W as n8n
    U->>N: POST /api/orders (form + file metadata + request key)
    N->>D: Validate session, reserve quota, create order and upload plan
    N->>S: Generate signed upload tokens
    N-->>U: Order ID and upload plan
    loop Selected files
        U->>S: Resumable TUS upload
        S-->>U: Upload progress
    end
    U->>N: POST /api/orders/id/finalize
    N->>S: Verify object metadata
    N->>D: Register attachments and mark order ready
    D-->>W: Ready-order event
    N-->>U: Successful submission
```

The order is not ready for automated processing until finalization. An idempotency key and stored upload plan allow a matching interrupted request to resume without creating another order or uploading already verified files again. Changed upload plans are rejected rather than silently mixed with existing files.

Finalization checks the expected attachment metadata, records the files, and transitions an owned uploading order to ready. Repeated finalization of an already ready order is supported. Image thumbnails are generated separately with Sharp; the original remains available through a short-lived signed URL.

Admin uploads use a separate prepare/upload/confirm flow with storage reservations. Both paths share the same session storage budget. The browser checks the selected set early, while the database enforces the actual remaining capacity.

| Attachment | Limits |
| --- | --- |
| JPG / PNG | 10 MiB per photo |
| PDF | 20 MiB per document; up to 10 documents per order |
| Combined session storage | 100 files and 200 MiB, including applicable reservations and files pending cleanup |
| Automatic photo-based AI estimation | Up to 15 photos; larger sets require manual review |

PDF files are stored and available for inspection in the workspace; the estimation workflow analyzes project text and images rather than extracting the contents of PDFs.

## 4. Backend and access control

A Supabase Auth session proves the user's identity. A separate application-level demo session defines which workspace the user may access and when access expires. Re-authentication does not grant another workspace or reset its lifetime while an eligible session remains active.

The public client receives only the publishable Supabase key. Server-only operations use a privileged client after verifying identity, session status, expiration, verified email and order ownership. Because the privileged client bypasses RLS, explicit ownership checks at the application and SQL boundaries are essential.

Every order belongs to a demo session through `demo_session_id`. An order UUID by itself does not grant access. The API derives the session and recipient email from the authenticated user rather than trusting client-supplied values. Historical orders without a demo session are not assigned to visitors.

The key API groups are:

| Endpoint group | Purpose |
| --- | --- |
| `/api/demo/session` | Read, obtain or reuse a verified demo session |
| `/api/orders` | Validate customer enquiries and prepare upload plans |
| `/api/orders/[id]/finalize` | Verify completed uploads and finalize intake |
| `/api/admin/orders` | Session-scoped create, update and delete operations |
| `/api/admin/orders/[id]/attachments` | Prepare, confirm and delete attachments |
| `/api/admin/orders/[id]/send-to-ai` | Reserve and dispatch a manual AI run |
| `/api/admin/orders/[id]/ai-run-status` | Report asynchronous processing state |
| `/api/owner/*` | Restricted platform settings and session management |
| `/api/internal/*` | Secret-protected cleanup and thumbnail operations |

Additional safeguards:

- RLS is enabled on all 15 application tables. Direct table privileges are revoked for anonymous and ordinary authenticated clients, including the price catalogue and upload reservations. Application RPCs are not executable by these roles. Default privileges for new application objects created by the migration role are restricted; trusted server access remains available.
- Storage buckets for originals and thumbnails are private. New download links are limited to ten minutes or the remaining demo lifetime, whichever is shorter (with a small safety margin).
- The request proxy rejects cross-origin mutations. Caddy overwrites the trusted client-IP header; the application uses an HMAC of the IP for quota enforcement.
- Turnstile protects demo and owner sign-in. The CAPTCHA secret belongs in Supabase Auth, not the browser bundle.
- Owner access is verified against a configured user UUID and confirmed email. Owner and visitor authentication share browser storage; separate browser profiles are appropriate when testing both roles simultaneously.

### Resource limits

The public demo must not allow unlimited Storage usage, email sending or paid AI processing. Quota reservations are checked transactionally in PostgreSQL rather than using client-side counters.

Typical defaults are one new session per verified user and three per IP in a rolling 24-hour window; 20 newly created orders per session; ten AI runs per user, fifteen per IP and 100 globally per 24 hours, with at most five concurrent reserved AI runs. Manual analysis also has a per-order limit and cooldown. These are demo configuration values, not promises of a fixed number of provider API calls: one AI run can involve multiple model requests and retries.

Owner settings can change selected limits or disable demo access. The fixed storage ceilings remain enforced independently of the UI.

## 5. PostgreSQL and Storage

The database schema is maintained as versioned SQL migrations in the private development repository. The public portfolio release documents the schema and architecture rather than distributing deployment-specific SQL. Supabase hosts the application database, authentication and private buckets in the configured London region (UK). The PostgreSQL instance used internally by n8n is separate.

```mermaid
erDiagram
    AUTH_USERS ||--o{ DEMO_SESSIONS : authenticates
    DEMO_SESSIONS ||--o{ ORDERS : owns
    DEMO_SEED_ORDERS o|--o{ ORDERS : templates
    ORDERS ||--o{ ATTACHMENTS : contains
    ORDERS ||--o{ PENDING_UPLOADS : prepares
    ORDERS ||--o{ AI_MANUAL_RUNS : processes
    ORDERS ||--o{ ORDER_EMAIL_DELIVERIES : notifies
    DEMO_SESSIONS o|--o{ DEMO_USAGE_EVENTS : accounts
    DEMO_SESSIONS o|--o{ DEMO_SESSION_EVENTS : audits
    DEMO_SESSIONS ||--o| DEMO_CLEANUP_JOBS : schedules
    DEMO_SESSIONS ||--o{ DEMO_DELETED_ORDER_FOLDERS : tracks
    DEMO_SESSIONS ||--o{ DEMO_ADMIN_UPLOAD_RESERVATIONS : reserves
```

The diagram is a logical overview of the main relationships rather than an exhaustive schema dump.

| Tables | Responsibility |
| --- | --- |
| `orders`, `attachments`, `pending_uploads` | Business records, file metadata and in-progress upload plans |
| `price_items` | Reference service catalogue: external ID, name, unit, price range and automatic pricing eligibility |
| `ai_manual_runs`, `order_email_deliveries` | Durable processing and delivery state |
| `demo_sessions`, `demo_settings`, `demo_seed_orders` | Workspace identity, configurable policy and sample templates |
| `demo_usage_events`, `demo_session_events` | Quota reservations, settlement and audit metadata |
| `demo_cleanup_jobs`, `demo_deleted_order_folders`, `demo_admin_upload_reservations` | Deferred deletion, leases and storage accounting |
| `admin_users` | Legacy administrator identity records; not the source of demo-user authorization |

SQL functions provide atomic session creation, quota reservation and settlement, managed order operations, AI processing claims and cleanup coordination. Foreign keys, unique constraints and locks keep concurrent requests from independently consuming the same reservation or creating duplicate records.

Objects are stored under order-specific paths in the `order-attachments` and `order-thumbnails` buckets. Database rows keep metadata and ownership context; signed URLs grant temporary access without making either bucket public.

### Temporary data and cleanup

Ending a demo session blocks new privileged requests immediately. A database cron job expires sessions and enqueues cleanup every five minutes. A separate systemd timer invokes the authenticated Next.js cleanup worker, which removes Storage objects and associated database records.

Deletion is deliberately delayed to account for previously issued upload tokens: normally at least 130 minutes, or 25 hours for unfinished resumable uploads. Deleting an individual order removes it from the workspace immediately and queues its Storage folder for later removal. Pending deletion remains part of the storage budget until cleanup succeeds.

The worker uses retryable jobs with lease tokens, preventing an outdated worker from acknowledging another worker's claim. A separate reconciliation process handles abandoned AI runs, unclaimed ready orders and interrupted email deliveries. Completed metadata is subject to a configurable retention period (normally 30 days). Supabase Auth accounts and operational backups follow separate retention rules.

## 6. AI estimation and n8n

The n8n workflow is self-hosted, so automation runs outside the web request lifecycle. The exported workflow is available in [workflows/handwerker-ai_workflow.json](workflows/handwerker-ai_workflow.json).

```mermaid
flowchart TD
    A["Ready website enquiry"] --> C["Validate webhook and claim AI run"]
    B["Manual AI request"] --> C
    C --> D["Fetch order and photo metadata"]
    D --> E{"Photo limit exceeded?"}
    E -->|Yes| M["Manual review"]
    E -->|No| F{"Photos available?"}
    F -->|Yes| V["Sign photos and analyze images"]
    F -->|No| P["Load price catalogue"]
    V --> P
    P --> L["LLM: select service and quantity"]
    L --> J["Parse JSON and validate catalogue match"]
    J --> K{"Calculation justified?"}
    K -->|No| M
    K -->|Yes| R["Calculate quantity × catalogue range"]
    M --> S["Persist outcome and settle usage"]
    R --> S
    S --> T{"Email requested by workflow and allowed?"}
    T -->|Yes| U["Claim delivery and send via Resend"]
    T -->|No| X["Finish"]
    U --> X
```

An automatic run is triggered when a website order transitions to ready. A manual run starts from the admin workspace, reserves a usage slot and sends the order/run identifiers to n8n. The workflow validates its webhook input, obtains the relevant database claim and only then proceeds with model calls.

The export uses a vision model for photo context and a text model to match the description to an existing catalogue position. Image analysis is optional, and signed links are temporary. The model returns structured data including the selected external ID, quantity, unit, confidence and explanation.

**Prices are calculated in code, not accepted from the language model.** The result preparation step looks up the chosen active catalogue item, checks the service and quantity confirmation flags, unit, pricing eligibility, confidence threshold and price range. When these checks pass, the quantity is multiplied by the catalogue's minimum and maximum rates.

For example, 12 m² at an example catalogue range of 43–82 EUR/m² produces 516–984 EUR. If the quantity or service is not established, the intended result is a manual-review outcome rather than a guessed price. The model confidence is a heuristic, not a statistically calibrated probability.

Results are persisted separately from the manually entered estimate. A revision counter tracks description and attachment changes. Existing results remain visible but are flagged as stale when the input revision differs from the analyzed revision; a successful rerun on unchanged inputs clears the flag. Changing status or internal notes does not invalidate a price.

Email delivery is guarded by a database claim tied to the verified address and a unique delivery key. The automatic path can send a result after a successful claim; the manual path offers a send-email choice. Failed and uncertain operations have explicit states and recovery logic rather than blindly dispatching another paid request.

The repository export is a deployment reference. Runtime credentials, workflow activation, and changes made directly in the n8n editor must be checked against the export before an independent installation. The published sample must not be pointed at the live database or webhook.

## 7. Deployment and operations

The live deployment uses a Contabo Linux VPS with separate Docker Compose stacks for the Next.js application and n8n. The application container is built with a multi-stage Node.js 24 Dockerfile and runs as an unprivileged user. n8n uses its own PostgreSQL container for automation state.

```mermaid
flowchart TB
    I["Internet"] --> C["Caddy: HTTPS and reverse proxy"]
    subgraph VPS["Contabo VPS"]
        C --> WEB["Next.js container"]
        C --> N8N["n8n container"]
        N8N --> DB["n8n PostgreSQL"]
        TIMER["systemd cleanup timer"] --> WEB
        BACKUP["Scheduled encrypted n8n backups"] --> LOCAL["Local backup copies"]
    end
    WEB --> SB["Supabase Cloud"]
    N8N --> SB
    BACKUP --> DRIVE["Encrypted off-site copy in Google Drive"]
    MON["UptimeRobot"] --> C
```

The application and n8n listen on loopback-bound host ports; Caddy is the public HTTPS entry point. Cloudflare manages DNS records in DNS-only mode and provides the Turnstile challenge. Cloudflare's reverse proxy is not in the live application request path.

The production environment is kept outside the repository. Public build-time values and server secrets are separated, and startup validates mandatory configuration. The web and n8n services use separate Supabase credentials. Webhooks and internal jobs use independent shared secrets.

Email is delivered through Resend, with the sending region configured in Ireland. The domain has SPF, DKIM and DMARC records. Supabase uses SMTP for OTP; n8n uses Resend for result messages. The sending region does not imply that all provider data is stored in the EU.

Operational measures in the hosted setup:

- Docker restart policy and application health check.
- UptimeRobot monitoring of the public website.
- systemd timer invoking session and Storage cleanup independently of browser activity.
- Scheduled GPG-encrypted n8n backups, with local copies retained for seven days and off-site Google Drive copies for 30 days. A manual backup procedure is also available. This covers the automation environment; it is not a claim that the entire managed Supabase database and Storage are backed up by that script.
- Private development repository, backup branches before major changes, SQL migration history, and automated verification before application deployment.

The repository contains the [Dockerfile](Dockerfile), [Compose configuration](deploy/docker/compose.yaml), [systemd units](deploy/systemd) and [cleanup script](scripts/demo-cleanup.sh). Host-specific backup configuration, keys and credentials are not distributed as part of this source tree documentation.

## 8. Repository structure and development

| Path | Contents |
| --- | --- |
| `app/` | App Router pages and API route handlers |
| `components/`, `hooks/` | UI, client state, forms and upload interactions |
| `lib/server/` | Server-side authorization, business operations, Storage and cleanup |
| `lib/anfrage/`, `lib/admin/` | Browser-side submission and attachment helpers |
| `lib/supabase/` | Browser, SSR and privileged Supabase clients |
| `workflows/` | n8n workflow export |
| `deploy/`, `scripts/` | Deployment templates and maintenance utilities |
| `tests/` | Automated application and integration-contract tests |

The public repository is a portfolio source release, intended for technical review alongside the hosted demo. Database migrations, internal rollout instructions and production configuration are kept in the private development repository. Consequently, this is not a turnkey self-hosting package: a separate database schema, authentication setup, Storage configuration and automation environment are required to run the complete application independently.

The development environment uses Node.js 24 and npm with a committed lockfile. The hosted demo is the recommended way to explore the full workflow. Never reuse production credentials or activate a copied workflow against the live environment.

## 9. Verification and engineering decisions

GitHub Actions runs dependency installation, automated tests, ESLint, Next.js type generation, TypeScript checks and a production build. Locally:

```bash
npm test
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

The test suite loads real TypeScript business logic and route handlers with mocked Supabase, Storage and network boundaries. Coverage includes authorization, session ownership, upload recovery, file-selection limits, order mutation, AI dispatch, email/cleanup contracts and Owner settings. These tests complement, rather than replace, browser checks and real service integration tests. The public snapshot retains application-side and workflow contract checks; assertions that require the private SQL migrations remain in the private development repository.

A few deliberate trade-offs:

| Decision | Reason |
| --- | --- |
| Next.js server + managed database | Keep deployment compact without giving up server-side authorization |
| Direct signed uploads | Avoid routing large binary payloads through the application server |
| Database-side quota reservations | Enforce limits under concurrency rather than trusting client counters |
| n8n outside the web process | Separate slow external calls from interactive request handling |
| Catalogue-based calculation | Make the numerical estimate reproducible and constrain model output |
| Temporary workspaces with delayed deletion | Support a public demo while accounting for outstanding upload credentials |
| Single VPS and hosted Supabase | Keep infrastructure maintainable at portfolio scale rather than introduce unnecessary distributed services |

This project demonstrates a complete vertical slice: a user-facing application, backend APIs, relational data design, asynchronous AI automation, storage security, operational controls and self-managed deployment. It is not a production quoting engine or a claim of exhaustive security or browser compatibility. The focus is a working, understandable system with explicit boundaries and recoverable failure paths.
