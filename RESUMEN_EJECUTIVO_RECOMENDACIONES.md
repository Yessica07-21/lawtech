# RESUMEN EJECUTIVO - RECOMENDACIONES WAIAS

**Fecha:** 2025-11-27
**Estado del Proyecto:** 65-70% madurez
**Fase Actual:** Fase 1 completada - Sistema de documentos funcional

---

## 📊 ESTADO ACTUAL

### Fortalezas
✅ **Arquitectura sólida:** NestJS + Prisma + Next.js 16
✅ **Type-safety completo:** TypeScript strict en frontend y backend
✅ **UI moderna:** Radix UI + Tailwind CSS + React 19
✅ **CRUD completo:** 9 módulos funcionales (Users, Cases, Documents, etc.)
✅ **Upload a S3:** Con webhooks a n8n
✅ **Documentos versioning:** Sistema de 7 etapas implementado

### Gaps Críticos
🔴 **Endpoints desprotegidos:** Sin JWT Guards globales
🔴 **Sin RBAC:** Cualquier usuario puede modificar cualquier recurso
🔴 **Sin validación ownership:** No verifica permisos de usuario
🔴 **Error handling básico:** Frontend no diferencia tipos de error

### Gaps Importantes
🟡 **N+1 queries:** Listados con include traen TODO
🟡 **Sin auditoría:** No se registran cambios
🟡 **Sin soft deletes:** DELETE permanente
🟡 **IA simulada:** Metadata de prueba, no genera realmente

---

## 🎯 TOP 10 RECOMENDACIONES PRIORITARIAS

### 1. Implementar JWT Guards Globales (P0 - CRÍTICO)
**Impacto:** Alto | **Esfuerzo:** Bajo (4-6 horas)

**Problema:**
```typescript
// Actual: Endpoints sin protección
@Get()
async findAll() { ... }  // ❌ Cualquiera accede
```

**Solución:**
```typescript
// Aplicar guard global en app.module.ts
@Module({
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard }
  ]
})

// Marcar endpoints públicos
@Public()
@Post('login')
async login() { ... }
```

**Archivos:**
- `backend/src/common/guards/jwt-auth.guard.ts` [CREAR]
- `backend/src/app.module.ts` [MODIFICAR]

---

### 2. Implementar RBAC (P0 - CRÍTICO)
**Impacto:** Alto | **Esfuerzo:** Medio (1-2 días)

**Problema:**
```typescript
// Actual: Sin validación de roles
// Asistente puede eliminar casos ❌
```

**Solución:**
```typescript
@RequireRole('admin', 'abogada')
@Delete(':id')
async remove(@Param('id') id: string) { ... }
```

**Roles:**
- `admin` → Acceso total
- `abogada` → CRUD casos/documentos
- `asistente` → Solo lectura + notas/facts

**Archivos:**
- `backend/src/common/guards/roles.guard.ts` [CREAR]
- Controladores: Cases, Documents, Users [MODIFICAR]

---

### 3. Validar Ownership de Recursos (P0 - CRÍTICO)
**Impacto:** Alto | **Esfuerzo:** Medio (1 día)

**Problema:**
```typescript
// Usuario A puede editar casos de Usuario B ❌
```

**Solución:**
```typescript
async update(id: string, dto: UpdateCaseDto, userId: string) {
  const caseRecord = await this.findOne(id);

  if (caseRecord.createdById !== userId && !isAdmin(user)) {
    throw new ForbiddenException('Sin permisos');
  }

  return this.prisma.case.update({...});
}
```

**Servicios a modificar:**
- CasesService, DocumentsService, NotesService, CaseFilesService

---

### 4. Mejorar Error Handling Frontend (P0 - CRÍTICO)
**Impacto:** Medio | **Esfuerzo:** Bajo (2-3 horas)

**Problema:**
```typescript
// Actual: Error genérico
catch (error) {
  toast.error(error.message);  // ❌
}
```

