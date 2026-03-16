'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { documentsApi } from '@/lib/api/documents';
import { Document, DocumentProgress, DocumentVersion, DocumentMetadata } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DocumentProgress as DocumentProgressComponent } from '@/components/documents/DocumentProgress';
import { DocumentVersionHistory } from '@/components/documents/DocumentVersionHistory';
import { AgentSuggestionsPanel } from '@/components/documents/AgentSuggestionsPanel';
import { FeedbackModal, FeedbackData } from '@/components/documents/FeedbackModal';
import {
  ArrowLeft,
  FileText,
  Clock,
  PlayCircle,
  MessageSquare,
  Download,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;
  const documentId = params.documentId as string;

  const [document, setDocument] = useState<Document | null>(null);
  const [progress, setProgress] = useState<DocumentProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);

  useEffect(() => {
    loadDocumentData();
  }, [documentId]);

  const loadDocumentData = async () => {
    try {
      setLoading(true);
      const [docData, progressData] = await Promise.all([
        documentsApi.getById(documentId),
        documentsApi.getProgress(documentId),
      ]);
      setDocument(docData);
      setProgress(progressData);
    } catch (error) {
      console.error('Error loading document:', error);
      toast.error('Error al cargar el documento');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFeedback = (version: DocumentVersion) => {
    setSelectedVersion(version);
    setFeedbackModalOpen(true);
  };

  const handleSubmitFeedback = async (feedback: FeedbackData) => {
    console.log('Feedback submitted:', feedback);
    toast.success('Feedback enviado correctamente');
    // TODO: Implementar llamada al API para guardar feedback
    // Esto se implementará en la Fase 2 cuando integremos con n8n
  };

  const handleDownloadVersion = (version: DocumentVersion) => {
    console.log('Downloading version:', version);
    toast.info('Descarga iniciada');
    // TODO: Implementar descarga real desde S3
  };

  const handleGenerateDocument = () => {
    console.log('Generating document...');
    toast.info('Iniciando generación de documento');
    // TODO: Implementar integración con n8n (Fase 2)
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium">Cargando documento...</p>
        </div>
      </div>
    );
  }

  if (!document || !progress) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-96">
          <CardContent className="pt-6 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium">Documento no encontrado</p>
            <Button
              className="mt-4"
              onClick={() => router.push(`/cases/${caseId}/documents`)}
            >
              Volver a Documentos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latestVersion = document.versions?.[0];
  const latestMetadata = latestVersion?.metadata as DocumentMetadata | undefined;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/cases/${caseId}/documents`)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{document.title}</h1>
            <p className="text-muted-foreground mt-1">
              Tipo: {document.documentType} • Estado: {document.status}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {latestVersion && (
            <Button
              variant="outline"
              onClick={() => handleOpenFeedback(latestVersion)}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Dar Feedback
            </Button>
          )}
          <Button onClick={handleGenerateDocument}>
            <PlayCircle className="h-4 w-4 mr-2" />
            {document.versions?.length === 0 ? 'Generar Documento' : 'Regenerar'}
          </Button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Versiones Totales</CardDescription>
            <CardTitle className="text-3xl">{progress.totalVersions}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Progreso</CardDescription>
            <CardTitle className="text-3xl">{progress.progressPercentage}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Etapa Actual</CardDescription>
            <CardTitle className="text-xl truncate">
              {progress.currentStage.replace(/_/g, ' ')}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="progress" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="progress">
            <Clock className="h-4 w-4 mr-2" />
            Progreso
          </TabsTrigger>
          <TabsTrigger value="versions">
            <FileText className="h-4 w-4 mr-2" />
            Historial de Versiones ({progress.totalVersions})
          </TabsTrigger>
          <TabsTrigger
            value="suggestions"
            disabled={!latestMetadata?.suggestions}
          >
            Sugerencias
            {latestMetadata?.suggestions && (
              <Badge variant="default" className="ml-2 h-5">
                !
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Tab: Progreso */}
        <TabsContent value="progress" className="mt-6">
          <DocumentProgressComponent progress={progress} />
        </TabsContent>

        {/* Tab: Historial de Versiones */}
        <TabsContent value="versions" className="mt-6">
          <DocumentVersionHistory
            versions={document.versions || []}
            onDownload={handleDownloadVersion}
          />
        </TabsContent>

        {/* Tab: Sugerencias */}
        <TabsContent value="suggestions" className="mt-6">
          {latestMetadata?.suggestions ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sugerencias de la Última Versión</CardTitle>
                  <CardDescription>
                    Versión {latestVersion?.versionNumber} •{' '}
                    {latestVersion &&
                      new Date(latestVersion.createdAt).toLocaleDateString('es-CO')}
                  </CardDescription>
                </CardHeader>
              </Card>
              <AgentSuggestionsPanel suggestions={latestMetadata.suggestions} />
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No hay sugerencias disponibles</p>
                <p className="text-sm text-muted-foreground mt-1">
                  El agente no ha generado sugerencias para este documento aún
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Feedback Modal */}
      <FeedbackModal
        open={feedbackModalOpen}
        onOpenChange={setFeedbackModalOpen}
        version={selectedVersion}
        onSubmit={handleSubmitFeedback}
      />
    </div>
  );
}
