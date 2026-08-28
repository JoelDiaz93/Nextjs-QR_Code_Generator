# Security policy

QRFlow is a portfolio MVP, not yet a commercial production SaaS.

## Implemented safeguards

- ASP.NET Core Identity password hashing
- JWT authentication for QR management and analytics
- owner-scoped QR and analytics queries
- HTTP/HTTPS-only dynamic destinations
- CORS allow-list
- fixed-window rate limiting on public redirect traffic
- no persistence of raw client IP addresses
- scan metadata length limits
- centralized ProblemDetails exception handling
- configuration/secrets injectable through environment variables
- health endpoint

## Required before commercial production

- move browser session material from localStorage to secure HttpOnly cookies/BFF
- refresh-token rotation/revocation
- email verification and password recovery
- rate limiting and lockout policy for authentication endpoints
- EF Core migrations rather than automatic schema bootstrap
- audit logs and retention controls
- stronger anti-abuse controls for redirect creation
- CSP/security-header hardening
- dependency/security scanning as release gates
- explicit privacy and acceptable-use policies

Never commit real secrets or production connection strings.
