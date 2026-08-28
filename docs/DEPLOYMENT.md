# QRFlow — zero/near-zero-cost deployment guide

_Last reviewed: 2026-08-28._

This deployment profile is intentionally optimized for a **personal, non-commercial portfolio MVP**. It prioritizes a $0 target at light traffic, reproducibility, and a clean upgrade path over always-on latency.

## Target topology

```text
GitHub
  |-- CI: frontend + backend
  |-- GHCR: public immutable API images
  |
  +--> Vercel Hobby ----------------------+
       Next.js 16 / React 19              |
                                           | HTTPS + JWT
                                           v
                              Azure Container Apps Consumption
                              ASP.NET Core / .NET 10
                              0.25 vCPU / 0.5 GiB
                              min replicas 0 / max replicas 1
                                           |
                                           | TLS PostgreSQL
                                           v
                                      Neon Free
                                      PostgreSQL
```

## Cost guardrails

- **Vercel Hobby**: use only while QRFlow remains a personal/non-commercial portfolio project.
- **Azure Container Apps Consumption**: `0.25 vCPU`, `0.5Gi`, `min-replicas=0`, `max-replicas=1`.
- **Azure logs**: the bootstrap script creates the Container Apps environment with `--logs-destination none` to avoid persistent Log Analytics ingestion costs.
- **No Azure VNet, dedicated workload profile, Dapr, ACR, private endpoints, or always-on replica** for the MVP.
- **GHCR**: publish the API image as a public package so Azure can pull it without a paid registry.
- **Neon**: use a Free project with scale-to-zero and the pooled connection string.
- Azure free grants are subscription-wide. If you deploy other Container Apps in the same subscription, they share the allowance.

This is a cost-minimizing configuration, not a contractual guarantee of a $0 bill. Configure Azure cost alerts and review provider pricing before deployment.

## Deployment prerequisites

Install locally:

- Git
- Docker Desktop
- Node.js 22
- Azure CLI
- an Azure subscription
- GitHub repository for QRFlow
- Neon account
- Vercel account

The local .NET 10 SDK is optional because migration/test scripts use the official .NET 10 SDK Docker image.

---

## Gate 0 — clean repository

Do not commit:

```text
.env
.env.local
backend/.env
*.zip
*.tsbuildinfo
backend/**/bin
backend/**/obj
```

Before deploying:

```powershell
npm audit
npm run quality
npm run test:backend
npm run test:smoke

git status
```

Expected: no vulnerabilities, all quality gates green, smoke 11/11 green.

---

## Gate 1 — create the EF Core migration

Production no longer uses `EnsureCreated`. Development still does for disposable local databases.

Generate the initial migration once:

```powershell
./scripts/create-initial-migration.ps1
```

The command should create:

```text
backend/src/QRFlow.Infrastructure/Data/Migrations/
  <timestamp>_InitialCreate.cs
  <timestamp>_InitialCreate.Designer.cs
  QrFlowDbContextModelSnapshot.cs
```

Then run:

```powershell
npm run test:backend
git add backend/src/QRFlow.Infrastructure/Data/Migrations backend/src/QRFlow.Infrastructure/QRFlow.Infrastructure.csproj
git commit -m "feat: add initial EF Core migration"
git push
```

For later model changes:

```powershell
./scripts/create-migration.ps1 -Name AddCampaigns
```

Azure uses `Database__Initialization=Migrate`. With a single maximum replica this is acceptable for this MVP. A higher-scale commercial version should run migrations as an explicit deployment job rather than during API startup.

---

## Gate 2 — publish API image to GHCR

The repository includes `.github/workflows/container-publish.yml`.

A push to `main` that changes `backend/**` publishes:

```text
ghcr.io/<github-owner>/qrflow-api:<full-commit-sha>
ghcr.io/<github-owner>/qrflow-api:main
```

The deployment workflow uses the immutable commit SHA tag.

### One-time GHCR setting

After the first successful publish:

1. Open GitHub → your profile → **Packages** → `qrflow-api`.
2. Open package settings.
3. Confirm the package is linked to the QRFlow repository.
4. Set package visibility to **Public**.

Public GHCR avoids paying for a separate Azure Container Registry for this portfolio deployment.

---

## Gate 3 — create Neon PostgreSQL

Create a Neon Free project named `qrflow` (or similar).

Use the **pooled** connection endpoint for the API. Convert the value to Npgsql key/value form if Neon presents a PostgreSQL URL.

Example shape:

```text
Host=<pooled-host>;
Port=5432;
Database=<database>;
Username=<user>;
Password=<password>;
SSL Mode=Require
```

Keep the real connection string outside Git.

In the current PowerShell session:

```powershell
$env:QRFLOW_POSTGRES_CONNECTION='Host=...;Port=5432;Database=...;Username=...;Password=...;SSL Mode=Require'
```

Do not put this value in `.env.example`, GitHub source files, or any `NEXT_PUBLIC_*` variable.

---

## Gate 4 — deploy ASP.NET Core to Azure Container Apps

Log in:

```powershell
az login
az account show
```

