# WAIAS Backend

Backend para el sistema de generación de documentos legales WAIAS (Work with AI Assisted System), que combina automatización con human-in-the-loop para generar documentos legales desde principio a fin.

## Tecnologías

- **NestJS**: Framework de Node.js para aplicaciones backend escalables
- **Prisma**: ORM moderno para PostgreSQL
- **TypeScript**: Tipado estático para JavaScript
- **PostgreSQL**: Base de datos relacional
- **JWT**: Autenticación basada en tokens JSON Web Tokens
- **bcrypt**: Hashing seguro de contraseñas
- **Swagger/OpenAPI**: Documentación interactiva de la API
- **Class Validator**: Validación de DTOs
- **Class Transformer**: Transformación de objetos

## Estructura del Proyecto

```
backend/
├── prisma/
│   └── schema.prisma          # Esquema de la base de datos
├── src/
│   ├── common/                # Código compartido
│   │   ├── dto/               # DTOs compartidos (paginación)
│   │   ├── filters/           # Filtros de excepciones
│   │   ├── guards/            # Guards de autenticación
│   │   ├── interceptors/      # Interceptores
│   │   └── pipes/             # Pipes personalizados
│   ├── config/                # Configuración de la aplicación
│   │   └── env.validation.ts  # Validación de variables de entorno
│   ├── prisma/                # Módulo de Prisma
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── auth/                  # Módulo de autenticación JWT
│   │   ├── dto/               # DTOs de login y registro
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   └── auth.service.ts
│   ├── users/                 # Módulo de usuarios
│   ├── clients/               # Módulo de clientes
│   ├── cases/                 # Módulo de casos
│   ├── documents/             # Módulo de documentos
│   ├── case-files/            # Módulo de archivos de casos
│   ├── document-versions/     # Módulo de versiones de documentos
│   ├── app.module.ts          # Módulo principal
│   ├── app.controller.ts      # Controlador principal
│   ├── app.service.ts         # Servicio principal
│   └── main.ts                # Punto de entrada
├── test/                      # Tests e2e
├── .env                       # Variables de entorno (no committed)
├── .env.example               # Ejemplo de variables de entorno
├── package.json
└── README.md
```

## Requisitos Previos

- Node.js >= 18.x
- npm >= 9.x
- PostgreSQL >= 14.x

## Instalación

### 1. Clonar el repositorio

```bash
cd backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env` y configura las variables:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus configuraciones:

```env
# Base de datos
DATABASE_URL="postgresql://usuario:password@localhost:5432/waias_db?schema=public"

# Aplicación
NODE_ENV="development"
PORT=3000

# JWT
JWT_SECRET="tu-secreto-jwt-super-seguro"
JWT_EXPIRES_IN="7d"

# AWS S3
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="tu-access-key"
AWS_SECRET_ACCESS_KEY="tu-secret-key"
AWS_S3_BUCKET="waias-documents"

# CORS
CORS_ORIGIN="http://localhost:3001"
```

### 4. Crear la base de datos

Crea una base de datos PostgreSQL:

```bash
createdb waias_db
```

O usando SQL:

```sql
CREATE DATABASE waias_db;
```

### 5. Ejecutar migraciones de Prisma

```bash
npm run prisma:generate
npm run prisma:migrate
```

## Scripts Disponibles

### Desarrollo

```bash
# Modo desarrollo con hot-reload
npm run start:dev

# Modo debug
npm run start:debug
```

### Producción

```bash
# Compilar el proyecto
npm run build

# Ejecutar en modo producción
npm run start:prod
```

### Prisma

```bash
# Generar el cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Abrir Prisma Studio (GUI para la base de datos)
npm run prisma:studio

# Ejecutar seed (si existe)
npm run prisma:seed
```

### Linting y Formato

```bash
# Ejecutar ESLint
npm run lint

# Formatear código con Prettier
npm run format
```

### Testing

```bash
# Ejecutar tests unitarios
npm run test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests con coverage
npm run test:cov

# Ejecutar tests e2e
npm run test:e2e
```

## Endpoints de la API

La API está disponible en `http://localhost:3000/api/v1`

Documentación interactiva disponible en: `http://localhost:3000/api/v1/docs` (Swagger/OpenAPI)

### Health Check

- `GET /api/v1/health` - Verificar estado de la API

### Autenticación

- `POST /api/v1/auth/register` - Registrar un nuevo usuario
- `POST /api/v1/auth/login` - Iniciar sesión y obtener token JWT

### Usuarios

- `GET /api/v1/users` - Listar todos los usuarios (con paginación)
- `GET /api/v1/users/:id` - Obtener un usuario por ID
- `POST /api/v1/users` - Crear un nuevo usuario
- `PATCH /api/v1/users/:id` - Actualizar un usuario
- `DELETE /api/v1/users/:id` - Eliminar un usuario

### Clientes

- `GET /api/v1/clients` - Listar todos los clientes (con paginación)
- `GET /api/v1/clients/:id` - Obtener un cliente por ID
- `POST /api/v1/clients` - Crear un nuevo cliente
- `PATCH /api/v1/clients/:id` - Actualizar un cliente
- `DELETE /api/v1/clients/:id` - Eliminar un cliente

