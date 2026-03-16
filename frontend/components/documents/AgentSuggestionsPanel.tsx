'use client';

import { AgentSuggestions } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertCircle, Lightbulb, ArrowRight, Scale, BookOpen, FileText } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface AgentSuggestionsPanelProps {
  suggestions: AgentSuggestions;
}

export function AgentSuggestionsPanel({ suggestions }: AgentSuggestionsPanelProps) {
  const hasAnyContent =
    (suggestions.advertencias?.length || 0) > 0 ||
    (suggestions.sugerencias?.length || 0) > 0 ||
    (suggestions.siguientesPasos?.length || 0) > 0 ||
    (suggestions.fundamentosJuridicos?.length || 0) > 0 ||
    (suggestions.jurisprudencia?.length || 0) > 0 ||
    (suggestions.normativa?.length || 0) > 0;

  if (!hasAnyContent) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">No hay sugerencias disponibles</p>
          <p className="text-sm text-muted-foreground mt-1">
            El agente no generó sugerencias para esta versión
          </p>
        </CardContent>
      </Card>
    );
  }

  const getSectionCount = () => {
    let count = 0;
    if (suggestions.advertencias?.length) count++;
    if (suggestions.sugerencias?.length) count++;
    if (suggestions.siguientesPasos?.length) count++;
    if (suggestions.fundamentosJuridicos?.length) count++;
    if (suggestions.jurisprudencia?.length) count++;
    if (suggestions.normativa?.length) count++;
    return count;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Sugerencias del Agente IA
          </CardTitle>
          <Badge variant="secondary">
            {getSectionCount()} {getSectionCount() === 1 ? 'sección' : 'secciones'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full" defaultValue={['advertencias', 'siguientes-pasos']}>

          {/* Advertencias - Alta prioridad */}
          {suggestions.advertencias && suggestions.advertencias.length > 0 && (
            <AccordionItem value="advertencias">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                  <span className="font-semibold">Advertencias</span>
                  <Badge variant="default" className="bg-amber-600 ml-2">
                    {suggestions.advertencias.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <ul className="space-y-3">
                    {suggestions.advertencias.map((adv, idx) => (
                      <li key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <div className="h-2 w-2 rounded-full bg-amber-600" />
                        </div>
                        <p className="text-sm text-amber-900">{adv}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* Siguientes Pasos */}
          {suggestions.siguientesPasos && suggestions.siguientesPasos.length > 0 && (
            <AccordionItem value="siguientes-pasos">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <ArrowRight className="h-5 w-5 text-blue-600" />
                  <span className="font-semibold">Siguientes Pasos Sugeridos</span>
                  <Badge variant="default" className="bg-blue-600 ml-2">
                    {suggestions.siguientesPasos.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <ol className="space-y-3">
                    {suggestions.siguientesPasos.map((paso, idx) => (
                      <li key={idx} className="flex gap-3">
                        <div className="flex-shrink-0">
                          <div className="h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </div>
                        </div>
                        <p className="text-sm text-blue-900 mt-0.5">{paso}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* Sugerencias de Mejora */}
          {suggestions.sugerencias && suggestions.sugerencias.length > 0 && (
            <AccordionItem value="sugerencias">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-purple-600" />
                  <span className="font-semibold">Sugerencias de Mejora</span>
                  <Badge variant="default" className="bg-purple-600 ml-2">
                    {suggestions.sugerencias.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <ul className="space-y-3">
                    {suggestions.sugerencias.map((sug, idx) => (
                      <li key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <Lightbulb className="h-4 w-4 text-purple-600" />
                        </div>
                        <p className="text-sm text-purple-900">{sug}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* Fundamentos Jurídicos */}
          {suggestions.fundamentosJuridicos && suggestions.fundamentosJuridicos.length > 0 && (
            <AccordionItem value="fundamentos">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-green-600" />
                  <span className="font-semibold">Fundamentos Jurídicos</span>
                  <Badge variant="default" className="bg-green-600 ml-2">
                    {suggestions.fundamentosJuridicos.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <ul className="space-y-2">
                    {suggestions.fundamentosJuridicos.map((fund, idx) => (
                      <li key={idx} className="flex gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <Scale className="h-4 w-4 text-green-600" />
                        </div>
                        <p className="text-sm text-green-900">{fund}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* Jurisprudencia */}
          {suggestions.jurisprudencia && suggestions.jurisprudencia.length > 0 && (
            <AccordionItem value="jurisprudencia">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  <span className="font-semibold">Jurisprudencia Aplicable</span>
                  <Badge variant="default" className="bg-indigo-600 ml-2">
                    {suggestions.jurisprudencia.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {suggestions.jurisprudencia.map((juris, idx) => (
                    <div key={idx} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-indigo-900">{juris.sentencia}</h4>
                        <Badge variant="outline" className="text-xs">
                          {juris.año}
                        </Badge>
                      </div>
                      <p className="text-sm text-indigo-700 mb-2">{juris.corte}</p>
                      <Separator className="my-2" />
                      <p className="text-sm text-indigo-900">
                        <span className="font-medium">Relevancia:</span> {juris.relevancia}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* Normativa */}
          {suggestions.normativa && suggestions.normativa.length > 0 && (
            <AccordionItem value="normativa">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-teal-600" />
                  <span className="font-semibold">Normativa Aplicable</span>
                  <Badge variant="default" className="bg-teal-600 ml-2">
                    {suggestions.normativa.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {suggestions.normativa.map((norma, idx) => (
                    <div key={idx} className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                      <h4 className="font-semibold text-teal-900 mb-2">{norma.nombre}</h4>
                      <div className="mb-2">
                        <p className="text-xs font-medium text-teal-700 mb-1">Artículos relevantes:</p>
                        <div className="flex flex-wrap gap-2">
                          {norma.articulos.map((art, artIdx) => (
                            <Badge key={artIdx} variant="outline" className="text-xs">
                              {art}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Separator className="my-2" />
                      <p className="text-sm text-teal-900">
                        <span className="font-medium">Relevancia:</span> {norma.relevancia}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

        </Accordion>
      </CardContent>
    </Card>
  );
}
