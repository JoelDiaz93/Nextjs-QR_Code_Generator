# QRFlow refactor notes

## Main UX changes

- `/login` and `/register` are now separate routes with visually distinct messaging.
- Registration returns a session immediately; no second login step is required.
- Successful login/registration uses `router.replace('/dashboard')`.
- Authenticated navigation shows the user and a sign-out action instead of the generic login CTA.
- Default theme is light; dark mode is opt-in and uses a softer navy palette.
- New palette: violet `#6558FF`, mint `#22C7B8`, coral `#FF7892`, warm yellow `#FFCC66`.

## Backend refactor

Old service implementations that directly coupled use cases to EF Core/Identity were replaced with:

```text
Domain
  QrCode / ScanEvent / QrSlug / WebDestination

Application
  AuthService / QrCodeService / RedirectService / AnalyticsService
  + ports/interfaces

Infrastructure
  EF repositories / Identity adapter / JWT adapter / clock / slug generator

API
  thin controllers / auth middleware / rate limiting / ProblemDetails
```

## Behavior changes

- analytics now require JWT and are owner-scoped
- registration returns `accessToken`, `email` and `expiresAt`
- redirect policy naming is consistent (`redirects`)
- Compose project name is `qrflow`
- local API is `8081`; local PostgreSQL is `5433`
- `PublicApiBaseUrl` now matches `http://localhost:8081`

## Local upgrade

After replacing the source files:

```powershell
docker compose down
docker compose build --no-cache api
docker compose up -d
npm install
npm run quality
```

Then run:

```powershell
npm run test:backend
npm run dev
```

In a second terminal:

```powershell
npm run test:smoke
```
