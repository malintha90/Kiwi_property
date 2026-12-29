# ADR 0001: Supabase-hosted PostgreSQL

## Status

Accepted for the KiwiProperty MVP.

## Context

KiwiProperty requires relational data, multi-tenancy, financial reconciliation, transactional job assignment, private file metadata, strict foreign keys, and server-side authorisation. The product requirement explicitly defines one Next.js codebase with Prisma and Supabase-hosted PostgreSQL.

## Decision

Use Supabase-hosted PostgreSQL as the system of record. Use Supabase Auth for identity and sessions, Supabase Storage for private files, and Prisma for application migrations and domain queries.

Do not expose direct database access to the browser in the MVP. Route organisation-owned reads and writes through server actions or Route Handlers with verified Supabase sessions and Prisma membership checks.

## Consequences

- PostgreSQL constraints and Prisma transactions protect financial and assignment invariants.
- UUID primary keys, organisation foreign keys, and status indexes match the required data model.
- Supabase project environments must be separated for development and production.
- Prisma migrations and Supabase Auth configuration must be provisioned together.
- Hosted database credentials remain server-only; no direct credential or service-role key is added to client code.