**Solución:**
```typescript
// Interceptor diferencia por status code
apiClient.interceptors.response.use(null, (error) => {
  switch (error.response?.status) {
    case 400: toast.error('Datos inválidos'); break;
    case 401: logout(); break;
    case 403: toast.error('Sin permisos'); break;
    case 404: toast.error('No encontrado'); break;
    case 500: toast.error('Error del servidor'); break;
  }
});
```

**Archivo:**
- `frontend/lib/api/client.ts` [MODIFICAR]

---

### 5. Optimizar Queries con Prisma Select (P1 - ALTO)
**Impacto:** Alto | **Esfuerzo:** Medio (1 día)

**Problema:**
```typescript
// Actual: 100+ queries para 10 casos
return await this.prisma.case.findMany({
  include: {
    client: true,
    documents: { include: { versions: true } },
    caseFiles: true,
    facts: true,
  }
});  // ❌ N+1 problem
```

**Solución:**
```typescript
// Solo lo necesario: 1-2 queries
return await this.prisma.case.findMany({
  select: {
    id: true,
    title: true,
    status: true,
    client: { select: { id: true, name: true } },
    _count: { select: { documents: true } }
  }
});
```

**Servicios:**
- CasesService.findAll(), DocumentsService.findAll()

**Impacto:**
- **Antes:** 100+ queries
- **Después:** <5 queries
- **Reducción:** 95%

---

### 6. Añadir Índices a la DB (P1 - ALTO)
**Impacto:** Alto | **Esfuerzo:** Bajo (1 hora)

**Solución:**
```prisma
model Case {
  @@index([createdAt(sort: Desc)])      // Ordenar recientes
  @@index([status, createdAt])          // Filtrar + ordenar
  @@index([createdById, createdAt])     // Por usuario
}
```

**Comando:**
```bash
npx prisma migrate dev --name add-indexes
```

**Impacto:**
- Queries de listado 3-5x más rápidas

---

### 7. Implementar Soft Deletes (P1 - ALTO)
**Impacto:** Medio | **Esfuerzo:** Medio (1 día)

**Problema:**
```typescript
// DELETE permanente - sin recuperación ❌
await this.prisma.case.delete({ where: { id } });
```

**Solución:**
```prisma
model Case {
  deletedAt DateTime? @map("deleted_at")
  @@index([deletedAt])
}
```

```typescript
async remove(id: string) {
  return await this.prisma.case.update({
    where: { id },
    data: { deletedAt: new Date() }  // Soft delete
  });
}
```

**Modelos:** Case, Document, Client

---

### 8. Añadir Auditoría de Cambios (P1 - ALTO)
**Impacto:** Medio | **Esfuerzo:** Alto (2 días)

**Solución:**
```prisma
model AuditLog {
  id: UUID
  userId: UUID
  action: String  // "create" | "update" | "delete"
  entityType: String  // "case" | "document"
  entityId: UUID
  changes: JSON  // {campo: {old, new}}
  createdAt: DateTime
}
```

**Interceptor:**
```typescript
@Injectable()
export class AuditInterceptor {
  async intercept(context, next) {
    const result = await next.handle();

    if (['POST', 'PATCH', 'DELETE'].includes(method)) {
      await this.auditService.log({...});
    }

    return result;
  }
}
```

**Beneficio:**
- Ver quién cambió qué y cuándo
- Recuperar estados anteriores

---

### 9. Wizard de Creación de Casos (P1 - ALTO)
**Impacto:** Alto (UX) | **Esfuerzo:** Alto (3-4 días)

**Problema:**
- Crear caso, subir archivos, crear documento = 3 flujos separados

**Solución:**
```
Wizard 5 pasos:
1. Datos del Cliente + Caso
2. Subir Archivos
3. Extraer Hechos (IA)
4. Revisar y Editar Hechos
5. Generar Documento
```

**Archivos:**
- `frontend/app/cases/new/page.tsx` [REEMPLAZAR]
- `frontend/components/cases/wizard/*` [CREAR]

**Beneficio:**
- Reducir tiempo de creación 50%
- Experiencia guiada

---

