# Threat Model

## Project Overview

This project is a small business website for مؤسسة شبكة المسرة with a React/Vite frontend and an Express 5 API backed by PostgreSQL via Drizzle ORM. Visitors can browse services, submit quote requests, and submit job applications with CV uploads. The site also exposes an `/admin` frontend for managing inbound requests, service catalog data, and site settings. Production-reachable code lives primarily in `artifacts/masara-website`, `artifacts/api-server`, and `lib/db`.

## Assets

- **Quote requests and job applications** — names, phone numbers, email addresses, free-form messages, work history, and CV links. This is the most sensitive user data in the system.
- **Uploaded files** — CV PDFs and service images stored under the server upload directory and exposed through `/api/uploads`.
- **Administrative content and operational settings** — service catalog entries, job type and experience catalogs, contact details, notification targets, and visitor counters.
- **Notification credentials and outbound service access** — SMTP credentials and UltraMsg credentials used by the API to send email and WhatsApp messages.
- **Database contents** — all persisted business data in PostgreSQL, including any future expansion of admin-controlled settings.

## Trust Boundaries

- **Browser to API** — all website and admin actions cross from an untrusted client into the Express API. The server must not trust client-side route guards, hidden UI, or frontend passwords.
- **API to PostgreSQL** — the API has direct write access to all business data. Any missing authorization or unsafe mutation path becomes full data compromise or tampering.
- **API to upload storage** — user-controlled files are written to disk and then served back via a static route. File type, size, naming, and public accessibility must be controlled server-side.
- **API to external notification providers** — anonymous submissions can trigger SMTP and WhatsApp sends. Abuse here can create spam, cost, and operational disruption.
- **Public to administrative boundary** — quote/job submission is intended to be public, while request review, catalog mutation, and settings updates are privileged operations that must be enforced server-side.
- **Production to dev-only boundary** — `artifacts/mockup-sandbox` is assumed not deployed to production and should normally be excluded unless future evidence shows otherwise.

## Scan Anchors

- **Production entry points:** `artifacts/masara-website/src/App.tsx`, `artifacts/api-server/src/app.ts`, `artifacts/api-server/src/routes/*.ts`
- **Highest-risk areas:** `artifacts/api-server/src/routes/jobs.ts`, `quotes.ts`, `services.ts`, `settings.ts`, `job-types.ts`, `experience-levels.ts`, and `artifacts/masara-website/src/pages/Admin.tsx`
- **Public surfaces:** `/`, `/services`, `/quote`, `/careers`, `/contact`, `/api/quotes`, `/api/jobs`, `/api/settings`, `/api/services`, `/api/uploads/*`
- **Privileged surfaces that still require server-side enforcement:** `/admin`, list/update quote and job endpoints, service/job-type/experience/settings mutations
- **Dev-only area usually out of scope:** `artifacts/mockup-sandbox`

## Threat Categories

### Spoofing

The frontend admin page currently represents the only obvious administrative entry point, but client-side checks are not a security boundary. The system must require a server-validated identity for every privileged API operation. Any password or session state kept only in browser code must be treated as attacker-controlled.

### Tampering

Public users can legitimately create quote requests and job applications, but they must not be able to alter statuses, settings, or service catalog content. All administrative mutations must be authorized on the server and accept only validated fields. File upload flows must prevent attackers from storing or serving unexpected content types.

### Information Disclosure

Quote requests, job applications, and CV links contain personally identifiable information and must not be exposed to anonymous users. API responses and static upload routes must avoid leaking private records or documents. Logs and notification failures must not reveal secrets or inbound user content unnecessarily.

### Denial of Service

Anonymous form submissions and file uploads can trigger database writes, disk usage, and outbound SMTP/WhatsApp sends. Public endpoints must have guardrails such as rate limiting, abuse throttling, and bounded payload handling so attackers cannot use them to flood operators or exhaust resources.

### Elevation of Privilege

This project has a sharp public/admin trust boundary but no separate backend admin service. The required guarantee is therefore simple: every privileged read or write must be blocked unless the server independently verifies administrative authorization. Hidden routes, frontend passwords, and local/session storage checks are insufficient and must never be relied on as access control.
