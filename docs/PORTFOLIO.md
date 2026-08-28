# Presenting QRFlow in a portfolio

## One-line pitch

QRFlow is a full-stack dynamic QR management platform where users can create a QR once, change its destination later and measure owner-scoped scan analytics.

## Technical narrative

- Evolved a minimal Next.js QR generator into a cohesive SaaS-style MVP.
- Reworked authentication UX so registration creates a session immediately and both auth flows redirect into the product dashboard.
- Applied Clean Architecture to the .NET backend: Domain rules, Application use cases/ports, Infrastructure adapters and thin API controllers.
- Applied SOLID through segregated repository, Identity, token, clock, analytics and scan contracts.
- Protected analytics per authenticated owner instead of exposing global metrics.
- Used stable slugs + HTTP 302 redirects so a printed QR can keep working after its destination changes.
- Minimized analytics data by not storing raw IP addresses.
- Added automated unit tests plus an end-to-end local smoke flow.
- Designed the deployment path for free-tier hosting while retaining portability to paid infrastructure later.

## Interview discussion points

### Why not microservices?
The current traffic and domain size do not justify distributed operational complexity. Clean boundaries make extraction possible later without paying that cost now.

### Why ASP.NET Core + Next.js?
The split demonstrates a real frontend/API boundary, keeps business logic independent from React and provides a strong typed backend with Identity, EF Core and mature cloud/container support.

### Why repositories/ports?
They allow Application use cases to be tested without PostgreSQL and keep framework-specific code outside the core.

### Why dynamic QR redirects?
The redirect indirection creates a real product capability: target changes, scan analytics, pause/expiration and future routing rules without changing the physical QR.
