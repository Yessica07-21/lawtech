# Guía de Contribución

Gracias por tu interés en contribuir al proyecto WAIAS Backend. Este documento proporciona guías y mejores prácticas para contribuir al proyecto.

## Tabla de Contenidos

1. [Configuración del Entorno de Desarrollo](#configuración-del-entorno-de-desarrollo)
2. [Convenciones de Código](#convenciones-de-código)
3. [Flujo de Trabajo Git](#flujo-de-trabajo-git)
4. [Testing](#testing)
5. [Commits](#commits)
6. [Pull Requests](#pull-requests)

## Configuración del Entorno de Desarrollo

### Prerequisitos

- Node.js >= 18.x
- npm >= 9.x
- PostgreSQL >= 14.x
- Git
- Editor de código (recomendado: VS Code)

### Setup

1. Clonar el repositorio
```bash
git clone <repository-url>
cd backend
```

2. Instalar dependencias
```bash
npm install
```

3. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

4. Configurar base de datos
```bash
# Crear base de datos
createdb waias_db

# Ejecutar migraciones
npm run prisma:migrate

# (Opcional) Poblar con datos de prueba
npm run prisma:seed
```

5. Ejecutar en modo desarrollo
```bash
npm run start:dev
```

## Convenciones de Código

### TypeScript

- Usar tipos explícitos siempre que sea posible
- Evitar el uso de `any`
- Preferir interfaces sobre types para objetos
- Usar enums para valores constantes relacionados

```typescript
// ✅ Bueno
interface User {
  id: string;
  name: string;
  email: string;
}

enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

// ❌ Malo
type User = any;
const ADMIN = 'admin';
```

### Nomenclatura

- **Variables y funciones**: camelCase
- **Clases e interfaces**: PascalCase
- **Constantes**: UPPER_SNAKE_CASE
- **Archivos**: kebab-case

```typescript
// Variables y funciones
const userName = 'John';
function getUserById(id: string) { }

// Clases
class UserService { }

// Interfaces
interface CreateUserDto { }

// Constantes
const MAX_UPLOAD_SIZE = 10485760;

// Archivos
user.service.ts
create-user.dto.ts
```

### Estructura de Módulos

Cada módulo debe seguir esta estructura:

```
module-name/
├── dto/
│   ├── create-module-name.dto.ts
│   └── update-module-name.dto.ts
├── module-name.controller.ts
├── module-name.controller.spec.ts
├── module-name.service.ts
├── module-name.service.spec.ts
└── module-name.module.ts
```

### DTOs

- Usar decoradores de `class-validator` para validación
- Usar `PartialType` de `@nestjs/mapped-types` para DTOs de actualización
- Incluir comentarios JSDoc cuando sea necesario

```typescript
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;
}
```

### Servicios

- Inyectar dependencias a través del constructor
- Métodos deben ser async cuando interactúan con la base de datos
- Lanzar excepciones de NestJS apropiadas

```typescript
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return user;
  }
}
```

### Controladores

- Usar decoradores HTTP apropiados
- Usar códigos de estado HTTP correctos
- Delegar lógica a servicios

```typescript
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
```

## Flujo de Trabajo Git

### Branches

- `main`: rama principal de producción
- `develop`: rama de desarrollo
- `feature/*`: nuevas funcionalidades
- `fix/*`: corrección de bugs
- `hotfix/*`: correcciones urgentes en producción

### Crear una nueva feature

```bash
# Actualizar develop
git checkout develop
git pull origin develop

# Crear nueva rama
git checkout -b feature/nombre-de-la-feature

# Hacer cambios y commits
git add .
git commit -m "feat: descripción del cambio"

# Subir rama
git push origin feature/nombre-de-la-feature
```

## Testing

### Unit Tests

Cada servicio debe tener sus tests unitarios:

```typescript
describe('UsersService', () => {
  let service: UsersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [UsersService, PrismaService],
    }).compile();

    service = module.get(UsersService);
    prisma = module.get(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      const dto = { name: 'Test', email: 'test@test.com', role: 'admin' };
      const result = await service.create(dto);
      expect(result).toHaveProperty('id');
    });
  });
});
```

### E2E Tests

Tests de integración para flujos completos:

```typescript
describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Setup
  });

  it('/users (POST)', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Test', email: 'test@test.com', role: 'admin' })
      .expect(201);
  });
});
```

### Ejecutar Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

## Commits

### Conventional Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/) para mensajes de commit:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Cambios de formato (no afectan código)
- `refactor`: Refactorización de código
- `test`: Agregar o modificar tests
- `chore`: Tareas de mantenimiento

### Ejemplos

```bash
feat(users): agregar endpoint para búsqueda de usuarios

fix(auth): corregir validación de token JWT

docs(readme): actualizar instrucciones de instalación

refactor(cases): mejorar performance de consultas

test(documents): agregar tests para creación de documentos
```

## Pull Requests

### Antes de Crear un PR

1. Asegurar que todos los tests pasan
```bash
npm run test
npm run test:e2e
```

2. Ejecutar linting
```bash
npm run lint
```

3. Verificar que el código compila
```bash
npm run build
```

### Template de PR

```markdown
## Descripción
[Descripción breve de los cambios]

## Tipo de cambio
- [ ] Bug fix
- [ ] Nueva funcionalidad
- [ ] Breaking change
- [ ] Documentación

## Testing
- [ ] Tests unitarios agregados/actualizados
- [ ] Tests e2e agregados/actualizados
- [ ] Todos los tests pasan

## Checklist
- [ ] El código sigue las convenciones del proyecto
- [ ] Se agregó documentación necesaria
- [ ] Los cambios generan nuevos warnings
- [ ] Se actualizó el CHANGELOG (si aplica)
```

### Revisión de Código

- Al menos un revisor debe aprobar el PR
- Resolver todos los comentarios antes de merge
- Mantener PRs pequeños y enfocados
- Asegurar que CI/CD pasa

## Estilo de Código

### ESLint

El proyecto usa ESLint para mantener consistencia de código.

```bash
# Verificar problemas
npm run lint

# Auto-fix
npm run lint -- --fix
```

### Prettier

Prettier se encarga del formateo de código.

```bash
# Formatear código
npm run format
```

### EditorConfig

Usar el archivo `.editorconfig` incluido para configuración del editor.

## Debugging

### VS Code

Configuración recomendada en `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug NestJS",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "start:debug"],
  "console": "integratedTerminal",
  "restart": true,
  "protocol": "inspector"
}
```

### Chrome DevTools

```bash
npm run start:debug
# Abrir chrome://inspect
```

## Base de Datos

### Crear Migración

```bash
npm run prisma:migrate -- --name nombre-de-la-migracion
```

### Actualizar Schema

1. Modificar `prisma/schema.prisma`
2. Crear migración
3. Generar cliente
```bash
npm run prisma:migrate
npm run prisma:generate
```

### Prisma Studio

Interface visual para la base de datos:

```bash
npm run prisma:studio
```

## Preguntas Frecuentes

### ¿Cómo agregar un nuevo módulo?

```bash
# Usando NestJS CLI
npx nest generate module nombre-modulo
npx nest generate controller nombre-modulo
npx nest generate service nombre-modulo
```

### ¿Cómo manejar errores?

Usar excepciones de NestJS:

```typescript
throw new NotFoundException('Recurso no encontrado');
throw new BadRequestException('Datos inválidos');
throw new UnauthorizedException('No autorizado');
```

### ¿Cómo agregar validación personalizada?

```typescript
import { registerDecorator, ValidationOptions } from 'class-validator';

export function IsCustomValidation(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isCustomValidation',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          // Lógica de validación
          return true;
        },
      },
    });
  };
}
```

## Recursos

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Conventional Commits](https://www.conventionalcommits.org/)

## Contacto

Para preguntas o sugerencias, contacta al equipo de desarrollo.
