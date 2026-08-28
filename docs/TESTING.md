# QRFlow testing strategy

QRFlow uses multiple test levels so each layer is verified at the cheapest useful boundary.

## Frontend business-unit tests

Run:

```powershell
npm test
```

Covered today:

- QR payload construction for URL, text, Wi-Fi, email and WhatsApp
- Wi-Fi reserved-character escaping
- dynamic URL eligibility
- registration form validation and email normalization
- authentication-session serialization, expiration and malformed storage
- auth-flow route/redirect regression guards
- Clean Architecture dependency-direction guards
- QRFlow branding regression guard

The tests use Node 22's built-in test runner and type stripping, so no extra browser-test dependency is required for the MVP.

## Backend Domain/Application tests

Run with local .NET 10:

```powershell
cd backend
dotnet test
```

Or use Docker from the repository root:

```powershell
npm run test:backend
```

Covered today:

- QR creation invariants
- destination safety
- slug normalization
- QR state updates and invalid expiration updates
- authentication orchestration
- duplicate slug handling
- owner isolation in QR update use cases
- redirect resolution and scan recording
- paused QR behavior
- analytics date filling and owner propagation

Application services use test doubles for ports, proving the Dependency Inversion boundary without PostgreSQL.

## Local stack smoke test

With `docker compose up -d --build` and `npm run dev` running:

```powershell
npm run test:smoke
```

The smoke scenario verifies:

1. API health
2. frontend availability
3. registration returns an immediate JWT session
4. login works for the created account
5. dynamic QR creation
6. first public redirect points to the original destination
7. destination update
8. the **same slug** redirects to the new destination
9. authenticated owner-scoped analytics include the scans
10. pause blocks redirects and reactivation restores the QR
11. delete removes the public redirect

## Quality gates

```powershell
npm run quality
```

runs:

- TypeScript
- ESLint
- frontend unit tests
- Next.js production build

```powershell
npm run quality:full
```

adds backend .NET 10 tests through Docker.
