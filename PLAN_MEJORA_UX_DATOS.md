# PLAN DE EJECUCIÓN - MEJORA UX Y MANEJO DE DATOS
## WAIAS Platform - Análisis y Recomendaciones

**Fecha:** 2025-11-27
**Versión:** 1.0
**Estado Actual del Proyecto:** 65-70% madurez

---

## RESUMEN EJECUTIVO

### Estado Actual
WAIAS es una plataforma legal-tech para generación de documentos legales con IA. Tiene:
- **Backend:** NestJS + Prisma + PostgreSQL + AWS S3
- **Frontend:** Next.js 16 + React 19 + Radix UI + Tailwind
- **Arquitectura:** Modular, type-safe, bien estructurada
- **Fase 1 Completada:** Sistema de documentos y versiones funcional

### Gaps Identificados

**🔴 Crítico:**
1. Endpoints sin protección JWT/RBAC
2. Sin validación de ownership de recursos
3. Error handling genérico en frontend

**🟡 Alto:**
1. Queries no optimizadas (N+1 problem)
2. Sin auditoría de cambios
3. Sin soft deletes
4. Integración IA simulada

**🟢 Medio:**
1. Sin testing
2. Sin rate limiting
3. UX wizard de creación incompleta
4. Dashboard básico

---

## PLAN DE EJECUCIÓN POR FASES

### FASE 2A: SEGURIDAD Y VALIDACIONES (1-2 semanas)
**Prioridad: P0 (Crítico)**

#### 2A.1 Implementar JWT Guards Globales

**Backend:**
```typescript
// src/common/guards/jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    if (err || !user) {
      throw new UnauthorizedException('Token inválido o expirado');
    }
    return user;
  }
}

// Aplicar en app.module.ts:
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,  // ← Global guard
    },
  ],
})
```

**Endpoints a proteger:**
- ✅ Todos excepto: `/auth/login`, `/auth/register`, `/health`
- ✅ Usar `@Public()` decorator para endpoints públicos

**Archivos a modificar:**
- `backend/src/common/guards/jwt-auth.guard.ts` [CREAR]
- `backend/src/common/decorators/public.decorator.ts` [CREAR]
- `backend/src/app.module.ts` [MODIFICAR]
- `backend/src/auth/auth.controller.ts` [MODIFICAR - añadir @Public()]

**Criterio de éxito:**
- ✅ Llamada sin token → 401 Unauthorized
- ✅ Llamada con token válido → 200 OK con datos
- ✅ Llamada con token expirado → 401 con mensaje claro

---

#### 2A.2 Implementar RBAC (Role-Based Access Control)

**Backend:**
```typescript
// src/common/guards/roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      'roles',
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.includes(user.role);
  }
}

// src/common/decorators/roles.decorator.ts
export const RequireRole = (...roles: string[]) =>
  SetMetadata('roles', roles);

// Uso en controladores:
@RequireRole('admin', 'abogada')
@Delete(':id')
async remove(@Param('id') id: string) {
  return this.casesService.remove(id);
}
```

**Roles definidos:**
- `admin`: Acceso total
- `abogada`: Crear/editar/eliminar casos y documentos
- `asistente`: Solo lectura + crear notas/facts

**Endpoints por rol:**
| Endpoint | Public | Asistente | Abogada | Admin |
|----------|--------|-----------|---------|-------|
| GET /cases | ❌ | ✅ | ✅ | ✅ |
| POST /cases | ❌ | ❌ | ✅ | ✅ |
| DELETE /cases | ❌ | ❌ | ✅ | ✅ |
| GET /users | ❌ | ❌ | ❌ | ✅ |
| POST /users | ❌ | ❌ | ❌ | ✅ |

**Archivos a modificar:**
- `backend/src/common/guards/roles.guard.ts` [CREAR]
- `backend/src/common/decorators/roles.decorator.ts` [CREAR]
- `backend/src/app.module.ts` [MODIFICAR - añadir APP_GUARD]
- `backend/src/cases/cases.controller.ts` [MODIFICAR - @RequireRole]
- `backend/src/users/users.controller.ts` [MODIFICAR - @RequireRole('admin')]
- `backend/src/documents/documents.controller.ts` [MODIFICAR]

---

#### 2A.3 Validar Ownership de Recursos

**Backend:**
```typescript
// src/cases/cases.service.ts
async update(id: string, updateCaseDto: UpdateCaseDto, userId: string, userRole: string) {
  const caseRecord = await this.prisma.case.findUnique({
    where: { id },
  });

  if (!caseRecord) {
    throw new NotFoundException('Caso no encontrado');
  }

  // Validar ownership
  const isOwner = caseRecord.createdById === userId;
  const isAdmin = userRole === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ForbiddenException('No tienes permisos para modificar este caso');
  }

  return this.prisma.case.update({
    where: { id },
    data: updateCaseDto,
  });
}
```

**Servicios a modificar:**
- `CasesService.update()` - Validar createdById
- `CasesService.remove()` - Validar createdById
- `DocumentsService.update()` - Validar via Case.createdById
- `NotesService.update()` - Validar userId

