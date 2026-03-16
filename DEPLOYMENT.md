# 🚀 Guía de Despliegue - WAIAS Dashboard

## Requisitos Previos

- Docker 20.10+ y Docker Compose 2.0+
- VPS con Ubuntu 20.04+ o similar (mínimo 2GB RAM, 2 CPU)
- Dominio configurado apuntando al VPS
- Certificado SSL (Let's Encrypt recomendado)

## Instalación en VPS de Hostinger

### 1. Preparar el VPS

```bash
# Actualizar el sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verificar instalación
docker --version
docker-compose --version

# Agregar usuario actual al grupo docker (opcional)
sudo usermod -aG docker $USER
newgrp docker
```

### 2. Clonar el Repositorio

```bash
# Crear directorio para la aplicación
sudo mkdir -p /opt/waias
cd /opt/waias

# Clonar repositorio (ajusta la URL según tu repo)
git clone <tu-repositorio-url> .
```

### 3. Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar variables de entorno
nano .env
```

**Configuración mínima requerida:**

```env
# Database
POSTGRES_DB=waias_db
POSTGRES_USER=waias_user
POSTGRES_PASSWORD=CAMBIAR_PASSWORD_SEGURO_AQUI

# Backend
NODE_ENV=production
JWT_SECRET=CAMBIAR_JWT_SECRET_MINIMO_32_CARACTERES_AQUI
JWT_EXPIRATION=7d

# AWS S3 (configurar con tus credenciales)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
S3_BUCKET_NAME=tu_bucket

# URLs (ajustar según tu dominio)
CORS_ORIGIN=https://tudominio.com
NEXT_PUBLIC_API_URL=https://api.tudominio.com

# Domain
DOMAIN=tudominio.com
```

### 4. Configurar SSL (Opcional pero Recomendado)

#### Opción A: Let's Encrypt con Certbot

```bash
# Instalar Certbot
sudo apt install certbot -y

# Obtener certificados
sudo certbot certonly --standalone -d tudominio.com -d api.tudominio.com

# Los certificados estarán en:
# /etc/letsencrypt/live/tudominio.com/fullchain.pem
# /etc/letsencrypt/live/tudominio.com/privkey.pem

# Copiar certificados al proyecto
sudo mkdir -p nginx/ssl
sudo cp /etc/letsencrypt/live/tudominio.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/tudominio.com/privkey.pem nginx/ssl/
sudo chmod 644 nginx/ssl/*.pem
```

#### Opción B: Certificados de Hostinger

Si usas certificados SSL de Hostinger, cópialos al directorio `nginx/ssl/`:

```bash
mkdir -p nginx/ssl
# Copiar fullchain.pem y privkey.pem a nginx/ssl/
```

#### Configurar Nginx para SSL

Edita `nginx/nginx.conf` y descomenta las líneas de SSL:

```nginx
# Descomentar estas líneas:
listen 443 ssl http2;
ssl_certificate /etc/nginx/ssl/fullchain.pem;
ssl_certificate_key /etc/nginx/ssl/privkey.pem;
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers HIGH:!aNULL:!MD5;
ssl_prefer_server_ciphers on;

# Y también la redirección HTTP a HTTPS
```

### 5. Desplegar la Aplicación

#### En Linux:

```bash
# Dar permisos de ejecución
chmod +x deploy.sh

# Ejecutar despliegue
./deploy.sh production
```

#### En Windows (desarrollo local):

```powershell
# Ejecutar despliegue
.\deploy.ps1 -Environment production
```

#### Manualmente:

```bash
# Construir y levantar servicios
docker-compose build --no-cache
docker-compose up -d

# Verificar estado
docker-compose ps
docker-compose logs -f
```

### 6. Configurar Firewall

```bash
# Permitir puertos necesarios
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw enable
```

### 7. Verificar Despliegue

```bash
# Verificar servicios corriendo
docker-compose ps

# Ver logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx

# Probar endpoints
curl http://localhost/health
curl http://localhost:3000/health
```

## Gestión Post-Despliegue

### Ver Logs

```bash
# Todos los servicios
docker-compose logs -f

# Un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
docker-compose logs -f nginx
```

### Reiniciar Servicios

```bash
# Reiniciar todos
docker-compose restart

# Reiniciar uno específico
docker-compose restart backend
```

### Detener Servicios

```bash
docker-compose down
```

### Actualizar la Aplicación

```bash
# Actualizar código
git pull

# Reconstruir y reiniciar
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Backup de Base de Datos

```bash
# Crear backup
docker exec waias-postgres pg_dump -U waias_user waias_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Restaurar backup
docker exec -i waias-postgres psql -U waias_user waias_db < backup_file.sql
```

### Acceder a Contenedores

```bash
# Backend
docker exec -it waias-backend sh

# Frontend
docker exec -it waias-frontend sh

# Base de datos
docker exec -it waias-postgres psql -U waias_user -d waias_db

# Nginx
docker exec -it waias-nginx sh
```

## Monitoreo

### Uso de Recursos

```bash
# Ver recursos usados
docker stats

# Espacio en disco
docker system df
```

### Health Checks

Los servicios tienen health checks configurados. Verifica su estado:

```bash
docker-compose ps
```

## Troubleshooting

### Backend no inicia

```bash
# Ver logs detallados
docker-compose logs backend

# Verificar variables de entorno
docker exec waias-backend env

# Verificar conexión a BD
docker exec waias-backend npx prisma migrate status
```

### Frontend no carga

```bash
# Ver logs
docker-compose logs frontend

# Verificar configuración
docker exec waias-frontend cat .env
```

### Base de datos no conecta

```bash
# Ver logs de postgres
docker-compose logs postgres

# Verificar que esté corriendo
docker exec waias-postgres pg_isready -U waias_user
```

### Nginx no funciona

```bash
# Probar configuración
docker exec waias-nginx nginx -t

# Ver logs de errores
docker-compose logs nginx
tail -f nginx/logs/error.log
```

### Limpiar todo y empezar de cero

```bash
# CUIDADO: Esto borra TODO incluyendo la base de datos
docker-compose down -v
docker system prune -a
docker-compose up -d
```

## Renovación de Certificados SSL

```bash
# Renovar certificados Let's Encrypt
sudo certbot renew

# Copiar nuevos certificados
sudo cp /etc/letsencrypt/live/tudominio.com/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/tudominio.com/privkey.pem nginx/ssl/

# Recargar nginx
docker-compose restart nginx
```

## Configurar Auto-renovación de SSL

```bash
# Crear script de renovación
sudo nano /opt/waias/renew-ssl.sh
```

Contenido del script:

```bash
#!/bin/bash
certbot renew --quiet
cp /etc/letsencrypt/live/tudominio.com/fullchain.pem /opt/waias/nginx/ssl/
cp /etc/letsencrypt/live/tudominio.com/privkey.pem /opt/waias/nginx/ssl/
cd /opt/waias && docker-compose restart nginx
```

```bash
# Dar permisos
sudo chmod +x /opt/waias/renew-ssl.sh

# Configurar cron para renovación automática
sudo crontab -e

# Agregar esta línea (ejecuta diariamente a las 3 AM)
0 3 * * * /opt/waias/renew-ssl.sh
```

## Seguridad

1. **Cambiar contraseñas por defecto** en `.env`
2. **Configurar firewall** con UFW
3. **Usar SSL/TLS** en producción
4. **Mantener Docker actualizado**: `sudo apt update && sudo apt upgrade docker-ce docker-ce-cli containerd.io`
5. **Limitar acceso SSH** solo a IPs conocidas
6. **Configurar backups automáticos** de la base de datos

## Recursos Adicionales

- [Documentación Docker](https://docs.docker.com/)
- [Documentación Docker Compose](https://docs.docker.com/compose/)
- [Documentación NestJS](https://docs.nestjs.com/)
- [Documentación Next.js](https://nextjs.org/docs)
- [Let's Encrypt](https://letsencrypt.org/)
