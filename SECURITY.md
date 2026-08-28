# Security policy

QRFlow is a portfolio MVP, not yet a commercial production SaaS.

## Implemented safeguards

- ASP.NET Core Identity password hashing
- JWT authentication for QR management and analytics
- owner-scoped QR and analytics queries
- HTTP/HTTPS-only dynamic destinations
- CORS allow-list
- per-client fixed-window rate limiting on public redirects
- per-client authentication rate limiting
- no persistence of raw client IP addresses
- scan metadata length limits
- centralized ProblemDetails exception handling
- production JWT secret is required externally; there is no committed fallback signing secret
- configuration/secrets injectable through environment variables / cloud secret references
- `EnsureCreated` restricted to Development; production can require versioned EF migrations
- non-root API container
- health endpoint
- GitHub CI includes npm high-severity audit and backend/frontend quality gates

## Required before commercial production

- move browser session material from localStorage to secure HttpOnly cookies/BFF
- refresh-token rotation/revocation
- email verification and password recovery
- account lockout / more sophisticated credential-abuse controls
- run EF migrations as a dedicated deployment job rather than application startup when scaling beyond one replica
- audit logs and retention controls
- stronger anti-abuse controls for redirect creation
- CSP/security-header hardening
- centralized observability and alerting
- explicit privacy and acceptable-use policies

Never commit real secrets or production connection strings.
