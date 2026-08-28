# QRFlow roadmap

## v1 — Portfolio MVP
- [x] QRFlow product identity and light-first youthful palette
- [x] Separate login and registration journeys
- [x] Automatic post-authentication dashboard redirect
- [x] Auth-aware header + logout
- [x] URL, text, Wi-Fi, email and WhatsApp QR payloads
- [x] SVG/PNG export
- [x] Dynamic QR redirect API
- [x] PostgreSQL persistence
- [x] JWT authentication
- [x] Owner-scoped analytics
- [x] QR management: edit, pause/reactivate, delete
- [x] Backend Clean Architecture boundaries
- [x] SOLID ports/adapters in Application + Infrastructure
- [x] Frontend feature-oriented organization
- [x] Domain/Application unit tests
- [x] Frontend business-logic unit tests
- [x] Local end-to-end smoke script
- [x] Docker local stack
- [x] GitHub Actions quality gates

## v1.1 — Product completeness
- [ ] Generate, review and commit `InitialCreate` EF migration (tooling and production migration mode are prepared)
- [ ] HttpOnly cookie/BFF session model
- [ ] refresh-token rotation and revocation
- [ ] email verification/password recovery
- [ ] campaign folders and tags
- [ ] custom slug form
- [ ] expiration controls in UI
- [ ] logo upload and QR frames
- [ ] vCard/calendar QR types
- [ ] browser-driven Playwright suite

## v1.2 — Portfolio differentiation
- [ ] bulk CSV QR generation
- [ ] API keys + OpenAPI documentation UI
- [ ] smart routing by device/country/time
- [ ] camera QR scanner
- [ ] audit log
- [ ] OpenTelemetry + structured tracing

## v2 — SaaS path
- [ ] organizations and RBAC
- [ ] campaign attribution
- [ ] AI analytics assistant
- [ ] edge redirect data plane if latency requires it
