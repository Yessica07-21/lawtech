# Arquitectura del Backend WAIAS

## Visión General

El backend de WAIAS está construido siguiendo los principios de Clean Architecture y los patrones recomendados por NestJS. La aplicación está diseñada para ser escalable, mantenible y testeable.

## Capas de la Arquitectura

### 1. Capa de Presentación (Controllers)

Los controladores manejan las peticiones HTTP y delegan la lógica de negocio a los servicios.

**Ubicación**: `src/*/*.controller.ts`

**Responsabilidades**:
- Validar la entrada mediante DTOs
- Manejar rutas y parámetros HTTP
- Retornar respuestas HTTP apropiadas
- NO contener lógica de negocio

**Ejemplo**:
```typescript
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }
}
```

### 2. Capa de Lógica de Negocio (Services)

Los servicios contienen toda la lógica de negocio de la aplicación.

**Ubicación**: `src/*/*.service.ts`

**Responsabilidades**:
- Implementar reglas de negocio
- Coordinar operaciones entre diferentes entidades
- Validar lógica de dominio
- Interactuar con la capa de datos (Prisma)

**Ejemplo**:
```typescript
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    // Lógica de negocio aquí
    return this.prisma.user.create({ data: dto });
  }
}
```

### 3. Capa de Acceso a Datos (Prisma)

Prisma ORM maneja todas las interacciones con la base de datos.

**Ubicación**: `src/prisma/prisma.service.ts`

**Responsabilidades**:
- Gestionar conexiones a la base de datos
- Proporcionar un cliente type-safe para consultas
- Manejar transacciones
- Ejecutar migraciones

### 4. Capa de DTOs (Data Transfer Objects)

Los DTOs definen la estructura de los datos que entran y salen de la API.

**Ubicación**: `src/*/dto/*.dto.ts`

**Responsabilidades**:
- Validar datos de entrada
- Definir estructura de datos
- Documentar contratos de API
- Transformar datos

**Ejemplo**:
```typescript
export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsEnum(UserRole)
  role: UserRole;
}
```

## Módulos Principales

### 1. Users Module
Gestiona usuarios del sistema (admin, abogada, asistente).

### 2. Clients Module
Gestiona información de clientes legales.

### 3. Cases Module
Gestiona casos legales con su contexto y estado.

### 4. Documents Module
Gestiona documentos legales generados.

### 5. Document Versions Module
Gestiona el versionado de documentos con trazabilidad completa.

### 6. Case Files Module
Gestiona archivos relacionados con casos (inputs y artefactos).

### 7. Prisma Module
Módulo global que proporciona acceso a la base de datos.

## Flujo de Datos

```
Cliente HTTP
    ↓
Controller (validación con DTOs)
    ↓
Service (lógica de negocio)
    ↓
Prisma Service (acceso a datos)
    ↓
PostgreSQL Database
```

## Patrones Implementados

### 1. Dependency Injection
NestJS proporciona DI nativo para gestionar dependencias.

```typescript
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
}
```

### 2. Repository Pattern
Prisma actúa como una abstracción del patrón Repository.

### 3. DTO Pattern
Separación entre entidades de dominio y objetos de transferencia.

### 4. Exception Filters
Manejo centralizado de errores con `AllExceptionsFilter`.

### 5. Validation Pipes
Validación automática de DTOs usando `class-validator`.

### 6. Guards (Futuro)
Para implementar autenticación y autorización.

## Mejores Prácticas

### 1. Nomenclatura
- **Módulos**: `*.module.ts`
- **Controladores**: `*.controller.ts`
- **Servicios**: `*.service.ts`
- **DTOs**: `create-*.dto.ts`, `update-*.dto.ts`
- **Entidades**: Definidas en `schema.prisma`

### 2. Organización de Archivos
```
module-name/
├── dto/
│   ├── create-module.dto.ts
│   └── update-module.dto.ts
├── module-name.controller.ts
├── module-name.service.ts
├── module-name.module.ts
└── module-name.controller.spec.ts
```

### 3. Validación
- Usar decoradores de `class-validator` en DTOs
- Configurar `ValidationPipe` globalmente
- Validar en el edge (controllers)

### 4. Manejo de Errores
- Lanzar excepciones de NestJS (`NotFoundException`, `BadRequestException`, etc.)
- El filtro global captura y formatea errores
- Incluir mensajes descriptivos

### 5. Async/Await
- Todos los métodos que interactúan con la BD son async
- Siempre usar try/catch donde sea necesario
- Propagar errores apropiadamente

## Configuración del Entorno

### Variables de Entorno
Las variables se validan en tiempo de inicio usando `env.validation.ts`.

**Variables requeridas**:
- `DATABASE_URL`: Conexión a PostgreSQL
- `NODE_ENV`: development/production/test
- `PORT`: Puerto del servidor
- `JWT_SECRET`: Secreto para tokens JWT
- `AWS_*`: Credenciales de AWS S3

### Configuración de Prisma
Prisma 7.0 usa `prisma.config.ts` para configuración:
- URL de base de datos
- Rutas de migraciones
- Configuración del cliente

## Testing

### Unit Tests
```typescript
describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [UsersService, PrismaService],
    }).compile();

    service = module.get(UsersService);
  });

  it('should create a user', async () => {
    // test implementation
  });
});
```

### E2E Tests
```typescript
describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  it('/users (POST)', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send(createUserDto)
      .expect(201);
  });
});
```

## Seguridad

### Implementadas
- Validación de entrada con DTOs
- CORS configurado
- Variables de entorno para secretos
- Sanitización automática con `whitelist`

### Por Implementar
- Autenticación JWT
- Rate limiting
- Helmet para headers de seguridad
- CSRF protection
- Input sanitization adicional

## Escalabilidad

### Horizontal
- La aplicación es stateless
- Puede ejecutarse en múltiples instancias
- Usar load balancer (nginx, ALB)

### Vertical
- Optimizar queries de Prisma
- Implementar caching (Redis)
- Connection pooling en PostgreSQL

### Base de Datos
- Índices en campos frecuentemente consultados
- Paginación en listados
- Lazy loading de relaciones

## Monitoreo y Logging

### Logging
- Console logs en desarrollo
- Winston/Pino en producción
- Logs estructurados (JSON)

### Métricas
- Tiempo de respuesta
- Tasa de errores
- Uso de recursos

## Deployment

### Pre-deployment
1. Ejecutar tests: `npm run test`
2. Ejecutar linting: `npm run lint`
3. Compilar: `npm run build`
4. Ejecutar migraciones: `npm run prisma:migrate`

### Production
```bash
# Build
npm run build

# Start
npm run start:prod
```

### Docker (Futuro)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["node", "dist/main"]
```

## Roadmap Técnico

1. **Q1 2025**
   - Autenticación JWT
   - Autorización basada en roles
   - Upload de archivos a S3

2. **Q2 2025**
   - WebSockets para actualizaciones en tiempo real
   - Background jobs con Bull
   - Caching con Redis

3. **Q3 2025**
   - Microservicios para procesamiento de documentos
   - Event-driven architecture
   - GraphQL API

## Recursos Adicionales

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs)