**Archivos a modificar:**
- `backend/src/cases/cases.service.ts`
- `backend/src/documents/documents.service.ts`
- `backend/src/notes/notes.service.ts`
- `backend/src/case-files/case-files.service.ts`

---

#### 2A.4 Mejorar Error Handling en Frontend

**Frontend:**
```typescript
// lib/api/client.ts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Error desconocido';

    switch (status) {
      case 400:
        // Validation error - mostrar campos
        if (Array.isArray(message)) {
          toast.error(message.join(', '));
        } else {
          toast.error(message);
        }
        break;

      case 401:
        // Unauthorized - logout automático
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = '/auth/login';
        toast.error('Sesión expirada. Por favor inicia sesión nuevamente.');
        break;

      case 403:
        // Forbidden - sin permisos
        toast.error('No tienes permisos para realizar esta acción');
        break;

      case 404:
        // Not found
        toast.error('Recurso no encontrado');
        break;

      case 409:
        // Conflict
        toast.error(message);
        break;

      case 500:
        // Server error
        toast.error('Error del servidor. Por favor intenta de nuevo.');
        console.error('Server error:', error.response);
        break;

      default:
        toast.error(message);
    }

    return Promise.reject(error);
  }
);
```

**Archivos a modificar:**
- `frontend/lib/api/client.ts` [MODIFICAR - interceptor]

**Tipos de errors a manejar:**
- Validation errors (400) → Mostrar campos específicos
- Auth errors (401) → Auto logout + redirect
- Permission errors (403) → Mensaje claro
- Not found (404) → Mensaje específico
- Conflicts (409) → Mensaje del backend
- Server errors (500) → Mensaje genérico + log

---

### FASE 2B: OPTIMIZACIÓN DE DATOS (1 semana)
**Prioridad: P1 (Alto)**

#### 2B.1 Optimizar Queries con Prisma Select

**Problema actual:**
```typescript
// ❌ ANTES: Trae TODO (N+1 queries)
return await this.prisma.case.findMany({
  include: {
    client: true,
    createdBy: true,
    documents: {
      include: {
        versions: true,
      },
    },
    caseFiles: true,
    facts: true,
    notes: true,
    timelineEvents: true,
  },
});
// → 100+ queries para 10 casos
```

**Solución optimizada:**
```typescript
// ✅ DESPUÉS: Solo lo necesario
return await this.prisma.case.findMany({
  where,
  skip,
  take: limit,
  select: {
    id: true,
    title: true,
    status: true,
    caseType: true,
    description: true,
    createdAt: true,
    updatedAt: true,
    client: {
      select: {
        id: true,
        name: true,
        email: true,
      },
    },
    createdBy: {
      select: {
        id: true,
        name: true,
      },
    },
    _count: {
      select: {
        documents: true,
        caseFiles: true,
        facts: true,
        notes: true,
      },
    },
  },
  orderBy: {
    createdAt: 'desc',
  },
});
// → 1-2 queries para 10 casos
```

**Servicios a optimizar:**
- `CasesService.findAll()` - Solo select necesario
- `DocumentsService.findAll()` - Solo versiones count
- `CaseFilesService.findAll()` - Solo metadata mínima

**Archivos a modificar:**
- `backend/src/cases/cases.service.ts`
- `backend/src/documents/documents.service.ts`
- `backend/src/case-files/case-files.service.ts`

**Métricas:**
- **Antes:** 100+ queries para listar 10 casos
- **Después:** <5 queries para listar 10 casos
- **Reducción:** 95% menos queries

---

#### 2B.2 Añadir Índices a la Base de Datos

**Migración Prisma:**
```prisma
// prisma/schema.prisma

model Case {
  ...

  @@index([createdAt(sort: Desc)])           // Para ordenar casos recientes
  @@index([status, createdAt])               // Filtrar por estado + fecha
  @@index([caseType, status])                // Filtrar por tipo + estado
  @@index([createdById, createdAt])          // Casos por usuario
}

model Document {
  ...

  @@index([status, createdAt])               // Documentos por estado
  @@index([caseId, status])                  // Documentos de caso por estado
}

model CaseFile {
  ...

  @@index([caseId, kind, createdAt])         // Archivos por caso + tipo
  @@index([kind, fileType])                  // Buscar por kind + tipo
}

model Fact {
  ...

  @@index([caseId, isRelevant, order])       // Hechos relevantes ordenados
  @@index([type, isRelevant])                // Hechos por tipo
}
```

**Comando:**
```bash
cd backend
npx prisma migrate dev --name add-performance-indexes
```

**Archivos a modificar:**
- `backend/prisma/schema.prisma` [MODIFICAR - añadir @@index]

**Impacto esperado:**
- Queries de listado 3-5x más rápidas
- Ordenamiento eficiente sin full table scan
- Filtros combinados optimizados

---

#### 2B.3 Implementar Soft Deletes

**Migración Prisma:**
```prisma
model Case {
  ...
  deletedAt DateTime? @map("deleted_at")

  @@index([deletedAt])  // Para filtrar activos/eliminados
}

model Document {
  ...
  deletedAt DateTime? @map("deleted_at")

  @@index([deletedAt])
}

model Client {
  ...
  deletedAt DateTime? @map("deleted_at")

  @@index([deletedAt])
}
```

