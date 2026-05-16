# MH Interior Design

A luxury interior design studio website for MH Interior Design, based in Amroha, Uttar Pradesh, India — with a full admin panel, booking system, review moderation, contact management, and branded email notifications.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mh-interior run dev` — run the frontend (port 21732)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `RESEND_API_KEY`, `ADMIN_PASSWORD`, `JWT_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Email: Resend (branded dark/gold HTML templates)
- Auth: JWT (jsonwebtoken) — admin panel only
- AI Chat: OpenAI via Replit AI Integrations proxy

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for API contract
- `lib/api-zod/` — generated Zod schemas (from codegen)
- `lib/api-client-react/` — generated React Query hooks (from codegen)
- `lib/db/src/schema/` — Drizzle table definitions
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/email.ts` — Resend email templates
- `artifacts/api-server/src/lib/auth.ts` — JWT admin auth
- `artifacts/mh-interior/src/` — React frontend
- `artifacts/mh-interior/src/pages/AdminPanel.tsx` — admin dashboard
- `artifacts/mh-interior/src/components/` — all site sections

## Architecture decisions

- Contract-first API: OpenAPI spec → codegen → Zod validators + React Query hooks
- No payment system — booking status only (pending / confirmed / completed / rejected)
- Reviews require admin approval before appearing publicly
- One-click email action tokens (48hr expiry) for confirm/reject directly from email
- Admin panel protected by password → JWT (stored in localStorage)
- Resend used for all transactional emails to mayan7296@gmail.com

## Product

**Public Site:**
- Cinematic hero, About, Services (10), Portfolio (filterable gallery), Testimonials (live approved reviews), Why Choose Us, Consultation Booking (real-time slot availability), AI Chat assistant, Contact form, Footer

**Admin Panel** (`/admin`, password: `mhinterior2025`):
- **Bookings tab** — view all bookings, change status (pending/confirmed/completed/rejected)
- **Reviews tab** — approve/reject/pin/delete submitted reviews; only approved ones show publicly
- **Contacts tab** — view contact form submissions, mark as replied, delete

**Email Notifications** (to mayan7296@gmail.com):
- New booking — with one-click Confirm / Reject buttons in email
- Booking status change
- New review submission
- New contact form message

## User preferences

- All admin notification emails go to mayan7296@gmail.com
- Email sent via Resend with luxury dark/gold branded HTML templates
- No payment gateway — booking status management only
- Admin password: mhinterior2025 (change via ADMIN_PASSWORD env var)

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes
- The `codegen` script only runs orval (not typecheck:libs) — run `codegen:check` to include typecheck
- Action tokens for email buttons are single-use and expire after 48 hours
- The `lib/api-zod/src/index.ts` must only export from `./generated/api` (not types subfolder) to avoid duplicate export conflicts
