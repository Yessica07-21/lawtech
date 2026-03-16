'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { documentsApi } from '@/lib/api/documents';
import { Document, DocumentStatus, DocumentType } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  Eye,
  MoreVertical,
  Loader2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';

const STATUS_CONFIG = {
  [DocumentStatus.BORRADOR]: {
    label: 'Borrador',
    variant: 'secondary' as const,
    icon: Clock,
    color: 'text-gray-600',
  },
  [DocumentStatus.EN_REVISION]: {
    label: 'En Revisión',
    variant: 'default' as const,
    icon: AlertCircle,
    color: 'text-blue-600',
  },
  [DocumentStatus.FINAL]: {
    label: 'Final',
    variant: 'default' as const,
    icon: CheckCircle2,
    color: 'text-green-600',
  },
};

const TYPE_LABELS = {
  [DocumentType.TUTELA]: 'Tutela',
  [DocumentType.DERECHO_PETICION]: 'Derecho de Petición',
  [DocumentType.ACTA_CONCILIACION]: 'Acta de Conciliación',
  [DocumentType.DEMANDA_EJECUTIVA]: 'Demanda Ejecutiva',
  [DocumentType.DEMANDA_ORDINARIA_ADMINISTRATIVA]: 'Demanda Ordinaria Administrativa',
  [DocumentType.DEMANDA_ORDINARIA_CIVIL]: 'Demanda Ordinaria Civil',
  [DocumentType.DENUNCIA_PENAL]: 'Denuncia Penal',
  [DocumentType.ANEXO]: 'Anexo',
  [DocumentType.OTROS]: 'Otros',
};

export default function CaseDocumentsPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | DocumentStatus>('all');

  useEffect(() => {
    loadDocuments();
  }, [caseId]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await documentsApi.getByCase(caseId);
      setDocuments(data);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDocuments = documents.filter(doc =>
    filter === 'all' || doc.status === filter
  );

  const getDocumentStats = () => {
    return {
      total: documents.length,
      borrador: documents.filter(d => d.status === DocumentStatus.BORRADOR).length,
      en_revision: documents.filter(d => d.status === DocumentStatus.EN_REVISION).length,
      final: documents.filter(d => d.status === DocumentStatus.FINAL).length,
    };
  };

  const stats = getDocumentStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Documentos del Caso</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona los documentos legales generados para este caso
          </p>
        </div>
        <Button onClick={() => router.push(`/cases/${caseId}/documents/new`)}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Documento
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total de Documentos</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Borradores</CardDescription>
            <CardTitle className="text-3xl text-gray-600">{stats.borrador}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>En Revisión</CardDescription>
            <CardTitle className="text-3xl text-blue-600">{stats.en_revision}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Finalizados</CardDescription>
            <CardTitle className="text-3xl text-green-600">{stats.final}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="w-full">
        <TabsList>
          <TabsTrigger value="all">
            Todos ({stats.total})
          </TabsTrigger>
          <TabsTrigger value={DocumentStatus.BORRADOR}>
            Borradores ({stats.borrador})
          </TabsTrigger>
          <TabsTrigger value={DocumentStatus.EN_REVISION}>
            En Revisión ({stats.en_revision})
          </TabsTrigger>
          <TabsTrigger value={DocumentStatus.FINAL}>
            Finalizados ({stats.final})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          {filteredDocuments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No hay documentos</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {filter === 'all'
                    ? 'Crea tu primer documento para empezar'
                    : `No hay documentos con el estado "${STATUS_CONFIG[filter as DocumentStatus]?.label}"`
                  }
                </p>
                {filter === 'all' && (
                  <Button
                    className="mt-4"
                    onClick={() => router.push(`/cases/${caseId}/documents/new`)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Crear Documento
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocuments.map((doc) => {
                const statusConfig = STATUS_CONFIG[doc.status];
                const StatusIcon = statusConfig.icon;
                const latestVersion = doc.versions?.[0];

                return (
                  <Card
                    key={doc.id}
                    className="hover:shadow-lg transition-shadow cursor-pointer group"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="h-5 w-5 text-primary" />
                            <Badge variant="outline">
                              {TYPE_LABELS[doc.documentType]}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg line-clamp-2">
                            {doc.title}
                          </CardTitle>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => router.push(`/cases/${caseId}/documents/${doc.id}`)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Ver Detalles
                            </DropdownMenuItem>
                            {latestVersion && (
                              <DropdownMenuItem>
                                <Download className="h-4 w-4 mr-2" />
                                Descargar Última Versión
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Estado */}
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`h-4 w-4 ${statusConfig.color}`} />
                          <Badge variant={statusConfig.variant}>
                            {statusConfig.label}
                          </Badge>
                        </div>

                        {/* Versiones */}
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">
                            {doc.versions?.length || 0}
                          </span>{' '}
                          {doc.versions?.length === 1 ? 'versión' : 'versiones'}
                        </div>

                        {/* Última versión */}
                        {latestVersion && (
                          <div className="text-xs text-muted-foreground pt-2 border-t">
                            <p>
                              Última versión: v{latestVersion.versionNumber}
                            </p>
                            <p>
                              Generada por: {latestVersion.generatedBy === 'ai' ? 'IA' : 'Humano'}
                            </p>
                          </div>
                        )}

                        {/* Fechas */}
                        <div className="text-xs text-muted-foreground pt-2 border-t">
                          <p>
                            Creado: {new Date(doc.createdAt).toLocaleDateString('es-CO')}
                          </p>
                          <p>
                            Actualizado: {new Date(doc.updatedAt).toLocaleDateString('es-CO')}
                          </p>
                        </div>

                        {/* Botón de ver detalles */}
                        <Button
                          className="w-full mt-2"
                          variant="outline"
                          onClick={() => router.push(`/cases/${caseId}/documents/${doc.id}`)}
                        >
                          Ver Progreso y Versiones
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
