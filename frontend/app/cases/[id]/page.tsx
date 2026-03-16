'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { EnhancedTimeline } from '@/components/timeline/EnhancedTimeline';
import { FactsKnowledgeBase } from '@/components/facts/FactsKnowledgeBase';
import { StickyNotesWall } from '@/components/notes/StickyNotesWall';
import { PDFExportButton } from '@/components/cases/PDFExportButton';
import { DocumentDraftModal } from '@/components/cases/DocumentDraftModal';
import { FileUploadZone } from '@/components/files/FileUploadZone';
import { FilePreview } from '@/components/files/FilePreview';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { casesApi } from '@/lib/api/cases';
import { caseFilesApi } from '@/lib/api/case-files';
import { factsApi } from '@/lib/api/facts';
import { notesApi } from '@/lib/api/notes';
import { timelineEventsApi } from '@/lib/api/timeline-events';
import { tagsApi } from '@/lib/api/tags';
import { useAuth } from '@/contexts/AuthContext';
import { Case, CaseFile, Document, Fact, Note, TimelineEvent, CaseTag, FileKind, FileType } from '@/lib/types';
import { TagManager } from '@/components/tags/TagManager';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Edit, User, Calendar, FileText, Upload, Lightbulb, StickyNote, Clock, Filter, FolderInput, FileOutput } from 'lucide-react';