### 10. Dashboard Inteligente (P1 - ALTO)
**Impacto:** Alto (UX) | **Esfuerzo:** Medio (2 días)

**Actual:**
- Solo listado de casos

**Propuesta:**
```
Dashboard debe mostrar:
- Stats cards (casos activos, pendientes revisión)
- Gráfico de casos por mes
- Distribución por tipo
- Tareas pendientes
- Próximos eventos
```

**Archivos:**
- `backend/src/dashboard/dashboard.controller.ts` [CREAR]
- `frontend/app/page.tsx` [REEMPLAZAR]

---

## 📅 ROADMAP RECOMENDADO

### SEMANA 1-2: Seguridad (P0)
- [ ] JWT Guards globales
- [ ] RBAC básico
- [ ] Validación ownership
- [ ] Error handling frontend

**Resultado:** Aplicación segura

---

### SEMANA 3-4: Optimización de Datos (P1)
- [ ] Optimizar queries (select)
- [ ] Añadir índices DB
- [ ] Soft deletes
- [ ] Auditoría de cambios

**Resultado:** Performance mejorada 3-5x

---

### SEMANA 5-6: Mejoras UX (P1)
- [ ] Wizard de creación
- [ ] Dashboard inteligente
- [ ] Búsqueda global
- [ ] Notificaciones en tiempo real (WebSocket)

**Resultado:** UX profesional

---

### SEMANA 7-9: Integración IA (P2)
- [ ] Servicio de generación con Claude
- [ ] Extracción de hechos automática
- [ ] Sugerencias de mejora
- [ ] Integración n8n workflows

**Resultado:** IA funcional

---

### SEMANA 10+: Testing y Deployment (P3)
- [ ] Unit tests backend
- [ ] E2E tests frontend
- [ ] Docker setup
- [ ] CI/CD pipeline

**Resultado:** Listo para producción

---

## 🎯 QUICK WINS (1-2 días)

Si tienes poco tiempo, empieza por:

1. **JWT Guards** (4 horas)
2. **Error Handling** (2 horas)
3. **Prisma Select** (4 horas)
4. **Índices DB** (1 hora)

**Total:** ~1-2 días de trabajo
**Impacto:** Seguridad + Performance 3x

---

## 📈 MÉTRICAS DE ÉXITO

**Seguridad:**
- ✅ 100% endpoints protegidos
- ✅ RBAC en recursos sensibles
- ✅ 0 vulnerabilidades npm audit

**Performance:**
- ✅ Queries <200ms
- ✅ Dashboard <1s
- ✅ 95% menos queries

**UX:**
- ✅ Wizard reduce tiempo 50%
- ✅ Dashboard con insights
- ✅ Notificaciones real-time

**Datos:**
- ✅ Soft deletes activos
- ✅ Auditoría completa
- ✅ 0 N+1 queries

---

## 💰 ESTIMACIÓN DE ESFUERZO

| Fase | Esfuerzo | Impacto | ROI |
|------|----------|---------|-----|
| Seguridad (P0) | 1-2 sem | Alto | 🟢 Alto |
| Optimización (P1) | 1-2 sem | Alto | 🟢 Alto |
| UX (P1) | 1-2 sem | Medio | 🟡 Medio |
| IA (P2) | 2-3 sem | Alto | 🟡 Medio |
| Testing (P3) | 2-3 sem | Bajo | 🔴 Bajo |

**Total estimado:** 8-12 semanas para completar todo
**Quick wins:** 1-2 días para mejoras críticas

---

## 🚀 SIGUIENTE PASO INMEDIATO

**Acción recomendada:**

1. Revisar este plan con el equipo
2. Priorizar según urgencia del negocio
3. Empezar por **Seguridad (P0)**
4. Iterar cada 2 semanas

**Primera tarea:**
```bash
# Implementar JWT Guards globales
cd backend
# Crear guard, aplicar globalmente, marcar @Public()
# ~4 horas de trabajo
```

---

**Contacto para dudas:** Claude (Anthropic)
**Documentación completa:** Ver `PLAN_MEJORA_UX_DATOS.md`