### Casos

- `GET /api/v1/cases` - Listar todos los casos (con paginación y filtros)
- `GET /api/v1/cases/:id` - Obtener un caso por ID
- `POST /api/v1/cases` - Crear un nuevo caso
- `PATCH /api/v1/cases/:id` - Actualizar un caso
- `DELETE /api/v1/cases/:id` - Eliminar un caso

### Documentos

- `GET /api/v1/documents` - Listar todos los documentos (con paginación y filtros)
- `GET /api/v1/documents/:id` - Obtener un documento por ID
- `POST /api/v1/documents` - Crear un nuevo documento
- `PATCH /api/v1/documents/:id` - Actualizar un documento
- `DELETE /api/v1/documents/:id` - Eliminar un documento

### Archivos de Casos

- `GET /api/v1/case-files` - Listar todos los archivos (con paginación y filtros)
- `GET /api/v1/case-files?caseId=xxx` - Listar archivos de un caso
- `GET /api/v1/case-files/:id` - Obtener un archivo por ID
- `POST /api/v1/case-files` - Crear un nuevo archivo
- `PATCH /api/v1/case-files/:id` - Actualizar un archivo
- `DELETE /api/v1/case-files/:id` - Eliminar un archivo

### Versiones de Documentos

- `GET /api/v1/document-versions` - Listar todas las versiones (con paginación y filtros)
- `GET /api/v1/document-versions?documentId=xxx` - Listar versiones de un documento
- `GET /api/v1/document-versions/:id` - Obtener una versión por ID
- `POST /api/v1/document-versions` - Crear una nueva versión
- `PATCH /api/v1/document-versions/:id` - Actualizar una versión
- `DELETE /api/v1/document-versions/:id` - Eliminar una versión

## Autenticación y Seguridad

### Uso de JWT

Para endpoints protegidos, incluye el token JWT en el header:

```bash
Authorization: Bearer {tu-token-jwt}
```

### Ejemplo de Registro y Login

```bash
# Registrar un nuevo usuario
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "María González",
    "email": "maria@example.com",
    "password": "password123",
    "role": "asistente"
  }'

# Iniciar sesión
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@example.com",
    "password": "password123"
  }'
```

### Nota sobre Contraseñas

- Las contraseñas se hashean automáticamente con bcrypt (10 rounds)
- Los usuarios creados antes de implementar JWT necesitan actualizar sus contraseñas
- Usar el endpoint `/auth/register` para crear nuevos usuarios con autenticación
- Para usuarios existentes, actualizar la contraseña via `PATCH /users/:id` con el campo `password`

## Modelo de Datos

### User (Usuario)
- Roles: `admin`, `abogada`, `asistente`
- Gestiona la autenticación y permisos

### Client (Cliente)
- Información del cliente legal
- Relacionado con múltiples casos

### Case (Caso)
- Tipos: `tutela`, `derecho_peticion`, `accion_popular`, `otros`
- Estados: `intake`, `en_proceso`, `en_revision`, `cerrado`
- Contiene archivos y documentos

### CaseFile (Archivo de Caso)
- Tipos: `input` (archivos originales) o `artifact` (generados)
- Formatos: `pdf`, `audio`, `imagen`, `transcription`, `ocr`, `resumen`

### Document (Documento)
- Tipos: `tutela`, `derecho_peticion`, `anexo`, `otros`
- Estados: `borrador`, `en_revision`, `final`
- Maneja múltiples versiones

### DocumentVersion (Versión de Documento)
- Generado por: `ai`, `human`, `system`
- Mantiene historial completo de cambios

## Mejores Prácticas Implementadas

1. **Validación de DTOs**: Todos los endpoints validan la entrada usando `class-validator`
2. **Manejo de errores**: Filtro global de excepciones con respuestas estandarizadas
3. **Tipado fuerte**: TypeScript con configuración estricta
4. **Separación de responsabilidades**: Arquitectura modular de NestJS
5. **ORM type-safe**: Prisma con generación automática de tipos
6. **Variables de entorno**: Validación en tiempo de inicio
7. **CORS configurado**: Para comunicación segura con el frontend
8. **Soft deletes**: Posibilidad de implementar eliminación lógica
9. **Relaciones en cascada**: Manejo automático de relaciones en la BD

## Características Implementadas

- [x] Autenticación JWT con registro y login
- [x] Documentación Swagger/OpenAPI interactiva
- [x] Paginación en todos los endpoints de listado
- [x] Filtros y búsqueda en endpoints principales
- [x] Validación de DTOs con class-validator
- [x] Manejo global de errores y excepciones
- [x] Hashing seguro de contraseñas con bcrypt

## Próximos Pasos

- [ ] Implementar guards de autorización por roles (JWT strategy y role guards)
- [ ] Proteger endpoints sensibles con guards de autenticación
- [ ] Implementar upload de archivos a S3
- [ ] Implementar testing unitario y e2e
- [ ] Configurar logging con Winston
- [ ] Agregar rate limiting
- [ ] Implementar webhooks para eventos del sistema
- [ ] Agregar soft deletes para entidades principales

## Soporte

Para problemas o preguntas, contacta al equipo de desarrollo.

## Licencia

ISC
