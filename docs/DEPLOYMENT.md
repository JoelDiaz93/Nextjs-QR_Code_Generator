# Free-tier deployment

QRFlow's deployment target keeps the MVP close to $0/month at portfolio traffic while preserving a clean path to paid capacity later.

## Target topology

```text
Vercel Hobby
Next.js 16
     |
     | HTTPS
     v
Azure Container Apps Consumption
ASP.NET Core .NET 10
     |
     v
Neon Free
PostgreSQL
```

## 1. Neon PostgreSQL

Create a free PostgreSQL project and copy its pooled connection string. In Azure configure it as the secret/environment variable:

`ConnectionStrings__Postgres`

Do not commit credentials.

## 2. Azure Container Apps

Build `backend/src/QRFlow.Api/Dockerfile` and deploy the image.

Recommended MVP settings:

- Consumption workload profile
- external ingress
- target port `8080`
- minimum replicas `0`
- maximum replicas `1`
- smallest practical CPU/memory allocation
- HTTPS only

Required settings:

- `ConnectionStrings__Postgres`
- `Jwt__Secret` (random 64+ chars)
- `Jwt__Issuer=QRFlow.Api`
- `Jwt__Audience=QRFlow.Web`
- `Jwt__LifetimeMinutes=120`
- `PublicApiBaseUrl=https://<api-host>`
- `AllowedOrigins__0=https://<vercel-host>`

## 3. Vercel

Import the repository as a Next.js project and configure:

- `NEXT_PUBLIC_API_URL=https://<api-host>`
- `NEXT_PUBLIC_APP_URL=https://<vercel-host>`

## 4. Validation before deployment

Local quality gate:

```powershell
npm run quality
cd backend
dotnet restore
dotnet build
dotnet test
```

Then run the local stack and smoke test:

```powershell
docker compose up -d --build
npm run dev
# second terminal
npm run test:smoke
```

## 5. Production hardening

The MVP still uses `Database.EnsureCreatedAsync()` to bootstrap an empty database. Before production schema evolution:

1. add EF Core migrations,
2. apply migrations during deployment,
3. remove the `EnsureCreatedAsync()` bootstrap,
4. move browser auth from localStorage to HttpOnly cookies/BFF,
5. add auth throttling/lockout and audit events.
