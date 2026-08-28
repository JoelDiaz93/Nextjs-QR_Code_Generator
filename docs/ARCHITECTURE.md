# QRFlow architecture

## Architectural style

QRFlow uses **Clean Architecture** for the backend and a **feature-oriented architecture** for the frontend. The goal is not to create ceremonial layers; it is to keep business rules independent from frameworks and make the product easier to test and evolve.

## Backend boundaries

```mermaid
flowchart TB
    API[QRFlow.Api\nControllers / auth middleware / exception handling]
    APP[QRFlow.Application\nUse cases + ports]
    DOMAIN[QRFlow.Domain\nEntities + value rules]
    INFRA[QRFlow.Infrastructure\nEF Core / Identity / JWT / repositories]
    DB[(PostgreSQL)]

    API --> APP
    APP --> DOMAIN
    API --> INFRA
    INFRA --> APP
    INFRA --> DOMAIN
    INFRA --> DB
```

### Domain

Owns invariant business rules:

- safe QR slugs
- HTTP/HTTPS dynamic destinations
- QR active/paused state
- expiration behavior
- scan event normalization/truncation

The Domain has no dependency on ASP.NET Core, EF Core or PostgreSQL.

### Application

Owns use cases and dependency contracts:

- authentication orchestration
- QR create/list/update/delete
- redirect resolution + scan tracking
- owner-scoped analytics

Application depends on interfaces such as `IQrCodeRepository`, `IIdentityService`, `IAccessTokenGenerator`, `IAnalyticsReadRepository`, `IClock` and `IUnitOfWork`.

### Infrastructure

Implements Application ports:

- EF Core repositories
- PostgreSQL DbContext
- ASP.NET Core Identity adapter
- JWT token adapter
- cryptographic slug generator
- system clock

### API

Only coordinates HTTP concerns:

- routes
- JWT middleware
- CORS
- rate limiting
- ProblemDetails exception mapping
- user-id extraction

Controllers contain no persistence logic.

## Frontend organization

```text
src/
├── app/                      routes/layouts
├── components/               product-level composition
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── domain/
│   │   ├── services/
│   │   └── types/
│   ├── qr-codes/
│   │   ├── components/
│   │   ├── domain/
│   │   └── services/
│   └── analytics/
│       ├── services/
│       └── types/
├── hooks/
├── lib/
└── shared/
    ├── api/
    └── config/
```

Pages orchestrate features; reusable business transformations such as QR payload construction do not live inside presentation components.

## Authentication sequence

```mermaid
sequenceDiagram
    participant U as User
    participant W as Next.js
    participant A as ASP.NET Core
    participant I as Identity

    U->>W: Create account
    W->>A: POST /api/auth/register
    A->>I: Create user
    I-->>A: User id/email
    A-->>W: JWT + email + expiresAt
    W->>W: Persist MVP session
    W-->>U: Redirect /dashboard
```

Registration returns a valid session immediately, making account creation materially different from the old "register then manually sign in" flow.

## Dynamic redirect path

1. QR encodes `https://api-host/q/{slug}`.
2. `RedirectService` loads the QR through `IQrCodeRepository`.
3. Domain evaluates whether the QR is active and unexpired.
4. A privacy-minimized `ScanEvent` is created.
5. The unit of work commits the event.
6. API returns HTTP 302 to the current target URL.

## Analytics isolation

`GET /api/analytics/overview` requires authentication. The owner id is taken from JWT claims and every query is scoped to QR codes belonging to that owner.

## SOLID mapping

| Principle | QRFlow implementation |
|---|---|
| SRP | Controllers, use cases, repositories, Identity, JWT and clock are separate classes. |
| OCP | Infrastructure adapters can change behind Application interfaces. |
| LSP | Test fakes substitute real repositories/gateways in Application tests. |
| ISP | Read analytics, QR persistence, scan persistence and auth contracts are split. |
| DIP | Application owns abstractions; Infrastructure implements them. |

## Evolution path

The MVP keeps the redirect path in ASP.NET Core to avoid premature distributed architecture. If scan latency or cold starts become material, `/q/{slug}` can become an edge/data-plane service while ASP.NET Core remains the authenticated control plane.