**Backend:**
```typescript
// src/cases/cases.service.ts
async findAll(filterDto: FilterCaseDto) {
  return await this.prisma.case.findMany({
    where: {
      ...filters,
      deletedAt: null,  // ← Siempre filtrar no eliminados
    },
  });
}

async remove(id: string, userId: string) {
  // Validar ownership
  await this.validateOwnership(id, userId);

  // Soft delete
  return await this.prisma.case.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  });
}

// Nuevo método para recuperar
async restore(id: string, userId: string) {
  await this.validateOwnership(id, userId);

  return await this.prisma.case.update({
    where: { id },
    data: {
      deletedAt: null,
    },
  });
}

// Nuevo método para listar eliminados (solo admin)
async findDeleted() {
  return await this.prisma.case.findMany({
    where: {
      deletedAt: { not: null },
    },
  });
}
```

**Nuevos endpoints:**
- `PATCH /cases/:id/restore` - Restaurar caso eliminado
- `GET /cases/deleted` - Listar casos eliminados (admin)

**Archivos a modificar:**
- `backend/prisma/schema.prisma`
- `backend/src/cases/cases.service.ts`
- `backend/src/cases/cases.controller.ts`
- `backend/src/documents/documents.service.ts`
- `backend/src/clients/clients.service.ts`

---

#### 2B.4 Añadir Auditoría de Cambios

**Nueva tabla:**
```prisma
model AuditLog {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String   @map("user_id") @db.Uuid
  action     String   @db.VarChar(50)  // "create", "update", "delete"
  entityType String   @map("entity_type") @db.VarChar(50)  // "case", "document"
  entityId   String   @map("entity_id") @db.Uuid
  changes    Json?    // {campo: {old, new}}
  ipAddress  String?  @map("ip_address") @db.VarChar(50)
  userAgent  String?  @map("user_agent")
  createdAt  DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([entityType, entityId])
  @@index([createdAt])
  @@map("audit_logs")
}

model User {
  ...
  auditLogs AuditLog[]
}
```

**Servicio de auditoría:**
```typescript
// src/common/services/audit.service.ts
@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    userId: string;
    action: 'create' | 'update' | 'delete';
    entityType: string;
    entityId: string;
    changes?: any;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return await this.prisma.auditLog.create({
      data,
    });
  }

  async getEntityHistory(entityType: string, entityId: string) {
    return await this.prisma.auditLog.findMany({
      where: { entityType, entityId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
```

**Interceptor global:**
```typescript
// src/common/interceptors/audit.interceptor.ts
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private auditService: AuditService) {}

  async intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const { user, method, url, body, ip, headers } = request;

    const result = await next.handle().toPromise();

    // Solo auditar: POST, PATCH, DELETE
    if (['POST', 'PATCH', 'DELETE'].includes(method) && user) {
      const action = this.mapMethodToAction(method);
      const { entityType, entityId } = this.extractEntityInfo(url, body, result);

      await this.auditService.log({
        userId: user.id,
        action,
        entityType,
        entityId,
        changes: method === 'PATCH' ? body : null,
        ipAddress: ip,
        userAgent: headers['user-agent'],
      });
    }

    return result;
  }

  private mapMethodToAction(method: string) {
    const map = {
      POST: 'create',
      PATCH: 'update',
      DELETE: 'delete',
    };
    return map[method];
  }

  private extractEntityInfo(url: string, body: any, result: any) {
    // Extraer de URL: /api/v1/cases/abc-123 → {entityType: 'case', entityId: 'abc-123'}
    const parts = url.split('/');
    const entityType = parts[parts.length - 2];
    const entityId = parts[parts.length - 1] || result?.id || body?.id;

    return { entityType, entityId };
  }
}
```

**Aplicar globalmente:**
```typescript
// app.module.ts
@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
```

**Nuevo endpoint:**
- `GET /cases/:id/audit-history` - Ver historial de cambios

**Archivos a crear/modificar:**
- `backend/prisma/schema.prisma` [MODIFICAR - añadir AuditLog]
- `backend/src/common/services/audit.service.ts` [CREAR]
- `backend/src/common/interceptors/audit.interceptor.ts` [CREAR]
- `backend/src/app.module.ts` [MODIFICAR - APP_INTERCEPTOR]
- `backend/src/cases/cases.controller.ts` [AÑADIR endpoint audit-history]

---

### FASE 2C: MEJORAS DE UX (1-2 semanas)
**Prioridad: P1-P2 (Alto-Medio)**

#### 2C.1 Wizard de Creación de Caso Completo

**Problema actual:**
- Crear caso, subir archivos, crear documento son 3 pasos separados
- No hay guía para el usuario

