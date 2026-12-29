# KiwiProperty Copilot Instructions

You are assisting with KiwiProperty, a NZ residential property-management SaaS with an invited-contractor maintenance workflow.

- Stack: Next.js App Router, React, TypeScript strict, PostgreSQL, Prisma, Supabase Auth/Storage, Zod, Tailwind, Jest and Playwright.
- Prefer small, reviewable changes and feature-based UI modules.
- State affected files, acceptance criteria, security implications and tests before implementation.
- Never trust client-provided organisation_id, role, price, status or contractor assignment.
- Derive permissions from the verified session and organisation membership.
- Validate API input with Zod and apply organisation-scoped service/repository queries.
- Use Prisma transactions and database constraints for financial and concurrency-sensitive operations.
- Represent money as integer cents and use Pacific/Auckland timezone rules.
- Add unit, integration and E2E coverage for happy, validation, unauthorised and rollback paths.
- Never commit `.env` files or credentials.
- Flag NZ tenancy, privacy, trade licensing and tax assumptions for human review.
