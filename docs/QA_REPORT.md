# QRFlow v2 QA report

This report records the checks completed before packaging the Clean + SOLID refactor.

## Automated checks completed in the artifact environment

| Check | Result |
|---|---|
| Frontend/domain unit tests | **22/22 passed** |
| TypeScript/TSX syntax parse | **31 files parsed, 0 syntax errors** |
| Clean Architecture dependency guards | **passed** |
| Auth-flow regression guards | **passed** |
| QRFlow branding regression guard | **passed** |
| `package.json` ↔ `package-lock.json` root dependency consistency | **passed** |
| Legacy `.js/.jsx` files inside `src/` | **none** |

## Business regressions covered

- separate `/login` and `/register` routes
- login and registration both redirect to `/dashboard`
- registration validates confirmation password
- stored sessions reject malformed/expired data
- QR payload generation for URL/text/Wi-Fi/email/WhatsApp
- Wi-Fi reserved-character escaping
- dynamic destinations accept HTTP/HTTPS URL QR codes only
- backend layer dependency direction (`Domain <- Application <- Infrastructure/API`)
- QRFlow branding guard

## Backend test suite prepared

The xUnit suite covers Domain/Application behavior including:

- QR creation/update invariants
- safe destination validation
- expiration validation on create **and update**
- slug normalization and uniqueness
- owner isolation
- authentication orchestration
- redirect scan tracking
- paused QR behavior
- analytics date filling and owner propagation

The test project explicitly imports xUnit through the project file so `[Fact]`, `[Theory]` and `Assert` resolve correctly.

## End-to-end local smoke scenario

`scripts/smoke-local.ps1` verifies 11 stages against the running local stack:

1. API health
2. frontend availability
3. registration + immediate JWT
4. login
5. dynamic QR creation
6. initial redirect destination
7. destination update
8. **same slug** redirects to new destination
9. owner-scoped analytics
10. pause/reactivation
11. deletion

## Checks to execute on the developer workstation

This artifact-generation runtime does not provide Docker/.NET or reliable npm registry access, so the final runtime/build gates must be executed locally:

```powershell
npm ci
npm run quality
npm run test:backend
docker compose up -d --build
npm run dev
npm run test:smoke
```

The repository's GitHub Actions repeat the frontend, backend and Docker build gates on every push/pull request.