**Propuesta:**
```
Wizard de 5 pasos:

┌────────────────────────────────────────┐
│ [1] Datos del Cliente y Caso          │
│ ┌──────────────────────────────────┐   │
│ │ Seleccionar cliente existente    │   │
│ │ O crear nuevo cliente            │   │
│ │ Tipo de caso: [Tutela ▼]         │   │
│ │ Título: ___________________      │   │
│ │ Descripción: _______________     │   │
│ └──────────────────────────────────┘   │
│ [Siguiente →]                          │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ [2] Subir Archivos Iniciales           │
│ ┌──────────────────────────────────┐   │
│ │ 📁 Arrastra archivos aquí        │   │
│ │                                  │   │
│ │ ✓ demanda.pdf (2.3 MB)           │   │
│ │ ✓ cedula.pdf (500 KB)            │   │
│ │ ⏳ evidencia.jpg (uploading...)   │   │
│ └──────────────────────────────────┘   │
│ [← Atrás] [Siguiente →]               │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ [3] Extraer Hechos (IA)                │
│ ┌──────────────────────────────────┐   │
│ │ 🤖 Analizando documentos...      │   │
│ │ [████████░░] 80%                 │   │
│ │                                  │   │
│ │ Encontrados 12 hechos:           │   │
│ │ ☑ Juan Pérez fue despedido...   │   │
│ │ ☑ Fecha: 2025-10-15              │   │
│ │ ☐ La empresa no respondió...    │   │
│ └──────────────────────────────────┘   │
│ [← Atrás] [Siguiente →]               │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ [4] Revisar y Editar Hechos            │
│ ┌──────────────────────────────────┐   │
│ │ [+ Añadir hecho]                 │   │
│ │                                  │   │
│ │ ⭐ Juan Pérez fue despedido sin  │   │
│ │    justa causa el 15/10/2025    │   │
│ │    [Editar] [Eliminar]           │   │
│ │                                  │   │
│ │ ⭐ La empresa negó reintegro     │   │
│ │    [Editar] [Eliminar]           │   │
│ └──────────────────────────────────┘   │
│ [← Atrás] [Siguiente →]               │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│ [5] Generar Documento                  │
│ ┌──────────────────────────────────┐   │
│ │ Tipo de documento:                │   │
│ │ ○ Tutela                         │   │
│ │ ○ Derecho de Petición            │   │
│ │ ○ Acción Popular                 │   │
│ │                                  │   │
│ │ ☑ Generar automáticamente con IA │   │
│ │ ☐ Usar plantilla manual         │   │
│ └──────────────────────────────────┘   │
│ [← Atrás] [Crear y Generar →]         │
└────────────────────────────────────────┘
```

**Implementación:**
```typescript
// frontend/app/cases/new/page.tsx
'use client';

export default function NewCaseWizard() {
  const [step, setStep] = useState(1);
  const [caseData, setCaseData] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [extractedFacts, setExtractedFacts] = useState([]);

  const steps = [
    { number: 1, title: 'Datos del Caso', component: <StepClientCase /> },
    { number: 2, title: 'Subir Archivos', component: <StepUploadFiles /> },
    { number: 3, title: 'Extraer Hechos', component: <StepExtractFacts /> },
    { number: 4, title: 'Revisar Hechos', component: <StepReviewFacts /> },
    { number: 5, title: 'Generar Documento', component: <StepGenerateDoc /> },
  ];

  const handleNext = async () => {
    if (step === 1) {
      // Crear caso
      const newCase = await casesApi.create(caseData);
      setCaseData({ ...caseData, id: newCase.id });
    } else if (step === 2) {
      // Upload files
      await Promise.all(
        uploadedFiles.map(file =>
          caseFilesApi.uploadFile(file, { caseId: caseData.id })
        )
      );
    } else if (step === 3) {
      // Trigger IA extraction (webhook)
      const response = await axios.post('/api/ai/extract-facts', {
        caseId: caseData.id,
      });
      setExtractedFacts(response.data.facts);
    } else if (step === 5) {
      // Generar documento
      await documentsApi.create({
        caseId: caseData.id,
        documentType: caseData.documentType,
        generateWithAI: true,
      });

      router.push(`/cases/${caseData.id}`);
    }

    setStep(step + 1);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          {steps.map(s => (
            <div key={s.number} className={cn(
              'flex-1 text-center',
              step >= s.number ? 'text-primary' : 'text-muted-foreground'
            )}>
              <div className={cn(
                'w-10 h-10 rounded-full mx-auto mb-2',
                step >= s.number ? 'bg-primary text-white' : 'bg-muted'
              )}>
                {s.number}
              </div>
              <p className="text-sm">{s.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      <Card>
        <CardContent className="p-6">
          {steps[step - 1].component}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
          >
            Atrás
          </Button>
          <Button onClick={handleNext}>
            {step === 5 ? 'Crear y Generar' : 'Siguiente'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
```

**Archivos a crear:**
- `frontend/app/cases/new/page.tsx` [REEMPLAZAR]
- `frontend/components/cases/wizard/StepClientCase.tsx` [CREAR]
- `frontend/components/cases/wizard/StepUploadFiles.tsx` [CREAR]
- `frontend/components/cases/wizard/StepExtractFacts.tsx` [CREAR]
- `frontend/components/cases/wizard/StepReviewFacts.tsx` [CREAR]
- `frontend/components/cases/wizard/StepGenerateDoc.tsx` [CREAR]

---

#### 2C.2 Dashboard Inteligente