export default function CaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [caseFiles, setCaseFiles] = useState<CaseFile[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [caseTags, setCaseTags] = useState<CaseTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [fileTypeFilter, setFileTypeFilter] = useState<string>('all');

  useEffect(() => {
    loadAllData();
  }, [params.id]);

  const loadAllData = async () => {
    try {
      await Promise.all([
        loadCase(),
        loadCaseFiles(),
        loadFacts(),
        loadNotes(),
        loadTimelineEvents(),
        loadCaseTags(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadCase = async () => {
    try {
      const data = await casesApi.getById(params.id as string);
      setCaseData(data);
      if (data.documents) {
        setDocuments(data.documents);
      }
    } catch (error) {
      toast.error('Error al cargar caso');
      console.error(error);
    }
  };

  const loadCaseFiles = async () => {
    try {
      const data = await caseFilesApi.getAll(params.id as string);
      setCaseFiles(data);
    } catch (error) {
      console.error('Error al cargar archivos:', error);
    }
  };

  const loadFacts = async () => {
    try {
      const data = await factsApi.getAll(params.id as string);
      setFacts(data);
    } catch (error) {
      console.error('Error al cargar hechos:', error);
    }
  };

  const loadNotes = async () => {
    try {
      const data = await notesApi.getAll(params.id as string);
      setNotes(data);
    } catch (error) {
      console.error('Error al cargar notas:', error);
    }
  };

  const loadTimelineEvents = async () => {
    try {
      const data = await timelineEventsApi.getAll(params.id as string);
      setTimelineEvents(data);
    } catch (error) {
      console.error('Error al cargar eventos:', error);
    }
  };

  const loadCaseTags = async () => {
    try {
      const data = await tagsApi.getCaseTags(params.id as string);
      setCaseTags(data);
    } catch (error) {
      console.error('Error al cargar tags:', error);
    }
  };

  const handleFactCreated = async (fact: Fact) => {
    try {
      const newFact = await factsApi.create({
        caseId: params.id as string,
        content: fact.content,
        type: fact.type,
        isRelevant: fact.isRelevant,
        order: fact.order,
      });
      setFacts([...facts, newFact]);
      toast.success('Hecho creado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear hecho');
    }
  };

  const handleFactUpdated = async (fact: Fact) => {
    try {
      const updated = await factsApi.update(fact.id, {
        content: fact.content,
        type: fact.type,
        isRelevant: fact.isRelevant,
        order: fact.order,
      });
      setFacts(facts.map(f => (f.id === fact.id ? updated : f)));
      toast.success('Hecho actualizado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar hecho');
    }
  };

  const handleFactDeleted = async (id: string) => {
    try {
      await factsApi.delete(id);
      setFacts(facts.filter(f => f.id !== id));
      toast.success('Hecho eliminado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al eliminar hecho');
    }
  };

  const handleNoteCreated = async (note: Note) => {
    try {
      const newNote = await notesApi.create({
        caseId: params.id as string,
        userId: user!.id,
        content: note.content,
      });
      setNotes([newNote, ...notes]);
      toast.success('Nota creada exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear nota');
    }
  };

  const handleNoteUpdated = async (note: Note) => {
    try {
      const updated = await notesApi.update(note.id, {
        content: note.content,
      });
      setNotes(notes.map(n => (n.id === note.id ? updated : n)));
      toast.success('Nota actualizada exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar nota');
    }
  };

  const handleNoteDeleted = async (id: string) => {
    try {
      await notesApi.delete(id);
      setNotes(notes.filter(n => n.id !== id));
      toast.success('Nota eliminada exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al eliminar nota');
    }
  };

  const handleEventCreated = async (event: TimelineEvent) => {
    try {
      const newEvent = await timelineEventsApi.create({
        caseId: params.id as string,
        type: event.type,
        description: event.description,
        metadata: event.metadata,
      });
      setTimelineEvents([newEvent, ...timelineEvents]);
      toast.success('Evento creado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear evento');
    }
  };

  const handleFileUploadComplete = async () => {
    // Reload case files after upload
    await loadCaseFiles();
  };

  const handleFileDelete = async (fileId: string) => {
    try {
      await caseFilesApi.delete(fileId);
      setCaseFiles(caseFiles.filter(f => f.id !== fileId));
      toast.success('Archivo eliminado exitosamente');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al eliminar archivo');
    }
  };

  const filteredCaseFiles = fileTypeFilter === 'all'
    ? caseFiles
    : caseFiles.filter(file => file.fileType === fileTypeFilter);

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      </MainLayout>
    );
  }

  if (!caseData || !user) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Caso no encontrado</p>
        </div>
      </MainLayout>
    );
  }

  const allVersions = documents.flatMap(doc => doc.versions || []);
  const relevantFacts = facts.filter(f => f.isRelevant).length;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start">
          <div className="flex-1 space-y-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">{caseData.title}</h1>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge variant="outline">{caseData.caseType.replace('_', ' ')}</Badge>
                <Badge>{caseData.status.replace('_', ' ')}</Badge>
              </div>
            </div>
            {/* Tags Section */}
            <div className="pt-2">
              <TagManager
                caseId={params.id as string}
                caseTags={caseTags}
                onTagsChanged={loadCaseTags}
              />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            <DocumentDraftModal
              caseId={caseData.id}
              caseTitle={caseData.title}
              caseFiles={caseFiles}
              facts={facts}
              notes={notes}
            />
            <PDFExportButton
              caseData={caseData}
              facts={facts}
              notes={notes}
              timelineEvents={timelineEvents}
              caseFiles={caseFiles}
            />
            <Button onClick={() => router.push(`/cases/${caseData.id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Editar</span>
              <span className="sm:hidden">Editar</span>
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hechos Relevantes</CardTitle>
              <Lightbulb className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{relevantFacts}</div>
              <p className="text-xs text-muted-foreground">de {facts.length} totales</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Notas</CardTitle>
              <StickyNote className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{notes.length}</div>
              <p className="text-xs text-muted-foreground">Notas registradas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documentos</CardTitle>
              <FileText className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{documents.length}</div>
              <p className="text-xs text-muted-foreground">{allVersions.length} versiones</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Eventos</CardTitle>
              <Clock className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{timelineEvents.length}</div>
              <p className="text-xs text-muted-foreground">En línea de tiempo</p>
            </CardContent>
          </Card>
        </div>

        {/* Client Info Card */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Caso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium mb-2">Descripción</p>
                <p className="text-sm text-muted-foreground">{caseData.description}</p>
              </div>
              <div className="space-y-3">
                {caseData.client && (
                  <div>
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Cliente:</span>
                    </div>
                    <div className="ml-6">
                      <p className="text-sm">{caseData.client.name}</p>
                      <p className="text-xs text-muted-foreground">{caseData.client.documentId}</p>
                    </div>
                  </div>
                )}
                <Separator />
                <div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Fechas:</span>
                  </div>
                  <div className="ml-6 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Creado: {format(new Date(caseData.createdAt), 'dd/MM/yyyy', { locale: es })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Actualizado: {format(new Date(caseData.updatedAt), 'dd/MM/yyyy', { locale: es })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="files" className="space-y-4">
          <div className="relative">
            <div className="overflow-x-auto pb-2 scrollbar-thin">
              <TabsList className="inline-flex w-auto min-w-full sm:grid sm:w-full sm:grid-cols-5">
                <TabsTrigger value="files" className="flex items-center whitespace-nowrap">
                  <FolderInput className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Archivos ({caseFiles.filter(f => f.kind === FileKind.INPUT).length})</span>
                  <span className="sm:hidden">Archivos</span>
                </TabsTrigger>
                <TabsTrigger value="documents" className="flex items-center whitespace-nowrap">
                  <FileOutput className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Documentos ({documents.length})</span>
                  <span className="sm:hidden">Docs</span>
                </TabsTrigger>
                <TabsTrigger value="facts" className="flex items-center whitespace-nowrap">
                  <Lightbulb className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Hechos ({facts.length})</span>
                  <span className="sm:hidden">Hechos</span>
                </TabsTrigger>
                <TabsTrigger value="notes" className="flex items-center whitespace-nowrap">
                  <StickyNote className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Notas ({notes.length})</span>
                  <span className="sm:hidden">Notas</span>
                </TabsTrigger>
                <TabsTrigger value="timeline" className="flex items-center whitespace-nowrap">
                  <Clock className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Timeline ({timelineEvents.length})</span>
                  <span className="sm:hidden">Timeline</span>
                </TabsTrigger>
              </TabsList>
            </div>
          </div>

          <TabsContent value="facts">
            <Card>
              <CardContent className="pt-6">
                <FactsKnowledgeBase
                  caseId={params.id as string}
                  facts={facts}
                  onFactCreated={handleFactCreated}
                  onFactUpdated={handleFactUpdated}
                  onFactDeleted={handleFactDeleted}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardContent className="pt-6">
                <StickyNotesWall
                  caseId={params.id as string}
                  currentUserId={user.id}
                  notes={notes}
                  onNoteCreated={handleNoteCreated}
                  onNoteUpdated={handleNoteUpdated}
                  onNoteDeleted={handleNoteDeleted}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline">
            <Card>
              <CardContent className="pt-6">
                <EnhancedTimeline
                  caseId={params.id as string}
                  caseFiles={caseFiles}
                  documentVersions={allVersions}
                  timelineEvents={timelineEvents}
                  onEventCreated={handleEventCreated}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Archivos del Caso (Inputs para AI) */}
          <TabsContent value="files">
            <div className="space-y-6">
              {/* Info Banner */}
              <Alert>
                <FolderInput className="h-4 w-4" />
                <AlertDescription>
                  <strong>Archivos del Caso:</strong> Sube aquí los audios de llamadas, cartas, fotografías y documentos de soporte.
                  Estos archivos serán procesados por el sistema de AI para generar los documentos legales.
                </AlertDescription>
              </Alert>

              {/* Upload Zone */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Subir Archivos de Soporte
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FileUploadZone
                    caseId={params.id as string}
                    kind={FileKind.INPUT}
                    fileType={FileType.PDF}
                    onUploadComplete={handleFileUploadComplete}
                  />
                </CardContent>
              </Card>

              {/* Files Grid */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Archivos Subidos ({caseFiles.filter(f => f.kind === FileKind.INPUT).length})</CardTitle>
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4 text-muted-foreground" />
                      <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Filtrar por tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="audio">Audio general</SelectItem>
                          <SelectItem value="audio_llamada">Llamadas</SelectItem>
                          <SelectItem value="imagen">Imágenes</SelectItem>
                          <SelectItem value="fotografia">Fotografías</SelectItem>
                          <SelectItem value="carta">Cartas</SelectItem>
                          <SelectItem value="documento_soporte">Soportes</SelectItem>
                          <SelectItem value="acta">Actas</SelectItem>
                          <SelectItem value="contrato">Contratos</SelectItem>
                          <SelectItem value="factura">Facturas</SelectItem>
                          <SelectItem value="historia_clinica">Historia Clínica</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {filteredCaseFiles.filter(f => f.kind === FileKind.INPUT).length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredCaseFiles.filter(f => f.kind === FileKind.INPUT).map((file) => (
                        <FilePreview
                          key={file.id}
                          file={file}
                          onDelete={handleFileDelete}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FolderInput className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">
                        {fileTypeFilter === 'all'
                          ? 'No hay archivos de soporte. Sube llamadas, cartas o documentos para el caso.'
                          : 'No hay archivos del tipo seleccionado'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Documentos Generados (Outputs del sistema AI) */}
          <TabsContent value="documents">
            <div className="space-y-6">
              {/* Info Banner */}
              <Alert>
                <FileOutput className="h-4 w-4" />
                <AlertDescription>
                  <strong>Documentos Generados:</strong> Aquí aparecerán las tutelas, derechos de petición y otros documentos
                  legales generados por el sistema de AI a partir de los archivos del caso.
                </AlertDescription>
              </Alert>

              {/* Documentos Legales Generados */}
              <Card>
                <CardHeader>
                  <CardTitle>Documentos Legales ({documents.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {documents.length > 0 ? (
                    <div className="space-y-3">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex justify-between items-center p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                          onClick={() => router.push(`/cases/${params.id}/documents/${doc.id}`)}
                        >
                          <div className="flex items-center gap-3">
                            <FileOutput className="h-8 w-8 text-primary" />
                            <div>
                              <p className="font-medium">{doc.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {doc.documentType.replace('_', ' ')} - {doc.versions?.length || 0} versiones
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline">{doc.status.replace('_', ' ')}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileOutput className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">
                        No hay documentos generados aún. Los documentos aparecerán aquí cuando el sistema AI los procese.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Artefactos procesados por AI */}
              {caseFiles.filter(f => f.kind === FileKind.ARTIFACT).length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Artefactos Procesados por AI</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {caseFiles.filter(f => f.kind === FileKind.ARTIFACT).map((file) => (
                        <FilePreview
                          key={file.id}
                          file={file}
                          onDelete={handleFileDelete}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
