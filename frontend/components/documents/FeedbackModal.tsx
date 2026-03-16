'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, XCircle, Star, MessageSquare } from 'lucide-react';
import { DocumentVersion, DocumentMetadata } from '@/lib/types';

interface FeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  version: DocumentVersion | null;
  onSubmit: (feedback: FeedbackData) => void;
}

export interface FeedbackData {
  aprobado: boolean;
  comentarios: string;
  calificacion: number;
  cambiosSugeridos: string;
  seccionesMejorar: string[];
}

export function FeedbackModal({ open, onOpenChange, version, onSubmit }: FeedbackModalProps) {
  const [feedback, setFeedback] = useState<FeedbackData>({
    aprobado: false,
    comentarios: '',
    calificacion: 0,
    cambiosSugeridos: '',
    seccionesMejorar: [],
  });

  const metadata = version?.metadata as DocumentMetadata | undefined;

  const handleSubmit = () => {
    onSubmit(feedback);
    // Reset form
    setFeedback({
      aprobado: false,
      comentarios: '',
      calificacion: 0,
      cambiosSugeridos: '',
      seccionesMejorar: [],
    });
    onOpenChange(false);
  };

  const handleApprove = () => {
    setFeedback({ ...feedback, aprobado: true });
  };

  const handleReject = () => {
    setFeedback({ ...feedback, aprobado: false });
  };

  const handleRating = (rating: number) => {
    setFeedback({ ...feedback, calificacion: rating });
  };

  if (!version) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            Revisar Versión {version.versionNumber}
          </DialogTitle>
          <DialogDescription>
            Proporciona feedback sobre esta versión del documento para mejorar futuras generaciones
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Información de la versión */}
          <div className="bg-muted rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Generada por</p>
                <p className="font-medium">
                  {version.generatedBy === 'ai' ? 'Inteligencia Artificial' : 'Usuario Humano'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Paso/Etapa</p>
                <p className="font-medium">{version.stepName}</p>
              </div>
            </div>
          </div>

          {/* Sugerencias del agente (si las hay) */}
          {metadata?.suggestions && (
            <div className="space-y-3">
              <h4 className="font-semibold">Sugerencias del Agente IA</h4>

              {metadata.suggestions.advertencias && metadata.suggestions.advertencias.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-amber-900 mb-2">
                    Advertencias ({metadata.suggestions.advertencias.length})
                  </p>
                  <ul className="text-sm space-y-1 list-disc list-inside text-amber-800">
                    {metadata.suggestions.advertencias.slice(0, 3).map((adv, idx) => (
                      <li key={idx}>{adv}</li>
                    ))}
                  </ul>
                </div>
              )}

              {metadata.suggestions.siguientesPasos && metadata.suggestions.siguientesPasos.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-blue-900 mb-2">
                    Siguientes Pasos ({metadata.suggestions.siguientesPasos.length})
                  </p>
                  <ul className="text-sm space-y-1 list-disc list-inside text-blue-800">
                    {metadata.suggestions.siguientesPasos.slice(0, 3).map((paso, idx) => (
                      <li key={idx}>{paso}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Decisión: Aprobar o Rechazar */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Decisión</Label>
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant={feedback.aprobado ? 'default' : 'outline'}
                className={`h-auto py-4 ${
                  feedback.aprobado ? 'bg-green-600 hover:bg-green-700' : ''
                }`}
                onClick={handleApprove}
              >
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle2 className="h-6 w-6" />
                  <span className="font-semibold">Aprobar Versión</span>
                  <span className="text-xs opacity-80">Esta versión está lista</span>
                </div>
              </Button>
              <Button
                variant={!feedback.aprobado && feedback.comentarios ? 'default' : 'outline'}
                className={`h-auto py-4 ${
                  !feedback.aprobado && feedback.comentarios ? 'bg-red-600 hover:bg-red-700' : ''
                }`}
                onClick={handleReject}
              >
                <div className="flex flex-col items-center gap-2">
                  <XCircle className="h-6 w-6" />
                  <span className="font-semibold">Requiere Cambios</span>
                  <span className="text-xs opacity-80">Necesita mejoras</span>
                </div>
              </Button>
            </div>
          </div>

          {/* Calificación */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              Calificación de la Versión
            </Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleRating(rating)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      rating <= feedback.calificacion
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              {feedback.calificacion > 0 && (
                <span className="ml-2 text-sm text-muted-foreground self-center">
                  {feedback.calificacion} de 5 estrellas
                </span>
              )}
            </div>
          </div>

          {/* Comentarios */}
          <div className="space-y-3">
            <Label htmlFor="comentarios" className="text-base font-semibold">
              Comentarios Generales
            </Label>
            <Textarea
              id="comentarios"
              placeholder="Escribe tus observaciones generales sobre esta versión..."
              value={feedback.comentarios}
              onChange={(e) => setFeedback({ ...feedback, comentarios: e.target.value })}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Cambios sugeridos */}
          {!feedback.aprobado && (
            <div className="space-y-3">
              <Label htmlFor="cambios" className="text-base font-semibold">
                Cambios Específicos a Realizar
              </Label>
              <Textarea
                id="cambios"
                placeholder="Describe los cambios específicos que necesita esta versión..."
                value={feedback.cambiosSugeridos}
                onChange={(e) =>
                  setFeedback({ ...feedback, cambiosSugeridos: e.target.value })
                }
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Sé lo más específico posible para que el agente IA pueda regenerar el documento con tus sugerencias
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!feedback.comentarios && !feedback.aprobado}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Enviar Feedback
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