**Propuesta:**
```typescript
// frontend/app/page.tsx
export default async function DashboardPage() {
  const stats = await fetchDashboardStats();

  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Casos Activos"
          value={stats.activeCases}
          icon={<FolderOpen />}
          trend="+12% vs mes anterior"
        />
        <StatsCard
          title="Documentos Pendientes"
          value={stats.pendingDocs}
          icon={<FileText />}
          variant="warning"
        />
        <StatsCard
          title="Revisiones Hoy"
          value={stats.reviewsToday}
          icon={<CheckCircle />}
          variant="success"
        />
        <StatsCard
          title="Próximas Audiencias"
          value={stats.upcomingHearings}
          icon={<Calendar />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de casos por mes */}
        <Card>
          <CardHeader>
            <CardTitle>Casos por Mes</CardTitle>
          </CardHeader>
          <CardContent>
            <CasesTrendChart data={stats.casesByMonth} />
          </CardContent>
        </Card>

        {/* Distribución por tipo */}
        <Card>
          <CardHeader>
            <CardTitle>Casos por Tipo</CardTitle>
          </CardHeader>
          <CardContent>
            <CasesByTypeChart data={stats.casesByType} />
          </CardContent>
        </Card>
      </div>

      {/* Lista de tareas pendientes */}
      <Card>
        <CardHeader>
          <CardTitle>Tareas Pendientes</CardTitle>
          <CardDescription>
            Documentos que requieren tu atención
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PendingTasksList tasks={stats.pendingTasks} />
        </CardContent>
      </Card>

      {/* Timeline de eventos próximos */}
      <Card>
        <CardHeader>
          <CardTitle>Próximos Eventos</CardTitle>
        </CardHeader>
        <CardContent>
          <UpcomingEventsTimeline events={stats.upcomingEvents} />
        </CardContent>
      </Card>
    </div>
  );
}
```

**Backend:**
```typescript
// src/dashboard/dashboard.controller.ts
@Controller('dashboard')
export class DashboardController {
  @Get('stats')
  async getStats(@CurrentUser() user: User) {
    const [
      activeCases,
      pendingDocs,
      reviewsToday,
      upcomingHearings,
      casesByMonth,
      casesByType,
      pendingTasks,
      upcomingEvents,
    ] = await Promise.all([
      this.casesService.countActiveByUser(user.id),
      this.documentsService.countPendingReview(user.id),
      this.documentsService.countReviewsToday(user.id),
      this.timelineService.countUpcomingHearings(user.id),
      this.casesService.getCasesByMonth(user.id),
      this.casesService.getCasesByType(user.id),
      this.documentsService.getPendingTasks(user.id),
      this.timelineService.getUpcomingEvents(user.id, 7), // próximos 7 días
    ]);

    return {
      activeCases,
      pendingDocs,
      reviewsToday,
      upcomingHearings,
      casesByMonth,
      casesByType,
      pendingTasks,
      upcomingEvents,
    };
  }
}
```

**Archivos a crear:**
- `backend/src/dashboard/dashboard.module.ts` [CREAR]
- `backend/src/dashboard/dashboard.controller.ts` [CREAR]
- `backend/src/dashboard/dashboard.service.ts` [CREAR]
- `frontend/app/page.tsx` [REEMPLAZAR]
- `frontend/components/dashboard/StatsCard.tsx` [MODIFICAR]
- `frontend/components/dashboard/PendingTasksList.tsx` [CREAR]
- `frontend/components/dashboard/UpcomingEventsTimeline.tsx` [CREAR]

---

#### 2C.3 Notificaciones en Tiempo Real (WebSocket)

**Backend:**
```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

```typescript
// src/notifications/notifications.gateway.ts
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN,
  },
})
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  // Cuando documento es generado
  notifyDocumentGenerated(userId: string, document: any) {
    this.server.to(`user:${userId}`).emit('document:generated', {
      message: 'Tu documento ha sido generado',
      document,
      timestamp: new Date(),
    });
  }

  // Cuando alguien comenta en un caso
  notifyNewComment(caseId: string, comment: any) {
    this.server.to(`case:${caseId}`).emit('comment:new', {
      message: `Nuevo comentario en el caso`,
      comment,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('join:case')
  handleJoinCase(@MessageBody() caseId: string, @ConnectedSocket() client: Socket) {
    client.join(`case:${caseId}`);
    return { status: 'joined', caseId };
  }

  @SubscribeMessage('join:user')
  handleJoinUser(@MessageBody() userId: string, @ConnectedSocket() client: Socket) {
    client.join(`user:${userId}`);
    return { status: 'joined', userId };
  }
}
```

**Frontend:**
```typescript
// lib/socket.ts
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectSocket(userId: string) {
  if (socket) return socket;

  socket = io(process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', ''), {
    auth: {
      token: localStorage.getItem('access_token'),
    },
  });

  socket.on('connect', () => {
    console.log('Connected to WebSocket');
    socket?.emit('join:user', userId);
  });

  socket.on('document:generated', (data) => {
    toast.success(data.message);
    // Refresh documentos
  });

  socket.on('comment:new', (data) => {
    toast.info(data.message);
  });

  return socket;
}

// hooks/useSocket.ts
export function useSocket() {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const socket = connectSocket(user.id);

      return () => {
        socket.disconnect();
      };
    }
  }, [user]);
}
```

**Archivos a crear:**
- `backend/src/notifications/notifications.module.ts` [CREAR]
- `backend/src/notifications/notifications.gateway.ts` [CREAR]
- `frontend/lib/socket.ts` [CREAR]
- `frontend/hooks/useSocket.ts` [CREAR]
- `frontend/components/providers/Providers.tsx` [MODIFICAR - añadir socket]

---

#### 2C.4 Búsqueda Global Avanzada

**Backend:**
```typescript
// src/search/search.controller.ts
@Controller('search')
export class SearchController {
  @Get()
  async globalSearch(@Query('q') query: string, @CurrentUser() user: User) {
    const [cases, clients, documents, facts] = await Promise.all([
      this.casesService.search(query, user.id),
      this.clientsService.search(query, user.id),
      this.documentsService.search(query, user.id),
      this.factsService.search(query, user.id),
    ]);

    return {
      cases,
      clients,
      documents,
      facts,
      totalResults: cases.length + clients.length + documents.length + facts.length,
    };
  }
}

