# Script de despliegue para WAIAS Dashboard (PowerShell)
# Uso: .\deploy.ps1 [-Environment production|development]

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("production", "development")]
    [string]$Environment = "development"
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Desplegando WAIAS Dashboard - Entorno: $Environment" -ForegroundColor Cyan

# Validar que existe el archivo .env
if (-not (Test-Path ".env")) {
    Write-Host "❌ Error: Archivo .env no encontrado" -ForegroundColor Red
    Write-Host "📝 Copia .env.example a .env y configura las variables" -ForegroundColor Yellow
    exit 1
}

# Detener servicios existentes
Write-Host "🛑 Deteniendo servicios existentes..." -ForegroundColor Yellow
docker-compose down

# Limpiar imágenes antiguas (opcional)
$cleanup = Read-Host "¿Limpiar imágenes antiguas? (y/N)"
if ($cleanup -eq "y" -or $cleanup -eq "Y") {
    Write-Host "🧹 Limpiando imágenes antiguas..." -ForegroundColor Yellow
    docker image prune -f
}

# Construir imágenes
Write-Host "🔨 Construyendo imágenes Docker..." -ForegroundColor Yellow
docker-compose build --no-cache

# Iniciar servicios
Write-Host "▶️  Iniciando servicios..." -ForegroundColor Green
docker-compose up -d

# Esperar a que los servicios estén listos
Write-Host "⏳ Esperando a que los servicios inicien..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Verificar estado de los servicios
Write-Host "🔍 Verificando estado de los servicios..." -ForegroundColor Cyan
docker-compose ps

# Verificar logs del backend
Write-Host "`n📋 Últimos logs del backend:" -ForegroundColor Cyan
docker-compose logs --tail=20 backend

# Verificar logs del frontend
Write-Host "`n📋 Últimos logs del frontend:" -ForegroundColor Cyan
docker-compose logs --tail=20 frontend

# Verificar conectividad
Write-Host "`n🔗 Verificando conectividad..." -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "http://localhost/health" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Nginx respondiendo correctamente" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Nginx no está respondiendo en http://localhost/health" -ForegroundColor Yellow
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/health" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Backend respondiendo correctamente" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend no está respondiendo en http://localhost:3000/health" -ForegroundColor Yellow
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Frontend respondiendo correctamente" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Frontend no está respondiendo en http://localhost:3001" -ForegroundColor Yellow
}

Write-Host "`n🎉 Despliegue completado!" -ForegroundColor Green
Write-Host "`n📍 URLs de acceso:" -ForegroundColor Cyan
Write-Host "   - Frontend (Nginx): http://localhost" -ForegroundColor White
Write-Host "   - Frontend (directo): http://localhost:3001" -ForegroundColor White
Write-Host "   - Backend API: http://localhost:3000" -ForegroundColor White
Write-Host "   - Base de datos: localhost:5432" -ForegroundColor White
Write-Host "`n📝 Comandos útiles:" -ForegroundColor Cyan
Write-Host "   - Ver logs: docker-compose logs -f [servicio]" -ForegroundColor White
Write-Host "   - Detener: docker-compose down" -ForegroundColor White
Write-Host "   - Reiniciar: docker-compose restart [servicio]" -ForegroundColor White
Write-Host "   - Acceder al contenedor: docker exec -it waias-[servicio] sh" -ForegroundColor White
