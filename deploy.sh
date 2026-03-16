#!/bin/bash

# Script de despliegue para WAIAS Dashboard
# Uso: ./deploy.sh [production|development]

set -e

ENV=${1:-development}

echo "🚀 Desplegando WAIAS Dashboard - Entorno: $ENV"

# Validar que existe el archivo .env
if [ ! -f .env ]; then
    echo "❌ Error: Archivo .env no encontrado"
    echo "📝 Copia .env.example a .env y configura las variables"
    exit 1
fi

# Cargar variables de entorno
source .env

# Detener servicios existentes
echo "🛑 Deteniendo servicios existentes..."
docker-compose down

# Limpiar imágenes antiguas (opcional)
read -p "¿Limpiar imágenes antiguas? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🧹 Limpiando imágenes antiguas..."
    docker image prune -f
fi

# Construir imágenes
echo "🔨 Construyendo imágenes Docker..."
docker-compose build --no-cache

# Iniciar servicios
echo "▶️  Iniciando servicios..."
docker-compose up -d

# Esperar a que los servicios estén listos
echo "⏳ Esperando a que los servicios inicien..."
sleep 10

# Verificar estado de los servicios
echo "🔍 Verificando estado de los servicios..."
docker-compose ps

# Verificar logs del backend
echo "📋 Últimos logs del backend:"
docker-compose logs --tail=20 backend

# Verificar logs del frontend
echo "📋 Últimos logs del frontend:"
docker-compose logs --tail=20 frontend

# Verificar conectividad
echo "🔗 Verificando conectividad..."
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ Nginx respondiendo correctamente"
else
    echo "⚠️  Nginx no está respondiendo en http://localhost/health"
fi

if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Backend respondiendo correctamente"
else
    echo "⚠️  Backend no está respondiendo en http://localhost:3000/health"
fi

if curl -f http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ Frontend respondiendo correctamente"
else
    echo "⚠️  Frontend no está respondiendo en http://localhost:3001"
fi

echo ""
echo "🎉 Despliegue completado!"
echo "📍 URLs de acceso:"
echo "   - Frontend (Nginx): http://localhost"
echo "   - Frontend (directo): http://localhost:3001"
echo "   - Backend API: http://localhost:3000"
echo "   - Base de datos: localhost:5432"
echo ""
echo "📝 Comandos útiles:"
echo "   - Ver logs: docker-compose logs -f [servicio]"
echo "   - Detener: docker-compose down"
echo "   - Reiniciar: docker-compose restart [servicio]"
echo "   - Acceder al contenedor: docker exec -it waias-[servicio] sh"
