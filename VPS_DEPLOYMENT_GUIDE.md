# Guía de Despliegue en VPS - WAIAS Dashboard

Esta guía te ayudará a desplegar toda la aplicación WAIAS Dashboard en tu VPS con Docker.

## 📋 Requisitos Previos

- VPS con Ubuntu 20.04+ o Debian 11+
- Acceso root al servidor
- IP del VPS: **72.62.162.251**
- Al menos 4GB de RAM
- Al menos 20GB de espacio en disco

## 🎯 Servicios que se Desplegarán

1. **PostgreSQL** - Base de datos (puerto 5432)
2. **pgAdmin** - Interfaz de gestión de base de datos (acceso vía /pgadmin/)
3. **n8n** - Automatización de workflows (acceso vía /n8n/)
4. **Backend NestJS** - API REST (acceso vía /api)
5. **Frontend NextJS** - Aplicación web (acceso vía /)
6. **Nginx** - Reverse proxy (puerto 80)

## 🚀 Pasos de Instalación

### 1. Conectarse al VPS

```bash
ssh root@72.62.162.251
```

Contraseña: `SolanoMedina2@`

### 2. Actualizar el Sistema

```bash
apt-get update && apt-get upgrade -y
```

### 3. Descargar el Script de Despliegue

```bash
# Crear directorio de trabajo
mkdir -p /opt/waias-dashboard
cd /opt/waias-dashboard

# Descargar el script
curl -O https://raw.githubusercontent.com/waias-code/dashboard-lawyer/main/deploy-vps.sh

# O si prefieres clonar todo el repositorio:
git clone https://github.com/waias-code/dashboard-lawyer.git /opt/waias-dashboard
cd /opt/waias-dashboard
```

### 4. Configurar Variables de Entorno

```bash
# Copiar el archivo de ejemplo
cp .env.vps .env

# Editar el archivo con tus credenciales
nano .env
```

**IMPORTANTE:** Cambia los siguientes valores en el archivo `.env`:

```bash
# Genera una contraseña fuerte para PostgreSQL
POSTGRES_PASSWORD=TU_CONTRASENA_SEGURA_AQUI

# Genera un JWT Secret de 32+ caracteres
# Puedes generar uno con: openssl rand -base64 32
JWT_SECRET=TU_JWT_SECRET_AQUI

# Configura tus credenciales de AWS S3
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
S3_BUCKET_NAME=tu_bucket

# Configura pgAdmin
PGADMIN_EMAIL=tu_email@ejemplo.com
PGADMIN_PASSWORD=tu_contrasena_pgadmin

# Configura n8n
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=tu_contrasena_n8n
```

Guarda los cambios: `Ctrl + X`, luego `Y`, luego `Enter`

### 5. Ejecutar el Script de Despliegue

```bash
# Dar permisos de ejecución
chmod +x deploy-vps.sh

# Ejecutar el script
./deploy-vps.sh
```

El script automáticamente:
- ✅ Instalará Docker y Docker Compose
- ✅ Clonará el repositorio
- ✅ Construirá las imágenes Docker
- ✅ Iniciará todos los servicios
- ✅ Ejecutará las migraciones de base de datos

### 6. Verificar el Despliegue

Después de 2-3 minutos, verifica que todos los servicios estén corriendo:

```bash
docker-compose ps
```

Deberías ver todos los servicios con estado "Up":
- waias-postgres
- waias-backend
- waias-frontend
- waias-pgadmin
- waias-n8n
- waias-nginx

## 🌐 Acceder a los Servicios

Una vez desplegado, puedes acceder a:

| Servicio | URL | Credenciales |
|----------|-----|--------------|
| **Frontend** | http://72.62.162.251/ | Usuario de la app |
| **Backend API** | http://72.62.162.251/api | N/A (endpoints públicos) |
| **pgAdmin** | http://72.62.162.251/pgadmin/ | Email y password del .env |
| **n8n** | http://72.62.162.251/n8n/ | Usuario y password del .env |

### Configurar pgAdmin

1. Abre http://72.62.162.251/pgadmin/
2. Inicia sesión con el email y password configurados en `.env`
3. Agregar servidor PostgreSQL:
   - Click derecho en "Servers" → "Register" → "Server"
   - **General Tab:**
     - Name: `WAIAS Production`
   - **Connection Tab:**
     - Host: `postgres` (nombre del contenedor Docker)
     - Port: `5432`
     - Database: `waias_production_db` (o el nombre que configuraste)
     - Username: `waias_admin` (o el usuario que configuraste)
     - Password: Tu contraseña de PostgreSQL del .env

## 🔧 Comandos Útiles

