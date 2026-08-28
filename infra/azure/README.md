# Azure Container Apps profile

The root `scripts/azure-bootstrap.ps1` script is the source of truth for the initial portfolio deployment.

Cost-oriented defaults:

```text
Consumption
0.25 vCPU
0.5 GiB RAM
min replicas 0
max replicas 1
external ingress
HTTPS only
no persistent Log Analytics destination
```

Do not add a dedicated workload profile, Azure Container Registry, private endpoint, VNet, Dapr, or minimum replica unless the product requirements justify the cost.

The app consumes a public GHCR image and stores PostgreSQL/JWT values as Container Apps secrets.
