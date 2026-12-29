# KiwiProperty MVP Requirements

The MVP is a multi-tenant New Zealand residential property-management SaaS for:

- organisations, members and roles;
- properties and units;
- tenants and tenancies;
- rent schedules, charges, payments and allocations;
- maintenance requests and invited-contractor jobs;
- contractor invoices and manual payment recording;
- inspections, expenses, documents, notifications and audit trails.

## Auth foundation

- Email/password login, signup and password reset.
- Email verification and secure session cookies.
- Organisation creation with the creating user as owner.
- Server-side session protection for portal routes.
- Sensitive actions recorded in the audit log.
- Zod validation and consistent JSON API errors.

## Database

Supabase-hosted PostgreSQL is the selected database. Prisma owns application schema migrations. Supabase Auth owns identity. Prisma models organisation membership and audit data in PostgreSQL.

Live auth and organisation records require environment variables from a Supabase project. Copy `.env.example` to `.env.local`, configure separate development and production projects, then run `npm run db:deploy` before starting the app.