Use the immutable GHCR image created from the commit containing the migration:

```powershell
$IMAGE='ghcr.io/<github-owner-lowercase>/qrflow-api:<full-commit-sha>'
```

Optionally set a stable JWT secret yourself:

```powershell
$env:QRFLOW_JWT_SECRET='<64+ character random secret>'
```

If omitted, `azure-bootstrap.ps1` generates a random 64-byte value for the current shell. Save it if you want existing JWTs to remain valid across infrastructure re-creation.

Deploy:

```powershell
./scripts/azure-bootstrap.ps1 -Image $IMAGE
```

Defaults:

```text
resource group: rg-qrflow
environment:    cae-qrflow
container app:  qrflow-api
location:       eastus2
CPU:            0.25
memory:         0.5Gi
min replicas:   0
max replicas:   1
ingress:        external HTTPS only
logs:           no persistent Log Analytics destination
```

The script prints:

```text
https://<azure-fqdn>
https://<azure-fqdn>/health
```

Verify:

```powershell
Invoke-WebRequest https://<azure-fqdn>/health -UseBasicParsing
```

The first request after inactivity can be noticeably slower because both Azure Container Apps and Neon can scale to zero.

---

## Gate 5 — deploy Next.js to Vercel Hobby

Import the GitHub repository in Vercel as a **personal Hobby project**.

Framework: Next.js. Root directory: repository root.

Set production variables:

```text
NEXT_PUBLIC_API_URL=https://<azure-fqdn>
```

No backend secret belongs in Vercel's `NEXT_PUBLIC_*` variables.

The frontend now fails a production build if either public variable is missing, preventing a deployment that silently points browsers to localhost.

After Vercel provides the final production URL, configure API CORS:

```powershell
./scripts/azure-set-origin.ps1 -Origin https://<actual-vercel-domain>
```

If you later add a custom domain, update `AllowedOrigins__0` to the canonical frontend origin.

---

## Gate 6 — production smoke test

Run once after CORS is configured:

```powershell
./scripts/smoke-cloud.ps1 `
  -ApiUrl https://<azure-fqdn> `
  -WebUrl https://<actual-vercel-domain>
```

The smoke test validates:

1. API health
2. frontend availability
3. registration + immediate JWT
4. login
5. dynamic QR creation
6. first redirect
7. destination update
8. same slug redirects to the new URL
9. owner-scoped analytics
10. pause/reactivate behavior
11. delete behavior

It creates a test Identity account and does not delete the user because the product intentionally has no administrative user-deletion endpoint. Do not schedule this smoke test frequently on the Free database.

Then scan one dynamic QR from a physical phone over mobile data.

---

## Optional — GitHub-to-Azure deployment

After the first manual Azure deployment is stable, `.github/workflows/azure-deploy.yml` can update the Container App to the immutable API image for the selected Git commit.

Configure GitHub **repository/environment variables**:

```text
AZURE_CLIENT_ID
AZURE_TENANT_ID
AZURE_SUBSCRIPTION_ID
AZURE_RESOURCE_GROUP=rg-qrflow
AZURE_CONTAINER_APP_NAME=qrflow-api
```

Use Azure federated credentials/OIDC rather than storing a client secret in GitHub.

The workflow is manual (`workflow_dispatch`) by design so an incomplete cloud setup does not make every push fail. Once the deployment is mature, it can be chained to successful CI/container publication.

---

## Production configuration map

### Azure secrets

```text
ConnectionStrings__Postgres -> secretref:postgres-connection
Jwt__Secret                  -> secretref:jwt-secret
```

### Azure non-secret environment variables

```text
ASPNETCORE_ENVIRONMENT=Production
Jwt__Issuer=QRFlow.Api
Jwt__Audience=QRFlow.Web
Jwt__LifetimeMinutes=120
Database__Initialization=Migrate
AllowedOrigins__0=https://<vercel-domain>
PublicApiBaseUrl=https://<azure-fqdn>
```

### Vercel public variables

```text
NEXT_PUBLIC_API_URL=https://<azure-fqdn>
NEXT_PUBLIC_APP_URL=https://<vercel-domain>
```

---

## Known MVP trade-offs

### 1. Cold starts

`min-replicas=0` is deliberate for cost control. The first QR scan after inactivity can be slower. If QRFlow becomes a live product, increase `min-replicas` or move the redirect path to an always-fast/edge data plane.

### 2. JWT in localStorage

The current browser session is stored in localStorage. This is acceptable for the portfolio MVP, but a commercial product should move authentication to secure HttpOnly cookies/BFF and add refresh-token/session revocation strategy.

### 3. Startup migrations

For this single-replica MVP, startup migration is a pragmatic compromise. Multi-replica production should use a dedicated migration job before application rollout.

### 4. Scan-event growth

`scan_events` is expected to become the largest table. On a small free database, add retention/aggregation before significant public traffic.

### 5. Vercel Hobby use

Hobby is for personal/non-commercial use. If QRFlow is monetized, sold, used for client work, or becomes a real SaaS, move the frontend to a plan/provider that permits that workload.