// src/cases/cases.service.ts
async search(query: string, userId: string) {
  return await this.prisma.case.findMany({
    where: {
      deletedAt: null,
      createdById: userId,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ],
    },
    select: {
      id: true,
      title: true,
      status: true,
      caseType: true,
    },
    take: 5,  // Máximo 5 resultados por categoría
  });
}
```

**Frontend:**
```typescript
// components/search/CommandPalette.tsx (mejorado)
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    if (search.length > 2) {
      const timer = setTimeout(async () => {
        const data = await searchApi.globalSearch(search);
        setResults(data);
      }, 300);  // Debounce 300ms

      return () => clearTimeout(timer);
    }
  }, [search]);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Buscar casos, clientes, documentos..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        {results && (
          <>
            {results.cases.length > 0 && (
              <CommandGroup heading="Casos">
                {results.cases.map(c => (
                  <CommandItem key={c.id} onSelect={() => router.push(`/cases/${c.id}`)}>
                    <FolderIcon className="mr-2" />
                    {c.title}
                    <Badge variant="outline" className="ml-auto">{c.status}</Badge>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.clients.length > 0 && (
              <CommandGroup heading="Clientes">
                {results.clients.map(c => (
                  <CommandItem key={c.id} onSelect={() => router.push(`/clients/${c.id}`)}>
                    <UserIcon className="mr-2" />
                    {c.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.documents.length > 0 && (
              <CommandGroup heading="Documentos">
                {results.documents.map(d => (
                  <CommandItem key={d.id} onSelect={() => router.push(`/cases/${d.caseId}/documents/${d.id}`)}>
                    <FileTextIcon className="mr-2" />
                    {d.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
```

**Archivos a crear:**
- `backend/src/search/search.module.ts` [CREAR]
- `backend/src/search/search.controller.ts` [CREAR]
- `backend/src/cases/cases.service.ts` [MODIFICAR - añadir search()]
- `backend/src/clients/clients.service.ts` [MODIFICAR - añadir search()]
- `frontend/lib/api/search.ts` [CREAR]
- `frontend/components/search/CommandPalette.tsx` [MODIFICAR]

---

### FASE 2D: INTEGRACIÓN IA REAL (2-3 semanas)
**Prioridad: P2 (Medio - para Fase 3)**

#### 2D.1 Servicio de Generación con Claude/OpenAI

**Backend:**
```bash
npm install @anthropic-ai/sdk
```

```typescript
// src/ai/ai.service.ts
@Injectable()
export class AiService {
  private anthropic: Anthropic;

  constructor(
    private casesService: CasesService,
    private factsService: FactsService,
    private documentsService: DocumentsService,
  ) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async generateDocumentDraft(documentId: string) {
    // 1. Obtener documento y caso
    const document = await this.documentsService.findOne(documentId);
    const caseData = await this.casesService.findOne(document.caseId);
    const facts = await this.factsService.findAll({ caseId: document.caseId });

    // 2. Construir prompt
    const prompt = this.buildPrompt(document.documentType, caseData, facts);

    // 3. Llamar a Claude
    const response = await this.anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 8000,
      temperature: 0.3,
      messages: [{
        role: 'user',
        content: prompt,
      }],
    });

    const content = response.content[0].text;

    // 4. Crear versión del documento
    const version = await this.documentsService.createVersion({
      documentId,
      versionNumber: document.versions.length + 1,
      fileUrl: await this.uploadToS3(content, documentId),  // TODO
      generatedBy: 'ai',
      stepName: 'redaccion_inicial',
      metadata: {
        ai: {
          model: 'claude-3-5-sonnet-20241022',
          prompt,
          contenido: content,
        },
        progress: {
          etapaActual: 'redaccion_inicial',
          porcentajeCompletitud: 29,
        },
      },
    });

    return version;
  }

  async generateSuggestions(documentVersionId: string) {
    const version = await this.documentVersionsService.findOne(documentVersionId);
    const document = await this.documentsService.findOne(version.documentId);

    const prompt = `
Analiza el siguiente documento legal y proporciona:
1. 3-5 advertencias sobre problemas legales
2. 3-5 sugerencias de mejora
3. Fundamentos jurídicos aplicables
4. Jurisprudencia relevante
5. Normativa aplicable

Documento:
${version.metadata.ai.contenido}

Responde en formato JSON estructurado.
`;

    const response = await this.anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const suggestions = JSON.parse(response.content[0].text);

    // Actualizar metadata de la versión
    await this.documentVersionsService.update(documentVersionId, {
      metadata: {
        ...version.metadata,
        suggestions,
      },
    });

    return suggestions;
  }

  private buildPrompt(documentType: string, caseData: any, facts: any[]) {
    const factsText = facts
      .filter(f => f.isRelevant)
      .map(f => `- ${f.content}`)
      .join('\n');

    return `
Eres un asistente legal experto en derecho colombiano.

Genera un ${documentType} completo y bien estructurado para el siguiente caso:

**Tipo de Caso:** ${caseData.caseType}
**Título:** ${caseData.title}
**Descripción:** ${caseData.description}

**Hechos Relevantes:**
${factsText}

**Contexto Adicional:**
${JSON.stringify(caseData.contextJson, null, 2)}

Genera un documento legal profesional, citando normativa y jurisprudencia aplicable.
Estructura clara con secciones: Hechos, Pretensiones, Fundamentos de Derecho, Peticiones.
`;
  }
}
```

**Archivos a crear:**
- `backend/.env` [MODIFICAR - añadir ANTHROPIC_API_KEY]
- `backend/src/ai/ai.module.ts` [CREAR]
- `backend/src/ai/ai.service.ts` [CREAR]
- `backend/src/ai/ai.controller.ts` [CREAR]

**Endpoints nuevos:**
- `POST /ai/generate-document/:documentId` - Generar borrador
- `POST /ai/generate-suggestions/:versionId` - Generar sugerencias
- `POST /ai/extract-facts/:caseId` - Extraer facts de archivos

---

#### 2D.2 Integración con n8n (Automatización)

**n8n Workflow:**
```
Trigger: Webhook (file.uploaded)
    │
    └─ IF fileType === "pdf"
        │
        ├─ OCR Extraction (Google Vision / Tesseract)
        │   └─ Extraer texto del PDF
        │
        ├─ AI Analysis (Claude API)
        │   └─ Analizar texto y extraer:
        │       - Hechos (facts)
        │       - Fechas importantes
        │       - Partes involucradas
        │       - Pretensiones
        │
        └─ Callback a WAIAS
            └─ POST /api/v1/facts/batch
                {
                  caseId: "...",
                  facts: [
                    {content: "...", type: "hecho", order: 1},
                    {content: "...", type: "fecha", order: 2},
                  ]
                }
```

**Backend endpoint:**
```typescript
// src/facts/facts.controller.ts
@Post('batch')
async createBatch(@Body() dto: CreateFactsBatchDto) {
  const facts = await Promise.all(
    dto.facts.map((fact, index) =>
      this.factsService.create({
        ...fact,
        caseId: dto.caseId,
        order: index + 1,
      })
    )
  );

  return {
    success: true,
    created: facts.length,
    facts,
  };
}
```

**Archivos a modificar:**
- `backend/src/facts/facts.controller.ts` [AÑADIR endpoint batch]
- `backend/src/facts/dto/create-facts-batch.dto.ts` [CREAR]

---

### FASE 2E: PERFORMANCE Y SEGURIDAD (1 semana)
**Prioridad: P2 (Medio)**

#### 2E.1 Rate Limiting

**Backend:**
```bash
npm install @nestjs/throttler
```

```typescript
// app.module.ts
@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000,   // 60 segundos
      limit: 100,   // 100 requests
    }]),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})

// Para endpoints específicos:
@Controller('auth')
export class AuthController {
  @Throttle({ default: { limit: 5, ttl: 60000 } })  // 5 requests/min
  @Post('login')
  async login(@Body() dto: LoginDto) {
    // ...
  }
}
```

**Archivos a modificar:**
- `backend/package.json` [AÑADIR @nestjs/throttler]
- `backend/src/app.module.ts` [MODIFICAR - ThrottlerModule]
- `backend/src/auth/auth.controller.ts` [AÑADIR @Throttle]

---

#### 2E.2 Validación de Contraseñas Fuertes

**Backend:**
```typescript
// src/auth/dto/register.dto.ts
export class RegisterDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsEmail()
  email: string;

  @IsStrongPassword({
    minLength: 10,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  }, {
    message: 'La contraseña debe tener al menos 10 caracteres, una mayúscula, una minúscula, un número y un símbolo',
  })
  password: string;

  @IsIn(['admin', 'abogada', 'asistente'])
  role: string;
}
```

**Frontend:**
```typescript
// components/auth/RegisterForm.tsx
const passwordSchema = z.string()
  .min(10, 'Mínimo 10 caracteres')
  .regex(/[a-z]/, 'Debe contener minúsculas')
  .regex(/[A-Z]/, 'Debe contener mayúsculas')
  .regex(/[0-9]/, 'Debe contener números')
  .regex(/[^a-zA-Z0-9]/, 'Debe contener símbolos');

// Mostrar feedback visual:
<PasswordStrengthMeter password={password} />
```

**Archivos a modificar:**
- `backend/src/auth/dto/register.dto.ts` [MODIFICAR]
- `frontend/components/auth/RegisterForm.tsx` [MODIFICAR]
- `frontend/components/auth/PasswordStrengthMeter.tsx` [CREAR]

---

#### 2E.3 HTTPS y Cookies Seguras

**Backend:**
```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Helmet para headers de seguridad
  app.use(helmet());

  // Cookie session en lugar de localStorage
  app.use(
    cookieSession({
      name: 'waias_session',
      keys: [process.env.COOKIE_SECRET],
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',  // Solo HTTPS
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 días
    })
  );

  // CSRF protection
  app.use(csurf());

  await app.listen(3000);
}
```

**Frontend:**
```typescript
// lib/api/client.ts
apiClient.defaults.withCredentials = true;  // Enviar cookies

// No más localStorage para tokens
// Las cookies httpOnly son automáticas
```

**Archivos a modificar:**
- `backend/package.json` [AÑADIR helmet, cookie-session, csurf]
- `backend/src/main.ts` [MODIFICAR]
- `frontend/lib/api/client.ts` [MODIFICAR]
- `frontend/lib/api/auth.ts` [MODIFICAR - eliminar localStorage]

---

### FASE 3: TESTING Y DEPLOYMENT (2-3 semanas)
**Prioridad: P3 (Bajo - futuro)**

#### 3.1 Unit Tests (Backend)

```bash
npm install --save-dev jest @nestjs/testing supertest
```

```typescript
// src/cases/cases.service.spec.ts
describe('CasesService', () => {
  let service: CasesService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CasesService,
        {
          provide: PrismaService,
          useValue: {
            case: {
              findMany: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<CasesService>(CasesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should create a case', async () => {
    const dto = {
      clientId: 'client-uuid',
      createdById: 'user-uuid',
      caseType: 'tutela',
      status: 'intake',
      title: 'Test Case',
      description: 'Test',
    };

    jest.spyOn(prisma.case, 'create').mockResolvedValue({
      id: 'case-uuid',
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.create(dto);
    expect(result.id).toBe('case-uuid');
  });
});
```

#### 3.2 E2E Tests (Frontend)

```bash
npm install --save-dev @playwright/test
```

```typescript
// e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test('should login successfully', async ({ page }) => {
  await page.goto('http://localhost:3001/auth/login');

  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'Password123!');
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL('http://localhost:3001/');
  await expect(page.locator('text=Dashboard')).toBeVisible();
});
```

#### 3.3 Docker Setup

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: waias_db
      POSTGRES_USER: waias
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://waias:${DB_PASSWORD}@postgres:5432/waias_db
      JWT_SECRET: ${JWT_SECRET}
      AWS_ACCESS_KEY_ID: ${AWS_ACCESS_KEY_ID}
      AWS_SECRET_ACCESS_KEY: ${AWS_SECRET_ACCESS_KEY}
    depends_on:
      - postgres

  frontend:
    build: ./frontend
    ports:
      - "3001:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://backend:3000/api/v1

volumes:
  postgres_data:
```

---

## RESUMEN DE PRIORIDADES

### P0 - CRÍTICO (Hacer YA)
- ✅ JWT Guards globales
- ✅ RBAC básico
- ✅ Validación de ownership

### P1 - ALTO (Próximas 2 semanas)
- ✅ Optimizar queries
- ✅ Índices DB
- ✅ Soft deletes
- ✅ Auditoría
- ✅ Wizard de creación
- ✅ Dashboard inteligente

### P2 - MEDIO (Próximas 4 semanas)
- ✅ Rate limiting
- ✅ Contraseñas fuertes
- ✅ HTTPS/Cookies
- ✅ Integración IA real
- ✅ WebSocket notificaciones
- ✅ Búsqueda global

### P3 - BAJO (Futuro)
- ✅ Unit tests
- ✅ E2E tests
- ✅ Docker setup
- ✅ CI/CD pipeline

---

## MÉTRICAS DE ÉXITO

**Seguridad:**
- [ ] 100% de endpoints protegidos con JWT
- [ ] RBAC implementado en todos los recursos sensibles
- [ ] 0 vulnerabilidades críticas en npm audit

**Performance:**
- [ ] Queries de listado <200ms
- [ ] Dashboard carga en <1s
- [ ] Upload a S3 con progress tracking

**UX:**
- [ ] Wizard de creación reduce tiempo 50%
- [ ] Dashboard muestra insights accionables
- [ ] Notificaciones en tiempo real funcionando

**Datos:**
- [ ] Soft deletes en todas las entidades críticas
- [ ] Auditoría completa de cambios
- [ ] 0 N+1 queries en endpoints principales

---

**Última actualización:** 2025-11-27
**Versión:** 1.0
**Autor:** Claude (Anthropic)
**Cliente:** Insighty - WAIAS Platform