### Ver logs de todos los servicios
```bash
docker-compose logs -f
```

### Ver logs de un servicio específico
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Reiniciar un servicio
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Reiniciar todos los servicios
```bash
docker-compose restart
```

### Detener todos los servicios
```bash
docker-compose down
```

### Iniciar todos los servicios
```bash
docker-compose up -d
```

### Ver estado de los contenedores
```bash
docker-compose ps
```

### Reconstruir las imágenes
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Actualizar la aplicación con nuevos cambios
```bash
cd /opt/waias-dashboard
git pull origin main
docker-compose build
docker-compose up -d
```

### Ejecutar migraciones de base de datos manualmente
```bash
docker-compose exec backend npx prisma migrate deploy
```

### Acceder a la consola de PostgreSQL
```bash
docker-compose exec postgres psql -U waias_admin -d waias_production_db
```

## 🔒 Seguridad y Producción

### 1. Configurar Firewall

```bash
# Instalar UFW si no está instalado
apt-get install -y ufw

# Permitir SSH
ufw allow 22/tcp

# Permitir HTTP y HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Habilitar firewall
ufw enable
```

### 2. Configurar SSL/HTTPS (Recomendado para producción)

```bash
# Instalar Certbot
apt-get install -y certbot python3-certbot-nginx

# Obtener certificado SSL (reemplaza yourdomain.com)
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# El certificado se renovará automáticamente
```

Luego actualiza el archivo `.env`:
```bash
DOMAIN=yourdomain.com
CORS_ORIGIN=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
N8N_PROTOCOL=https
WEBHOOK_URL=https://yourdomain.com/n8n/
```

Y descomenta las líneas de SSL en `nginx/nginx.conf`.

### 3. Configurar Backups Automáticos

```bash
# Crear script de backup
cat > /opt/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups"
mkdir -p $BACKUP_DIR
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U waias_admin waias_production_db > $BACKUP_DIR/backup_$DATE.sql
# Mantener solo los últimos 7 backups
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF

chmod +x /opt/backup-db.sh

# Agregar a crontab (backup diario a las 2 AM)
echo "0 2 * * * /opt/backup-db.sh" | crontab -
```

### 4. Monitoreo

```bash
# Ver uso de recursos
docker stats

# Ver espacio en disco
df -h
```

## 🐛 Solución de Problemas

### El backend no inicia
```bash
# Ver logs del backend
docker-compose logs backend

# Verificar conexión a la base de datos
docker-compose exec backend npx prisma db push
```

### El frontend no carga
```bash
# Ver logs del frontend
docker-compose logs frontend

# Verificar que la variable NEXT_PUBLIC_API_URL esté correcta
docker-compose exec frontend env | grep NEXT_PUBLIC
```

### n8n no es accesible
```bash
# Verificar que el contenedor esté corriendo
docker-compose ps n8n

# Ver logs
docker-compose logs n8n

# Reiniciar n8n
docker-compose restart n8n
```

### Base de datos no conecta
```bash
# Verificar que PostgreSQL esté corriendo
docker-compose ps postgres

# Ver logs de PostgreSQL
docker-compose logs postgres

# Conectar manualmente
docker-compose exec postgres psql -U waias_admin -d waias_production_db
```

### Puertos en uso
```bash
# Ver qué está usando un puerto
netstat -tulpn | grep :80
netstat -tulpn | grep :5432

# Matar proceso en un puerto (si es necesario)
kill -9 $(lsof -t -i:80)
```

## 📊 Estructura de Archivos en VPS

```
/opt/waias-dashboard/
├── backend/
│   ├── Dockerfile
│   ├── src/
│   └── prisma/
├── frontend/
│   ├── Dockerfile
│   └── app/
├── nginx/
│   ├── nginx.conf
│   ├── logs/
│   └── ssl/
├── docker-compose.yml
├── .env (tu configuración)
├── deploy-vps.sh
└── VPS_DEPLOYMENT_GUIDE.md (este archivo)
```

## 📞 Soporte

Si encuentras problemas durante el despliegue:

1. Revisa los logs: `docker-compose logs`
2. Verifica el archivo `.env`
3. Verifica que todos los puertos estén disponibles
4. Reinicia los servicios: `docker-compose restart`

## 🎉 ¡Listo!

Tu aplicación WAIAS Dashboard ahora está desplegada y funcionando en tu VPS.

**URLs de acceso:**
- **Aplicación:** http://72.62.162.251/
- **API:** http://72.62.162.251/api
- **pgAdmin:** http://72.62.162.251/pgadmin/
- **n8n:** http://72.62.162.251/n8n/

¡No olvides configurar SSL y cambiar todas las contraseñas para producción! 🔒
