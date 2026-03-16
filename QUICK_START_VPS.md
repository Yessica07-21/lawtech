# 🚀 Inicio Rápido - Despliegue en VPS

## Paso 1: Conectarse al VPS

```bash
ssh root@72.62.162.251
```
Contraseña: `SolanoMedina2@`

## Paso 2: Ejecutar este comando completo

Copia y pega todo este bloque en tu terminal SSH:

```bash
# Instalación y despliegue automático
cd /root && \
curl -fsSL https://get.docker.com -o get-docker.sh && \
sh get-docker.sh && \
rm get-docker.sh && \
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose && \
chmod +x /usr/local/bin/docker-compose && \
apt-get update && apt-get install -y git && \
mkdir -p /opt/waias-dashboard && \
cd /opt/waias-dashboard && \
git clone https://github.com/waias-code/dashboard-lawyer.git . && \
git checkout feature/notification-system-and-deployment && \
cp .env.vps .env && \
echo "" && \
echo "========================================" && \
echo "IMPORTANTE: Configura el archivo .env" && \
echo "========================================" && \
echo "Ejecuta: nano /opt/waias-dashboard/.env" && \
echo "Cambia las siguientes variables:" && \
echo "  - POSTGRES_PASSWORD" && \
echo "  - JWT_SECRET (genera uno con: openssl rand -base64 32)" && \
echo "  - PGADMIN_PASSWORD" && \
echo "  - N8N_BASIC_AUTH_PASSWORD" && \
echo "  - AWS credentials (si usas S3)" && \
echo "" && \
echo "Después ejecuta:" && \
echo "  cd /opt/waias-dashboard" && \
echo "  chmod +x deploy-vps.sh" && \
echo "  ./deploy-vps.sh" && \
echo ""
```

## Paso 3: Configurar Variables de Entorno

```bash
nano /opt/waias-dashboard/.env
```

**Cambia OBLIGATORIAMENTE estos valores:**

```bash
# Genera una contraseña fuerte
POSTGRES_PASSWORD=TU_CONTRASEÑA_AQUI

# Genera un JWT secret (usa este comando: openssl rand -base64 32)
JWT_SECRET=PEGA_AQUI_LA_SALIDA_DEL_COMANDO

# Configura pgAdmin
PGADMIN_PASSWORD=tu_contrasena_pgadmin

# Configura n8n
N8N_BASIC_AUTH_PASSWORD=tu_contrasena_n8n

# Si usas AWS S3 (opcional, puedes dejarlo para después)
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
S3_BUCKET_NAME=tu_bucket
```

Guarda: `Ctrl + X`, luego `Y`, luego `Enter`

## Paso 4: Desplegar

```bash
cd /opt/waias-dashboard
chmod +x deploy-vps.sh
./deploy-vps.sh
```

Espera 3-5 minutos mientras se instala todo.

## Paso 5: Verificar

```bash
docker-compose ps
```

Deberías ver todos los servicios con estado "Up".

## 🎉 ¡Listo! Accede a tu aplicación

- **Aplicación Web:** http://72.62.162.251/
- **API Backend:** http://72.62.162.251/api
- **pgAdmin:** http://72.62.162.251/pgadmin/
- **n8n:** http://72.62.162.251/n8n/

## 📊 Comandos Útiles

```bash
# Ver logs en tiempo real
docker-compose logs -f

# Ver estado de servicios
docker-compose ps

# Reiniciar todo
docker-compose restart

# Detener todo
docker-compose down

# Actualizar código
cd /opt/waias-dashboard
git pull origin feature/notification-system-and-deployment
docker-compose build
docker-compose up -d
```

## 🆘 Si algo falla

1. Ver logs: `docker-compose logs backend`
2. Reiniciar: `docker-compose restart backend`
3. Reconstruir: `docker-compose build backend && docker-compose up -d`

Para más detalles, consulta: [VPS_DEPLOYMENT_GUIDE.md](./VPS_DEPLOYMENT_GUIDE.md)
