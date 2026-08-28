# Changelog

## QRFlow Clean + SOLID v2 — 2026-08-27

### Product
- rebranded the complete product experience as QRFlow
- replaced the dark-first MVP with a light-first violet/mint/coral/warm-yellow palette
- separated `/login` and `/register`
- registration now creates a session immediately
- successful authentication redirects to `/dashboard`
- authenticated header exposes dashboard identity and sign-out
- dashboard analytics are owner-scoped

### Frontend architecture
- reorganized business code by feature (`auth`, `qr-codes`, `analytics`)
- introduced shared HTTP/configuration boundaries
- extracted QR payload, preview, type selector and design controls
- added safe session parsing/expiration rules
- improved QR payload escaping/validation
- removed legacy JavaScript source/configuration leftovers

### Backend architecture
- moved to Clean Architecture boundaries: Domain, Application, Infrastructure, API
- added Dependency Inversion ports for Identity, JWT, repositories, clock and unit of work
- moved business rules into entities/value rules and Application use cases
- kept controllers thin
- added owner isolation to QR management and analytics
- added centralized ProblemDetails exception handling and redirect rate limiting
- enforced expiration invariants on both create and update

### Quality
- 22 frontend/static regression tests
- xUnit Domain/Application suite
- architecture dependency guards
- 11-stage local end-to-end smoke test
- separate frontend/backend/container GitHub Actions
- QA report added under `docs/QA_REPORT.md`
