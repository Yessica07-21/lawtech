'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileEdit, Loader2, FileText, Lightbulb, StickyNote, FolderInput, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { DocumentType, CaseFile, Fact, Note, FileKind } from '@/lib/types';
import { casesApi } from '@/lib/api/cases';

interface DocumentDraftModalProps {
  caseId: string;
  caseTitle: string;
  caseFiles: CaseFile[];
  facts: Fact[];
  notes: Note[];
}

const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  [DocumentType.TUTELA]: 'Tutela',
  [DocumentType.DERECHO_PETICION]: 'Derecho de Petición',
  [DocumentType.ANEXO]: 'Anexo',
  [DocumentType.ACTA_CONCILIACION]: 'Acta de Conciliación',
  [DocumentType.DEMANDA_EJECUTIVA]: 'Demanda Ejecutiva',
  [DocumentType.DEMANDA_ORDINARIA_ADMINISTRATIVA]: 'Demanda Ordinaria Administrativa',
  [DocumentType.DEMANDA_ORDINARIA_CIVIL]: 'Demanda Ordinaria Civil',
  [DocumentType.DENUNCIA_PENAL]: 'Denuncia Penal',
  [DocumentType.OTROS]: 'Otros',
};

export function DocumentDraftModal({
  caseId,
  caseTitle,
  caseFiles,
  facts,
  notes
}: DocumentDraftModalProps) {
  const [open, setOpen] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType | ''>('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate resources summary
  const inputFiles = caseFiles.filter(f => f.kind === FileKind.INPUT);
  const relevantFacts = facts.filter(f => f.isRelevant);
  const hasResources = inputFiles.length > 0 || facts.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!documentType) {
      toast.error('Por favor selecciona un tipo de documento');
      return;
    }

    if (!isReady) {
      toast.error('Por favor confirma que todo está listo para enviar');
      return;
    }

    setIsSubmitting(true);

    try {
      await casesApi.requestDocumentDraft(caseId, documentType);

      toast.success('Solicitud de redacción enviada exitosamente');
      setOpen(false);
      setDocumentType('');
      setAdditionalComments('');
      setIsReady(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Error sending draft request:', error);
      toast.error(error.response?.data?.message || 'Error al enviar la solicitud. Por favor intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting) {
      setOpen(newOpen);
      if (!newOpen) {
        setDocumentType('');
        setAdditionalComments('');
        setIsReady(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileEdit className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Redactar Documento</span>
          <span className="sm:hidden">Redactar</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Solicitar Redacción de Documento</DialogTitle>
          <DialogDescription>
            Selecciona el tipo de documento que deseas generar para este caso.
            El sistema de AI procesará los archivos del caso para redactarlo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Resources Summary */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Recursos disponibles para este caso
            </h4>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <FolderInput className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="font-medium">{inputFiles.length}</p>
                  <p className="text-xs text-muted-foreground">Archivos</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                <div>
                  <p className="font-medium">{relevantFacts.length}/{facts.length}</p>
                  <p className="text-xs text-muted-foreground">Hechos relevantes</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-green-500" />
                <div>
                  <p className="font-medium">{notes.length}</p>
                  <p className="text-xs text-muted-foreground">Notas</p>
                </div>
              </div>
            </div>

            {!hasResources && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No hay archivos ni hechos registrados. Se recomienda agregar información antes de solicitar la redacción.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="documentType">Tipo de Documento *</Label>
            <Select
              value={documentType}
              onValueChange={(value) => setDocumentType(value as DocumentType)}
              disabled={isSubmitting}
            >
              <SelectTrigger id="documentType">
                <SelectValue placeholder="Selecciona un tipo de documento" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(DOCUMENT_TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalComments">Comentarios Adicionales (opcional)</Label>
            <Textarea
              id="additionalComments"
              placeholder="Agrega instrucciones o notas especiales para la redacción del documento..."
              value={additionalComments}
              onChange={(e) => setAdditionalComments(e.target.value)}
              disabled={isSubmitting}
              rows={3}
            />
          </div>

          {/* Confirmation Checkbox */}
          <div className="flex items-start space-x-3 rounded-lg border p-4 bg-primary/5">
            <Checkbox
              id="isReady"
              checked={isReady}
              onCheckedChange={(checked) => setIsReady(checked === true)}
              disabled={isSubmitting}
            />
            <div className="space-y-1">
              <Label htmlFor="isReady" className="font-medium cursor-pointer">
                Confirmo que todo está listo
              </Label>
              <p className="text-xs text-muted-foreground">
                He revisado los archivos, hechos y notas del caso. Estoy listo para solicitar la redacción del documento.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !isReady || !documentType}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                'Enviar Solicitud'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
