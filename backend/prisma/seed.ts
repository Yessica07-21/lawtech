import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log('🌱 Iniciando seeding de la base de datos...\n');

  // Hash para las contraseñas (password: "insighty2025")
  const passwordHash = await bcrypt.hash('insighty2025', 10);

  // 1. Crear usuarios
  console.log('👤 Creando usuarios...');

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@insighty.com' },
    update: {},
    create: {
      name: 'Administrador Principal',
      email: 'admin@insighty.com',
      password: passwordHash,
      role: 'admin',
    },
  });

  const lawyerUser1 = await prisma.user.upsert({
    where: { email: 'maria.gonzalez@insighty.com' },
    update: {},
    create: {
      name: 'María González',
      email: 'maria.gonzalez@insighty.com',
      password: passwordHash,
      role: 'abogada',
    },
  });

  const lawyerUser2 = await prisma.user.upsert({
    where: { email: 'carlos.rodriguez@insighty.com' },
    update: {},
    create: {
      name: 'Carlos Rodríguez',
      email: 'carlos.rodriguez@insighty.com',
      password: passwordHash,
      role: 'abogada',
    },
  });

  const assistantUser = await prisma.user.upsert({
    where: { email: 'sofia.martinez@insighty.com' },
    update: {},
    create: {
      name: 'Sofía Martínez',
      email: 'sofia.martinez@insighty.com',
      password: passwordHash,
      role: 'asistente',
    },
  });

  console.log(`✅ Creados 4 usuarios: Admin, 2 Abogadas, 1 Asistente\n`);

  // 2. Crear clientes
  console.log('🧑‍💼 Creando clientes...');

  const client1 = await prisma.client.create({
    data: {
      name: 'Juan Pérez Sánchez',
      documentId: 'CC 1023456789',
      email: 'juan.perez@email.com',
      phone: '+57 310 123 4567',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'Ana María López',
      documentId: 'CC 52987654',
      email: 'ana.lopez@email.com',
      phone: '+57 320 987 6543',
    },
  });

  const client3 = await prisma.client.create({
    data: {
      name: 'Roberto García Martínez',
      documentId: 'CE 123456',
      email: 'roberto.garcia@email.com',
      phone: '+57 315 456 7890',
    },
  });

  const client4 = await prisma.client.create({
    data: {
      name: 'Empresa ABC S.A.S.',
      documentId: 'NIT 900123456-7',
      email: 'legal@empresaabc.com',
      phone: '+57 601 234 5678',
    },
  });

  const client5 = await prisma.client.create({
    data: {
      name: 'Patricia Hernández',
      documentId: 'CC 39876543',
      email: 'patricia.h@email.com',
      phone: '+57 318 234 5678',
    },
  });

  const client6 = await prisma.client.create({
    data: {
      name: 'Diego Morales Castro',
      documentId: 'CC 1098765432',
      email: 'diego.morales@email.com',
      phone: '+57 312 876 5432',
    },
  });

  const client7 = await prisma.client.create({
    data: {
      name: 'Fundación Esperanza',
      documentId: 'NIT 800987654-3',
      email: 'contacto@fundacionesperanza.org',
      phone: '+57 601 345 6789',
    },
  });

  const client8 = await prisma.client.create({
    data: {
      name: 'Comercializadora El Sol Ltda.',
      documentId: 'NIT 890234567-8',
      email: 'juridica@elsol.com.co',
      phone: '+57 602 456 7890',
    },
  });

  console.log(`✅ Creados 8 clientes\n`);

  // 3. Crear casos
  console.log('📂 Creando casos...');

  // Caso 1: Tutela en proceso
  const case1 = await prisma.case.create({
    data: {
      title: 'Tutela por vulneración del derecho a la salud',
      description:
        'Acción de tutela interpuesta contra EPS Salud Total por negación de procedimiento médico urgente. El paciente requiere cirugía de columna que ha sido negada en múltiples ocasiones.',
      caseType: 'tutela',
      status: 'en_proceso',
      clientId: client1.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'alta',
        dueDate: '2025-12-15',
        assignedTo: lawyerUser1.name,
      },
    },
  });

  // Caso 2: Derecho de petición completado
  const case2 = await prisma.case.create({
    data: {
      title: 'Derecho de petición - Información laboral',
      description:
        'Solicitud de información relacionada con historia laboral y aportes a seguridad social. El cliente requiere certificación de tiempos de servicio para proceso pensional.',
      caseType: 'derecho_peticion',
      status: 'cerrado',
      clientId: client2.id,
      createdById: lawyerUser2.id,
      contextJson: {
        priority: 'media',
        dueDate: '2025-11-20',
        assignedTo: lawyerUser2.name,
      },
    },
  });

  // Caso 3: Acción popular en inicio
  const case3 = await prisma.case.create({
    data: {
      title: 'Acción popular - Contaminación ambiental',
      description:
        'Acción popular contra empresa manufacturera por vertimiento de residuos industriales en fuente hídrica que abastece a la comunidad. Afectación a derechos colectivos al ambiente sano.',
      caseType: 'accion_popular',
      status: 'intake',
      clientId: client3.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'alta',
        dueDate: '2026-01-30',
        assignedTo: lawyerUser1.name,
      },
    },
  });

  // Caso 4: Caso general en revisión
  const case4 = await prisma.case.create({
    data: {
      title: 'Revisión contractual - Contrato de arrendamiento',
      description:
        'Análisis y revisión de contrato de arrendamiento comercial. El cliente requiere asesoría sobre cláusulas abusivas y opciones de terminación anticipada.',
      caseType: 'otros',
      status: 'en_revision',
      clientId: client4.id,
      createdById: assistantUser.id,
      contextJson: {
        priority: 'baja',
        dueDate: '2025-12-10',
        assignedTo: lawyerUser2.name,
      },
    },
  });

  // Caso 5: Tutela alta prioridad
  const case5 = await prisma.case.create({
    data: {
      title: 'Tutela urgente - Derecho a la vida digna',
      description:
        'Acción de tutela urgente para protección del derecho fundamental a la vida digna de adulto mayor en situación de abandono. Requiere medida cautelar inmediata.',
      caseType: 'tutela',
      status: 'en_proceso',
      clientId: client1.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'urgente',
        dueDate: '2025-12-05',
        assignedTo: lawyerUser1.name,
        medidaCautelar: true,
      },
    },
  });

  // Caso 6: Derecho de petición en proceso
  const case6 = await prisma.case.create({
    data: {
      title: 'Derecho de petición - Acceso a información pública',
      description:
        'Solicitud de información sobre contrataciones públicas realizadas por la Alcaldía Municipal. El cliente es periodista investigativo.',
      caseType: 'derecho_peticion',
      status: 'en_proceso',
      clientId: client5.id,
      createdById: assistantUser.id,
      contextJson: {
        priority: 'media',
        dueDate: '2025-12-20',
        assignedTo: lawyerUser2.name,
      },
    },
  });

  // Caso 7: Tutela cerrada
  const case7 = await prisma.case.create({
    data: {
      title: 'Tutela - Derecho fundamental al trabajo',
      description:
        'Protección del derecho al trabajo de mujer embarazada despedida sin justa causa. Caso resuelto favorablemente con reintegro.',
      caseType: 'tutela',
      status: 'cerrado',
      clientId: client5.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'alta',
        dueDate: '2025-10-30',
        assignedTo: lawyerUser1.name,
        resultado: 'Favorable - Reintegro ordenado',
      },
    },
  });

  // Caso 8: Acción de cumplimiento
  const case8 = await prisma.case.create({
    data: {
      title: 'Acción de cumplimiento - Implementación de normas ambientales',
      description:
        'Acción de cumplimiento contra autoridad ambiental por incumplimiento en la implementación de normativa de protección de páramos.',
      caseType: 'otros',
      status: 'en_proceso',
      clientId: client7.id,
      createdById: lawyerUser2.id,
      contextJson: {
        priority: 'alta',
        dueDate: '2026-02-15',
        assignedTo: lawyerUser2.name,
        subcategoria: 'accion_cumplimiento',
      },
    },
  });

  // Caso 9: Consulta legal básica
  const case9 = await prisma.case.create({
    data: {
      title: 'Consulta - Constitución de sociedad comercial',
      description:
        'Asesoría sobre trámites y requisitos para constitución de SAS. Cliente requiere orientación inicial.',
      caseType: 'otros',
      status: 'intake',
      clientId: client6.id,
      createdById: assistantUser.id,
      contextJson: {
        priority: 'baja',
        dueDate: '2025-12-30',
        assignedTo: assistantUser.name,
        subcategoria: 'consulta',
      },
    },
  });

  // Caso 10: Derecho de petición urgente
  const case10 = await prisma.case.create({
    data: {
      title: 'Derecho de petición urgente - Pensión de vejez',
      description:
        'Solicitud urgente de reconocimiento y pago de pensión de vejez. Cliente cumple requisitos pero Colpensiones no ha dado respuesta en 6 meses.',
      caseType: 'derecho_peticion',
      status: 'en_proceso',
      clientId: client6.id,
      createdById: lawyerUser2.id,
      contextJson: {
        priority: 'urgente',
        dueDate: '2025-12-08',
        assignedTo: lawyerUser2.name,
      },
    },
  });

  // Caso 11: Contrato comercial
  const case11 = await prisma.case.create({
    data: {
      title: 'Revisión - Contrato de distribución comercial',
      description:
        'Análisis de contrato de distribución exclusiva de productos. Cliente requiere asesoría sobre cláusulas de exclusividad y territorio.',
      caseType: 'otros',
      status: 'en_revision',
      clientId: client8.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'media',
        dueDate: '2025-12-18',
        assignedTo: lawyerUser1.name,
        subcategoria: 'contratos',
      },
    },
  });

  // Caso 12: Habeas data
  const case12 = await prisma.case.create({
    data: {
      title: 'Habeas data - Rectificación de datos en centrales de riesgo',
      description:
        'Solicitud de rectificación de información negativa en centrales de riesgo. Deuda ya fue cancelada pero no actualizada.',
      caseType: 'otros',
      status: 'en_proceso',
      clientId: client3.id,
      createdById: assistantUser.id,
      contextJson: {
        priority: 'media',
        dueDate: '2025-12-25',
        assignedTo: lawyerUser2.name,
        subcategoria: 'habeas_data',
      },
    },
  });

  // Caso 13: Acción popular en revisión
  const case13 = await prisma.case.create({
    data: {
      title: 'Acción popular - Espacio público',
      description:
        'Protección del espacio público afectado por construcciones ilegales en zona residencial. Acción presentada por junta de vecinos.',
      caseType: 'accion_popular',
      status: 'en_revision',
      clientId: client7.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'media',
        dueDate: '2026-01-15',
        assignedTo: lawyerUser1.name,
      },
    },
  });

  // Caso 14: Tutela educación
  const case14 = await prisma.case.create({
    data: {
      title: 'Tutela - Derecho a la educación de menor con discapacidad',
      description:
        'Acción de tutela para garantizar acceso a educación inclusiva de menor con discapacidad cognitiva. Institución educativa se niega a realizar ajustes razonables.',
      caseType: 'tutela',
      status: 'intake',
      clientId: client2.id,
      createdById: lawyerUser1.id,
      contextJson: {
        priority: 'alta',
        dueDate: '2025-12-12',
        assignedTo: lawyerUser1.name,
      },
    },
  });

  // Caso 15: Derecho de petición resuelto
  const case15 = await prisma.case.create({
    data: {
      title: 'Derecho de petición - Devolución de saldos',
      description:
        'Solicitud de devolución de saldos a favor en facturación de servicios públicos. Caso resuelto con reembolso.',
      caseType: 'derecho_peticion',
      status: 'cerrado',
      clientId: client4.id,
      createdById: assistantUser.id,
      contextJson: {
        priority: 'baja',
        dueDate: '2025-11-15',
        assignedTo: assistantUser.name,
        resultado: 'Favorable - Reembolso realizado',
      },
    },
  });

  console.log(`✅ Creados 15 casos con diferentes tipos y estados\n`);

  // 4. Crear Facts (Hechos) para los casos
  console.log('📝 Creando hechos (facts) para los casos...');

  // Facts para Caso 1 (Tutela salud)
  await prisma.fact.createMany({
    data: [
      {
        caseId: case1.id,
        content:
          'El paciente Juan Pérez fue diagnosticado con hernia discal L4-L5 el 15 de agosto de 2025',
        type: 'fecha',
        isRelevant: true,
        order: 1,
      },
      {
        caseId: case1.id,
        content:
          'La EPS Salud Total negó el procedimiento quirúrgico mediante resolución No. 2024-456',
        type: 'hecho',
        isRelevant: true,
        order: 2,
      },
      {
        caseId: case1.id,
        content:
          'Se solicitó procedimiento de cirugía de columna mediante orden médica del Dr. Roberto Gómez',
        type: 'pretension',
        isRelevant: true,
        order: 3,
      },
      {
        caseId: case1.id,
        content:
          'El paciente presenta dolor crónico invalidante que le impide trabajar',
        type: 'contexto',
        isRelevant: true,
        order: 4,
      },
      {
        caseId: case1.id,
        content: 'Demandante: Juan Pérez Sánchez, CC 1023456789',
        type: 'nombre',
        isRelevant: true,
        order: 5,
      },
      {
        caseId: case1.id,
        content: 'Demandado: EPS Salud Total S.A.',
        type: 'nombre',
        isRelevant: true,
        order: 6,
      },
    ],
  });

  // Facts para Caso 3 (Acción popular)
  await prisma.fact.createMany({
    data: [
      {
        caseId: case3.id,
        content:
          'Desde enero de 2025 se evidencian vertimientos constantes en la quebrada El Bosque',
        type: 'fecha',
        isRelevant: true,
        order: 1,
      },
      {
        caseId: case3.id,
        content:
          'La empresa Manufacturas XYZ S.A.S. realiza vertimientos sin tratamiento previo',
        type: 'hecho',
        isRelevant: true,
        order: 2,
      },
      {
        caseId: case3.id,
        content:
          'Se solicita el cese inmediato de vertimientos y la remediación ambiental',
        type: 'pretension',
        isRelevant: true,
        order: 3,
      },
      {
        caseId: case3.id,
        content: 'La comunidad de 500 familias se abastece de esta fuente hídrica',
        type: 'contexto',
        isRelevant: true,
        order: 4,
      },
    ],
  });

  // Facts para Caso 5 (Tutela urgente vida digna)
  await prisma.fact.createMany({
    data: [
      {
        caseId: case5.id,
        content:
          'Adulto mayor de 85 años en situación de abandono familiar desde octubre 2025',
        type: 'fecha',
        isRelevant: true,
        order: 1,
      },
      {
        caseId: case5.id,
        content: 'El paciente requiere atención médica y cuidados permanentes',
        type: 'hecho',
        isRelevant: true,
        order: 2,
      },
      {
        caseId: case5.id,
        content:
          'Se solicita medida cautelar de protección inmediata y asignación a hogar geriátrico',
        type: 'pretension',
        isRelevant: true,
        order: 3,
      },
    ],
  });

  // Facts para Caso 7 (Tutela trabajo mujer embarazada)
  await prisma.fact.createMany({
    data: [
      {
        caseId: case7.id,
        content:
          'Trabajadora despedida el 15 de septiembre de 2025 con 4 meses de embarazo',
        type: 'fecha',
        isRelevant: true,
        order: 1,
      },
      {
        caseId: case7.id,
        content: 'La empresa no solicitó permiso del Ministerio del Trabajo',
        type: 'hecho',
        isRelevant: true,
        order: 2,
      },
      {
        caseId: case7.id,
        content: 'Se ordenó el reintegro laboral inmediato',
        type: 'pretension',
        isRelevant: true,
        order: 3,
      },
      {
        caseId: case7.id,
        content: 'Sentencia favorable T-125/2025',
        type: 'contexto',
        isRelevant: true,
        order: 4,
      },
    ],
  });

  // Facts para Caso 10 (Pensión)
  await prisma.fact.createMany({
    data: [
      {
        caseId: case10.id,
        content:
          'Solicitud de pensión radicada ante Colpensiones el 15 de mayo de 2025',
        type: 'fecha',
        isRelevant: true,
        order: 1,
      },
      {
        caseId: case10.id,
        content:
          'Cliente cumple requisitos: 62 años de edad y 1.350 semanas cotizadas',
        type: 'hecho',
        isRelevant: true,
        order: 2,
      },
      {
        caseId: case10.id,
        content:
          'Se solicita pronunciamiento inmediato sobre reconocimiento pensional',
        type: 'pretension',
        isRelevant: true,
        order: 3,
      },
    ],
  });

  console.log(`✅ Creados hechos para 5 casos\n`);

  // 5. Crear CaseFiles (Archivos de casos)
  console.log('📎 Creando archivos asociados a casos...');

  await prisma.caseFile.createMany({
    data: [
      // Archivos para Caso 1 (Tutela salud)
      {
        caseId: case1.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso1-orden-medica.pdf',
        originalName: 'orden_medica_dr_gomez.pdf',
        metadata: {
          size: 245680,
          uploadDate: '2025-11-16',
          description: 'Orden médica del Dr. Roberto Gómez',
        },
      },
      {
        caseId: case1.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso1-resolucion-negacion.pdf',
        originalName: 'resolucion_negacion_eps_2024-456.pdf',
        metadata: {
          size: 189340,
          uploadDate: '2025-11-18',
          description: 'Resolución de negación de la EPS',
        },
      },
      {
        caseId: case1.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso1-historia-clinica.pdf',
        originalName: 'historia_clinica_parcial.pdf',
        metadata: {
          size: 512340,
          uploadDate: '2025-11-17',
          description: 'Historia clínica parcial del paciente',
        },
      },

      // Archivos para Caso 3 (Acción popular ambiental)
      {
        caseId: case3.id,
        kind: 'evidencia',
        fileType: 'image/jpeg',
        fileUrl: 's3://waias-uploads/caso3-foto-vertimiento-1.jpg',
        originalName: 'vertimiento_quebrada_el_bosque_1.jpg',
        metadata: {
          size: 1245600,
          uploadDate: '2025-11-21',
          description: 'Fotografía de vertimiento industrial',
        },
      },
      {
        caseId: case3.id,
        kind: 'evidencia',
        fileType: 'image/jpeg',
        fileUrl: 's3://waias-uploads/caso3-foto-vertimiento-2.jpg',
        originalName: 'vertimiento_quebrada_el_bosque_2.jpg',
        metadata: {
          size: 1103200,
          uploadDate: '2025-11-21',
          description: 'Fotografía de contaminación del agua',
        },
      },
      {
        caseId: case3.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso3-analisis-agua.pdf',
        originalName: 'analisis_calidad_agua_laboratorio.pdf',
        metadata: {
          size: 345890,
          uploadDate: '2025-11-22',
          description: 'Análisis de calidad del agua - Laboratorio acreditado',
        },
      },

      // Archivos para Caso 4 (Contrato arrendamiento)
      {
        caseId: case4.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso4-contrato-arrendamiento.pdf',
        originalName: 'contrato_arrendamiento_comercial.pdf',
        metadata: {
          size: 456780,
          uploadDate: '2025-11-18',
          description: 'Contrato de arrendamiento original',
        },
      },

      // Archivos para Caso 5 (Tutela urgente)
      {
        caseId: case5.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso5-valoracion-medica.pdf',
        originalName: 'valoracion_medica_adulto_mayor.pdf',
        metadata: {
          size: 289450,
          uploadDate: '2025-11-24',
          description: 'Valoración médica del estado de salud',
        },
      },
      {
        caseId: case5.id,
        kind: 'evidencia',
        fileType: 'image/jpeg',
        fileUrl: 's3://waias-uploads/caso5-foto-condiciones.jpg',
        originalName: 'condiciones_habitacion.jpg',
        metadata: {
          size: 892340,
          uploadDate: '2025-11-24',
          description: 'Fotografía de condiciones de vivienda',
        },
      },

      // Archivos para Caso 7 (Tutela trabajo)
      {
        caseId: case7.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso7-carta-despido.pdf',
        originalName: 'carta_terminacion_contrato.pdf',
        metadata: {
          size: 123450,
          uploadDate: '2025-09-16',
          description: 'Carta de terminación de contrato',
        },
      },
      {
        caseId: case7.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso7-certificado-embarazo.pdf',
        originalName: 'certificado_medico_embarazo.pdf',
        metadata: {
          size: 89230,
          uploadDate: '2025-09-17',
          description: 'Certificado médico de embarazo',
        },
      },

      // Archivos para Caso 10 (Pensión)
      {
        caseId: case10.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso10-historia-laboral.pdf',
        originalName: 'historia_laboral_completa.pdf',
        metadata: {
          size: 678900,
          uploadDate: '2025-11-26',
          description: 'Historia laboral completa',
        },
      },
      {
        caseId: case10.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso10-cedula.pdf',
        originalName: 'cedula_ciudadania.pdf',
        metadata: {
          size: 156780,
          uploadDate: '2025-11-26',
          description: 'Copia de cédula de ciudadanía',
        },
      },

      // Archivos para Caso 11 (Contrato distribución)
      {
        caseId: case11.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso11-contrato-distribucion.pdf',
        originalName: 'contrato_distribucion_exclusiva.pdf',
        metadata: {
          size: 534210,
          uploadDate: '2025-11-19',
          description: 'Contrato de distribución comercial',
        },
      },
      {
        caseId: case11.id,
        kind: 'soporte',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso11-anexo-productos.pdf',
        originalName: 'anexo_listado_productos.pdf',
        metadata: {
          size: 234560,
          uploadDate: '2025-11-19',
          description: 'Anexo con listado de productos',
        },
      },

      // Archivos para Caso 12 (Habeas data)
      {
        caseId: case12.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso12-reporte-datacredito.pdf',
        originalName: 'reporte_datacredito.pdf',
        metadata: {
          size: 145670,
          uploadDate: '2025-11-20',
          description: 'Reporte actual de central de riesgo',
        },
      },
      {
        caseId: case12.id,
        kind: 'evidencia',
        fileType: 'application/pdf',
        fileUrl: 's3://waias-uploads/caso12-paz-salvo.pdf',
        originalName: 'paz_y_salvo_entidad.pdf',
        metadata: {
          size: 98340,
          uploadDate: '2025-11-20',
          description: 'Paz y salvo de la deuda cancelada',
        },
      },
    ],
  });

  console.log(`✅ Creados 18 archivos para diferentes casos\n`);

  // 6. Crear Notes (Notas) para los casos
  console.log('📌 Creando notas para los casos...');

  await prisma.note.createMany({
    data: [
      {
        caseId: case1.id,
        userId: lawyerUser1.id,
        content:
          'Revisar jurisprudencia reciente de la Corte Constitucional sobre derecho a la salud. Especialmente sentencias T-760/08 y T-121/15.',
      },
      {
        caseId: case1.id,
        userId: assistantUser.id,
        content:
          'Pendiente solicitar copia de historia clínica completa. Agendar cita con el cliente para el viernes.',
      },
      {
        caseId: case1.id,
        userId: lawyerUser1.id,
        content:
          'URGENTE: Verificar si hay tutelas anteriores del mismo paciente contra la EPS. Esto podría fortalecer el argumento de reiteración.',
      },
      {
        caseId: case2.id,
        userId: lawyerUser2.id,
        content:
          'Cliente satisfecho con la respuesta obtenida. Solicitar calificación del servicio.',
      },
      {
        caseId: case3.id,
        userId: lawyerUser1.id,
        content:
          'Coordinar visita técnica con ingeniero ambiental para documentar los vertimientos. Necesitamos pruebas fotográficas y análisis de agua.',
      },
      {
        caseId: case4.id,
        userId: lawyerUser2.id,
        content:
          'Las cláusulas 5.3 y 8.2 del contrato parecen abusivas. Revisar con normativa de arrendamientos comerciales.',
      },
      {
        caseId: case5.id,
        userId: lawyerUser1.id,
        content:
          'MEDIDA CAUTELAR: Solicitar protección inmediata del adulto mayor. Caso muy urgente, prioridad máxima.',
      },
      {
        caseId: case6.id,
        userId: assistantUser.id,
        content:
          'Cliente confirmó que necesita la información para publicación periodística. Revisar términos de ley de transparencia.',
      },
      {
        caseId: case8.id,
        userId: lawyerUser2.id,
        content:
          'Importante: Verificar normativa vigente sobre protección de páramos. Ley 1930 de 2018.',
      },
      {
        caseId: case10.id,
        userId: lawyerUser2.id,
        content:
          'URGENTE: Cliente en situación económica difícil. Priorizar este caso. Ya han pasado más de 6 meses sin respuesta.',
      },
      {
        caseId: case11.id,
        userId: lawyerUser1.id,
        content:
          'Las cláusulas de exclusividad territorial parecen razonables, pero revisar con más detalle la cláusula de renovación automática.',
      },
      {
        caseId: case12.id,
        userId: assistantUser.id,
        content:
          'Cliente aportó paz y salvo. Proceder a enviar derecho de petición a DataCrédito y TransUnion.',
      },
      {
        caseId: case13.id,
        userId: lawyerUser1.id,
        content:
          'Coordinar inspección judicial con la junta de vecinos. Necesitamos evidencia fotográfica actualizada.',
      },
      {
        caseId: case14.id,
        userId: lawyerUser1.id,
        content:
          'Caso sensible: Menor requiere intérprete de lenguaje de señas y material didáctico especializado. Revisar jurisprudencia sobre educación inclusiva.',
      },
    ],
  });

  console.log(`✅ Creadas 14 notas colaborativas\n`);

  // 6. Crear Timeline Events para los casos
  console.log('📅 Creando eventos de línea de tiempo...');

  await prisma.timelineEvent.createMany({
    data: [
      // Eventos para Caso 1
      {
        caseId: case1.id,
        type: 'presentacion',
        description: 'Presentación inicial del caso por parte del cliente',
        metadata: {
          ubicacion: 'Oficina principal',
          duracion: '1 hora',
        },
        createdAt: new Date('2025-11-15'),
      },
      {
        caseId: case1.id,
        type: 'notificacion',
        description: 'Recepción de resolución de negación de la EPS No. 2024-456',
        metadata: {
          numeroResolucion: '2024-456',
          entidad: 'EPS Salud Total',
        },
        createdAt: new Date('2025-11-18'),
      },
      {
        caseId: case1.id,
        type: 'audiencia',
        description: 'Audiencia de tutela programada',
        metadata: {
          fecha: '2025-12-10',
          hora: '09:00 AM',
          lugar: 'Juzgado 15 Civil Municipal',
          magistrado: 'Dr. Alberto Vargas',
        },
        createdAt: new Date('2025-11-20'),
      },
      {
        caseId: case1.id,
        type: 'presentacion',
        description: 'Radicación de acción de tutela ante el juzgado',
        metadata: {
          radicado: '2025-00145',
          fecha: '2025-11-22',
        },
        createdAt: new Date('2025-11-22'),
      },

      // Eventos para Caso 2
      {
        caseId: case2.id,
        type: 'presentacion',
        description: 'Radicación de derecho de petición',
        metadata: {
          radicado: 'DP-2025-089',
        },
        createdAt: new Date('2025-10-15'),
      },
      {
        caseId: case2.id,
        type: 'notificacion',
        description: 'Respuesta favorable de la entidad',
        metadata: {
          resultado: 'Aprobado',
        },
        createdAt: new Date('2025-10-30'),
      },
      {
        caseId: case2.id,
        type: 'resolucion',
        description: 'Cierre exitoso del caso',
        metadata: {
          resultado: 'Favorable',
          fechaCierre: '2025-11-05',
        },
        createdAt: new Date('2025-11-05'),
      },

      // Eventos para Caso 3
      {
        caseId: case3.id,
        type: 'presentacion',
        description: 'Reunión inicial con representantes de la comunidad',
        metadata: {
          asistentes: 15,
          ubicacion: 'Salón comunal',
        },
        createdAt: new Date('2025-11-20'),
      },
      {
        caseId: case3.id,
        type: 'audiencia',
        description: 'Inspección judicial programada en el sitio de vertimientos',
        metadata: {
          fecha: '2025-12-15',
          hora: '08:00 AM',
          lugar: 'Quebrada El Bosque',
        },
        createdAt: new Date('2025-11-23'),
      },

      // Eventos para Caso 4
      {
        caseId: case4.id,
        type: 'revision',
        description: 'Revisión inicial del contrato por parte del equipo legal',
        metadata: {
          revisor: 'Sofía Martínez',
        },
        createdAt: new Date('2025-11-18'),
      },
      {
        caseId: case4.id,
        type: 'audiencia',
        description: 'Reunión con el cliente para discutir hallazgos',
        metadata: {
          fecha: '2025-12-08',
          hora: '03:00 PM',
          modalidad: 'Virtual',
        },
        createdAt: new Date('2025-11-21'),
      },

      // Eventos para Caso 5
      {
        caseId: case5.id,
        type: 'presentacion',
        description: 'Recepción urgente del caso - situación crítica',
        metadata: {
          prioridad: 'URGENTE',
          alertas: 'Requiere medida cautelar',
        },
        createdAt: new Date('2025-11-24'),
      },
      {
        caseId: case5.id,
        type: 'notificacion',
        description: 'Solicitud de medida cautelar radicada',
        metadata: {
          radicado: 'MC-2025-234',
          tipoMedida: 'Protección inmediata',
        },
        createdAt: new Date('2025-11-25'),
      },

      // Eventos para Caso 6
      {
        caseId: case6.id,
        type: 'presentacion',
        description: 'Derecho de petición radicado ante la Alcaldía Municipal',
        metadata: {
          radicado: 'DP-2025-342',
        },
        createdAt: new Date('2025-11-22'),
      },

      // Eventos para Caso 8
      {
        caseId: case8.id,
        type: 'presentacion',
        description: 'Solicitud inicial ante la autoridad ambiental',
        metadata: {
          entidad: 'Corporación Autónoma Regional',
        },
        createdAt: new Date('2025-11-19'),
      },
      {
        caseId: case8.id,
        type: 'notificacion',
        description: 'Respuesta parcial de la autoridad',
        metadata: {
          resultado: 'En análisis',
        },
        createdAt: new Date('2025-11-26'),
      },

      // Eventos para Caso 10
      {
        caseId: case10.id,
        type: 'presentacion',
        description: 'Presentación de derecho de petición ante Colpensiones',
        metadata: {
          radicado: 'DP-PENSION-2025-789',
        },
        createdAt: new Date('2025-11-26'),
      },
      {
        caseId: case10.id,
        type: 'audiencia',
        description: 'Seguimiento programado con el cliente',
        metadata: {
          fecha: '2025-12-05',
          hora: '10:00 AM',
          modalidad: 'Presencial',
        },
        createdAt: new Date('2025-11-27'),
      },

      // Eventos para Caso 11
      {
        caseId: case11.id,
        type: 'revision',
        description: 'Primera revisión del contrato completada',
        metadata: {
          revisor: 'María González',
        },
        createdAt: new Date('2025-11-19'),
      },
      {
        caseId: case11.id,
        type: 'audiencia',
        description: 'Reunión con el cliente para discutir observaciones',
        metadata: {
          fecha: '2025-12-16',
          hora: '02:00 PM',
          modalidad: 'Presencial',
        },
        createdAt: new Date('2025-11-23'),
      },

      // Eventos para Caso 12
      {
        caseId: case12.id,
        type: 'presentacion',
        description: 'Solicitud de corrección radicada ante DataCrédito',
        metadata: {
          radicado: 'HD-2025-456',
        },
        createdAt: new Date('2025-11-21'),
      },

      // Eventos para Caso 13
      {
        caseId: case13.id,
        type: 'revision',
        description: 'Recolección de firmas de la comunidad',
        metadata: {
          firmasRecolectadas: 150,
          meta: 200,
        },
        createdAt: new Date('2025-11-20'),
      },
      {
        caseId: case13.id,
        type: 'audiencia',
        description: 'Reunión con la junta de vecinos',
        metadata: {
          fecha: '2025-12-10',
          asistentes: 25,
        },
        createdAt: new Date('2025-11-22'),
      },

      // Eventos para Caso 14
      {
        caseId: case14.id,
        type: 'presentacion',
        description: 'Reunión inicial con los padres del menor',
        metadata: {
          ubicacion: 'Oficina principal',
          duracion: '2 horas',
        },
        createdAt: new Date('2025-11-24'),
      },
      {
        caseId: case14.id,
        type: 'revision',
        description: 'Recolección de documentación del colegio',
        metadata: {
          documentos: 'Proyecto educativo institucional, reglamento',
        },
        createdAt: new Date('2025-11-25'),
      },

      // Eventos para Caso 15
      {
        caseId: case15.id,
        type: 'presentacion',
        description: 'Derecho de petición radicado ante empresa de servicios',
        metadata: {
          radicado: 'DP-2025-156',
        },
        createdAt: new Date('2025-10-20'),
      },
      {
        caseId: case15.id,
        type: 'notificacion',
        description: 'Respuesta favorable de la empresa',
        metadata: {
          resultado: 'Aprobado',
        },
        createdAt: new Date('2025-11-01'),
      },
      {
        caseId: case15.id,
        type: 'resolucion',
        description: 'Reembolso realizado - Caso cerrado',
        metadata: {
          monto: '$234,500',
          fechaCierre: '2025-11-10',
        },
        createdAt: new Date('2025-11-10'),
      },
    ],
  });

  console.log(`✅ Creados 30 eventos de timeline\n`);

  // 7. Crear algunos documentos
  console.log('📄 Creando documentos...');

  const document1 = await prisma.document.create({
    data: {
      title: 'Acción de Tutela - Derecho a la Salud',
      documentType: 'tutela',
      status: 'borrador',
      caseId: case1.id,
    },
  });

  const document2 = await prisma.document.create({
    data: {
      title: 'Derecho de Petición - Historia Laboral',
      documentType: 'derecho_peticion',
      status: 'final',
      caseId: case2.id,
    },
  });

  const document3 = await prisma.document.create({
    data: {
      title: 'Acción Popular - Contaminación Ambiental',
      documentType: 'accion_popular',
      status: 'borrador',
      caseId: case3.id,
    },
  });

  const document4 = await prisma.document.create({
    data: {
      title: 'Tutela - Vida Digna Adulto Mayor',
      documentType: 'tutela',
      status: 'en_revision',
      caseId: case5.id,
    },
  });

  const document5 = await prisma.document.create({
    data: {
      title: 'Derecho de Petición - Información Pública',
      documentType: 'derecho_peticion',
      status: 'borrador',
      caseId: case6.id,
    },
  });

  const document6 = await prisma.document.create({
    data: {
      title: 'Derecho de Petición - Pensión de Vejez',
      documentType: 'derecho_peticion',
      status: 'en_revision',
      caseId: case10.id,
    },
  });

  const document7 = await prisma.document.create({
    data: {
      title: 'Concepto Jurídico - Contrato de Distribución',
      documentType: 'otros',
      status: 'borrador',
      caseId: case11.id,
    },
  });

  const document8 = await prisma.document.create({
    data: {
      title: 'Derecho de Petición - Habeas Data',
      documentType: 'derecho_peticion',
      status: 'final',
      caseId: case12.id,
    },
  });

  const document9 = await prisma.document.create({
    data: {
      title: 'Tutela - Derecho a la Educación',
      documentType: 'tutela',
      status: 'borrador',
      caseId: case14.id,
    },
  });

  console.log(`✅ Creados 9 documentos\n`);

  // 8. Crear versiones de documentos
  console.log('📑 Creando versiones de documentos...');

  await prisma.documentVersion.createMany({
    data: [
      {
        documentId: document1.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/tutela-juan-perez-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          prompt: 'Generar acción de tutela',
          contenido:
            'ACCIÓN DE TUTELA - Juan Pérez Sánchez vs EPS Salud Total',
        },
      },
      {
        documentId: document1.id,
        versionNumber: 2,
        fileUrl: 's3://waias-documents/tutela-juan-perez-v2.docx',
        generatedBy: 'human',
        generatedByUserId: lawyerUser1.id,
        stepName: 'revision_abogada',
        metadata: {
          editor: 'María González',
          cambios: 'Ajustes en argumentación jurídica',
        },
      },
      {
        documentId: document2.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/derecho-peticion-ana-lopez-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'DERECHO DE PETICIÓN - Ana María López',
        },
      },
      {
        documentId: document4.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/tutela-vida-digna-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'ACCIÓN DE TUTELA - Protección vida digna adulto mayor',
        },
      },
      {
        documentId: document4.id,
        versionNumber: 2,
        fileUrl: 's3://waias-documents/tutela-vida-digna-v2.docx',
        generatedBy: 'human',
        generatedByUserId: lawyerUser1.id,
        stepName: 'revision_abogada',
        metadata: {
          editor: 'María González',
          cambios: 'Refuerzo de argumentación sobre medida cautelar',
        },
      },
      {
        documentId: document5.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/dp-info-publica-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'DERECHO DE PETICIÓN - Acceso a información pública',
        },
      },
      {
        documentId: document6.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/dp-pension-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'DERECHO DE PETICIÓN - Pensión de vejez',
        },
      },
      {
        documentId: document6.id,
        versionNumber: 2,
        fileUrl: 's3://waias-documents/dp-pension-v2.docx',
        generatedBy: 'human',
        generatedByUserId: lawyerUser2.id,
        stepName: 'revision_abogada',
        metadata: {
          editor: 'Carlos Rodríguez',
          cambios: 'Inclusión de jurisprudencia sobre pensiones',
        },
      },
      {
        documentId: document6.id,
        versionNumber: 3,
        fileUrl: 's3://waias-documents/dp-pension-v3.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'refinamiento_ia',
        metadata: {
          model: 'gpt-4',
          cambios: 'Refinamiento de redacción y formato',
        },
      },
      {
        documentId: document7.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/concepto-contrato-dist-v1.docx',
        generatedBy: 'human',
        generatedByUserId: lawyerUser1.id,
        stepName: 'creacion_manual',
        metadata: {
          editor: 'María González',
          tipo: 'Documento creado manualmente',
        },
      },
      {
        documentId: document8.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/dp-habeas-data-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'DERECHO DE PETICIÓN - Habeas Data',
        },
      },
      {
        documentId: document8.id,
        versionNumber: 2,
        fileUrl: 's3://waias-documents/dp-habeas-data-v2.docx',
        generatedBy: 'human',
        generatedByUserId: assistantUser.id,
        stepName: 'revision_asistente',
        metadata: {
          editor: 'Sofía Martínez',
          cambios: 'Ajustes menores de formato',
        },
      },
      {
        documentId: document9.id,
        versionNumber: 1,
        fileUrl: 's3://waias-documents/tutela-educacion-v1.docx',
        generatedBy: 'ai',
        generatedByUserId: null,
        stepName: 'generar_borrador_inicial',
        metadata: {
          model: 'gpt-4',
          contenido: 'ACCIÓN DE TUTELA - Derecho a la educación inclusiva',
        },
      },
    ],
  });

  console.log(`✅ Creadas 13 versiones de documentos\n`);

  console.log('🎉 ¡Seeding completado exitosamente!\n');
  console.log('📊 Resumen de datos creados:');
  console.log('   - 4 usuarios (1 admin, 2 abogadas, 1 asistente)');
  console.log('   - 8 clientes (personas naturales y jurídicas)');
  console.log('   - 15 casos (tutelas, derechos de petición, acciones populares, otros)');
  console.log('   - 19 hechos (facts)');
  console.log('   - 18 archivos de casos (evidencias y soportes)');
  console.log('   - 14 notas colaborativas');
  console.log('   - 30 eventos de timeline');
  console.log('   - 9 documentos');
  console.log('   - 13 versiones de documentos (AI + humano)\n');

  console.log('🔑 Credenciales de acceso:');
  console.log('   Email: admin@insighty.com | Contraseña: insighty2025');
  console.log('   Email: maria.gonzalez@insighty.com | Contraseña: insighty2025');
  console.log('   Email: carlos.rodriguez@insighty.com | Contraseña: insighty2025');
  console.log('   Email: sofia.martinez@insighty.com | Contraseña: insighty2025\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error durante el seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
