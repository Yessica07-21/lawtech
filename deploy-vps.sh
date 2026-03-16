#!/bin/bash

# Script de despliegue para VPS
# Este script automatiza el despliegue completo de la aplicación en un VPS

set -e  # Exit on error

echo "=========================================="
echo "  Despliegue de WAIAS Dashboard - VPS"
echo "=========================================="
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Función para imprimir mensajes
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 1. Verificar que Docker está instalado
print_info "Verificando instalación de Docker..."
if ! command -v docker &> /dev/null; then
    print_error "Docker no está instalado. Instalando Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    systemctl enable docker
    systemctl start docker
    print_info "Docker instalado correctamente"
else
    print_info "Docker ya está instalado"
fi

# 2. Verificar Docker Compose
print_info "Verificando Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose no está instalado. Instalando..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    print_info "Docker Compose instalado correctamente"
else
    print_info "Docker Compose ya está instalado"
fi

# 3. Verificar que git está instalado
print_info "Verificando instalación de Git..."
if ! command -v git &> /dev/null; then
    print_error "Git no está instalado. Instalando Git..."
    apt-get update
    apt-get install -y git
    print_info "Git instalado correctamente"
else
    print_info "Git ya está instalado"
fi

# 4. Crear directorio de la aplicación
APP_DIR="/opt/waias-dashboard"
print_info "Creando directorio de la aplicación en $APP_DIR..."
mkdir -p $APP_DIR
cd $APP_DIR

# 5. Clonar o actualizar repositorio
REPO_URL="https://github.com/waias-code/dashboard-lawyer.git"
if [ -d ".git" ]; then
    print_info "Repositorio existente encontrado. Actualizando..."
    git fetch origin
    git reset --hard origin/main
    git pull origin main
else
    print_info "Clonando repositorio..."
    git clone $REPO_URL .
fi

# 6. Configurar archivo .env
print_info "Configurando variables de entorno..."
if [ ! -f ".env" ]; then
    print_warning "Archivo .env no encontrado. Copiando desde .env.example..."
    cp .env.example .env
    print_warning "IMPORTANTE: Edita el archivo .env con tus credenciales reales"
    print_warning "Archivo ubicado en: $APP_DIR/.env"
    read -p "Presiona Enter después de editar el archivo .env..."
else
    print_info "Archivo .env ya existe"
fi

# 7. Crear directorios necesarios
print_info "Creando directorios necesarios..."
mkdir -p nginx/logs
mkdir -p nginx/ssl

# 8. Detener contenedores existentes si los hay
print_info "Deteniendo contenedores existentes..."
docker-compose down 2>/dev/null || true

# 9. Construir imágenes
print_info "Construyendo imágenes Docker..."
docker-compose build --no-cache

# 10. Iniciar servicios
print_info "Iniciando servicios..."
docker-compose up -d

# 11. Esperar a que los servicios estén listos
print_info "Esperando a que los servicios inicien..."
sleep 30

# 12. Verificar estado de los servicios
print_info "Verificando estado de los servicios..."
docker-compose ps

# 13. Mostrar logs iniciales
print_info "Mostrando logs iniciales..."
docker-compose logs --tail=50

echo ""
echo "=========================================="
echo -e "${GREEN}  ¡Despliegue completado!${NC}"
echo "=========================================="
echo ""
echo "Servicios disponibles:"
echo "  - Frontend:        http://YOUR_VPS_IP/"
echo "  - Backend API:     http://YOUR_VPS_IP/api"
echo "  - pgAdmin:         http://YOUR_VPS_IP/pgadmin/"
echo "  - n8n:             http://YOUR_VPS_IP/n8n/"
echo ""
echo "Comandos útiles:"
echo "  Ver logs:          docker-compose logs -f"
echo "  Reiniciar:         docker-compose restart"
echo "  Detener:           docker-compose down"
echo "  Ver estado:        docker-compose ps"
echo ""
echo "Base de datos PostgreSQL:"
echo "  Host:              localhost (dentro de Docker: postgres)"
echo "  Puerto:            5432"
echo "  Usuario/Password:  Ver archivo .env"
echo ""
print_warning "IMPORTANTE: Configura tu dominio y SSL para producción"
print_warning "IMPORTANTE: Cambia todas las contraseñas del archivo .env"
echo ""
