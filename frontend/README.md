# WAIAS Frontend - Portal de Abogados

Portal web para la gestión de casos legales, construido con Next.js 15, TypeScript y shadcn/ui.

## Características

- **Autenticación**: Sistema completo de login y registro con JWT
- **Gestión de Clientes**: CRUD completo para gestionar clientes
- **Gestión de Casos**: Crear, editar, visualizar y eliminar casos legales
- **Dashboard**: Vista general con estadísticas y casos recientes
- **Línea de Tiempo**: Visualización cronológica de eventos y archivos
- **Documentos**: Gestión de documentos con versionamiento
- **Archivos**: Subida y visualización de archivos asociados a casos

## Tecnologías

- **Framework**: Next.js 15 con App Router
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS v4
- **Componentes UI**: shadcn/ui
- **Iconos**: Lucide React
- **Manejo de Formularios**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Notificaciones**: Sonner (Toast)
- **Formateo de Fechas**: date-fns

## Requisitos Previos

- Node.js 18+
- npm o yarn
- Backend WAIAS corriendo en http://localhost:3000

## Instalación

1. Clonar el repositorio e instalar dependencias:

```bash
cd frontend
npm install
```

2. Configurar variables de entorno:

Crear un archivo `.env.local` con:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

3. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:3001

## Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Iniciar servidor de desarrollo

# Producción
npm run build        # Compilar para producción
npm run start        # Iniciar servidor de producción

# Linting
npm run lint         # Ejecutar ESLint
```

## Estructura del Proyecto

```
frontend/
├── app/                        # App Router de Next.js
│   ├── auth/                   # Páginas de autenticación
│   │   ├── login/
│   │   └── register/
│   ├── clients/                # Gestión de clientes
│   │   ├── [id]/              # Detalle y edición de cliente
│   │   └── new/               # Crear nuevo cliente
│   ├── cases/                  # Gestión de casos
│   │   ├── [id]/              # Detalle y edición de caso
│   │   └── new/               # Crear nuevo caso
│   ├── documents/              # Gestión de documentos
│   ├── layout.tsx             # Layout principal
│   ├── page.tsx               # Dashboard (página de inicio)
│   └── globals.css            # Estilos globales
├── components/                 # Componentes reutilizables
│   ├── ui/                    # Componentes de shadcn/ui
│   ├── layout/                # Componentes de layout
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── MainLayout.tsx
│   ├── clients/               # Componentes de clientes
│   │   ├── ClientForm.tsx
│   │   └── ClientList.tsx
│   ├── cases/                 # Componentes de casos
│   │   ├── CaseForm.tsx
│   │   ├── CaseList.tsx
│   │   └── CaseTimeline.tsx
│   └── providers/             # Providers de contexto
│       └── Providers.tsx
├── contexts/                   # Contextos de React
│   └── AuthContext.tsx        # Contexto de autenticación
├── lib/                        # Utilidades y configuración
│   ├── api/                   # Servicios de API
│   │   ├── client.ts          # Cliente Axios configurado
│   │   ├── auth.ts            # API de autenticación
│   │   ├── clients.ts         # API de clientes
│   │   ├── cases.ts           # API de casos
│   │   ├── documents.ts       # API de documentos
│   │   ├── case-files.ts      # API de archivos
│   │   └── document-versions.ts
│   ├── types/                 # Tipos TypeScript
│   │   └── index.ts           # Tipos e interfaces
│   └── utils.ts               # Utilidades
├── public/                     # Archivos estáticos
├── .env.local                 # Variables de entorno (no en git)
├── .env.local.example         # Ejemplo de variables de entorno
├── components.json            # Configuración de shadcn/ui
├── tailwind.config.ts         # Configuración de Tailwind
├── tsconfig.json              # Configuración de TypeScript
└── package.json               # Dependencias del proyecto
```

## Rutas Principales

- `/` - Dashboard con estadísticas generales
- `/auth/login` - Página de inicio de sesión
- `/auth/register` - Página de registro
- `/clients` - Lista de clientes
- `/clients/new` - Crear nuevo cliente
- `/clients/[id]` - Detalle de cliente
- `/clients/[id]/edit` - Editar cliente
- `/cases` - Lista de casos (con filtros y búsqueda)
- `/cases/new` - Crear nuevo caso
- `/cases/[id]` - Detalle de caso con tabs (Timeline, Documentos, Archivos)
- `/cases/[id]/edit` - Editar caso
- `/documents` - Gestión de documentos

## Componentes Principales

### AuthContext
Proporciona autenticación global a la aplicación:
- `user`: Usuario actual
- `login()`: Iniciar sesión
- `register()`: Registrar nuevo usuario
- `logout()`: Cerrar sesión
- `isAuthenticated`: Estado de autenticación

### MainLayout
Layout principal que incluye:
- Navbar con información del usuario
- Sidebar con navegación
- Protección de rutas (redirige a login si no autenticado)

### API Client
Cliente Axios configurado con:
- Interceptor de request para agregar token JWT
- Interceptor de response para manejo de errores
- Redirección automática a login si token expira

## Desarrollo

Para más información sobre cómo contribuir al proyecto, consultar la documentación del backend.

## Licencia

Propiedad de Insighty - WAIAS Project
