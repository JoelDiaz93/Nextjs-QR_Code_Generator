FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY QRFlow.slnx ./
COPY src/QRFlow.Domain/QRFlow.Domain.csproj src/QRFlow.Domain/
COPY src/QRFlow.Application/QRFlow.Application.csproj src/QRFlow.Application/
COPY src/QRFlow.Infrastructure/QRFlow.Infrastructure.csproj src/QRFlow.Infrastructure/
COPY src/QRFlow.Api/QRFlow.Api.csproj src/QRFlow.Api/
RUN dotnet restore src/QRFlow.Api/QRFlow.Api.csproj

COPY src/ ./src/
RUN dotnet publish src/QRFlow.Api/QRFlow.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080 \
    DOTNET_EnableDiagnostics=0
EXPOSE 8080
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "QRFlow.Api.dll"]
