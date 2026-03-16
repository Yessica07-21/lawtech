# 🚀 Quick Start - Despliegue Docker

## Configuración Rápida

### 1. Configurar Variables de Entorno

```bash
cp .env.example .env
# Edita .env con tus valores reales
```

### 2. Desplegar

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh production
```

**Windows:**
```powershell
.\deploy.ps1 -Environment production
```

**Manual:**
```bash
docker-compose up -d
```

## URLs de Acceso

- **Frontend**: http://localhost (vía Nginx) o http://localhost:3001 (directo)
- **Backend API**: http://localhost:3000
- **Base de Datos**: localhost:5432

## Comandos Útiles

```bash
# Ver logs
docker-compose logs -f [backend|frontend|postgres|nginx]

# Reiniciar servicios
docker-compose restart [servicio]

# Detener todo
docker-compose down

# Ver estado
docker-compose ps

# Backup de BD
docker exec waias-postgres pg_dump -U waias_user waias_db > backup.sql
```

## Estructura del Proyecto

```
.
├── backend/              # API NestJS
│   ├── Dockerfile       # Build del backend
│   └── .dockerignore
├── frontend/            # App Next.js
│   ├── Dockerfile       # Build del frontend
│   └── .dockerignore
├── nginx/               # Reverse proxy
│   ├── nginx.conf      # Configuración
│   └── ssl/            # Certificados SSL
├── docker-compose.yml   # Orquestación de servicios
├── .env.example        # Variables de entorno de ejemplo
├── deploy.sh           # Script de deploy (Linux/Mac)
├── deploy.ps1          # Script de deploy (Windows)
└── DEPLOYMENT.md       # Guía completa de despliegue
```

## Servicios Docker

1. **postgres**: Base de datos PostgreSQL 16
2. **backend**: API NestJS en Node 20
3. **frontend**: App Next.js en Node 20
4. **nginx**: Reverse proxy y balanceador

## Para más información

Ver [DEPLOYMENT.md](DEPLOYMENT.md) para la guía completa de despliegue en VPS.
