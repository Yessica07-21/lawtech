'use client';

import { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Case, Fact, Note, TimelineEvent, CaseFile } from '@/lib/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PDFExportButtonProps {
  caseData: Case;
  facts: Fact[];
  notes: Note[];
  timelineEvents: TimelineEvent[];
  caseFiles: CaseFile[];
}

interface ExportOptions {
  caseInfo: boolean;
  facts: boolean;
  timeline: boolean;
  client: boolean;
  notes: boolean;
  documents: boolean;
}

export function PDFExportButton({
  caseData,
  facts,
  notes,
  timelineEvents,
  caseFiles,
}: PDFExportButtonProps) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    caseInfo: true,
    facts: true,
    timeline: true,
    client: true,
    notes: true,
    documents: true,
  });

  const toggleOption = (key: keyof ExportOptions) => {
    setOptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const generatePDF = () => {
    try {
      const doc = new jsPDF();
      let yPosition = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const maxWidth = pageWidth - 2 * margin;

      // Header
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('Lawtech', margin, yPosition);

      doc.setFontSize(16);
      doc.setFont('helvetica', 'normal');
      doc.text('Reporte de Caso', margin + 30, yPosition);
      yPosition += 15;

      // Line separator
      doc.setLineWidth(0.5);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // Case Title
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(caseData.title, margin, yPosition);
      yPosition += 10;

      // Case Number
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100);
      doc.text(`Caso #${caseData.id.substring(0, 8).toUpperCase()}`, margin, yPosition);
      doc.setTextColor(0);
      yPosition += 15;

      // Section 1: Case Information
      if (options.caseInfo) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('1. Información del Caso', margin, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        const caseInfoData = [
          ['Tipo de Caso', caseData.caseType.replace('_', ' ').toUpperCase()],
          ['Estado', caseData.status.replace('_', ' ').toUpperCase()],
          ['Descripción', caseData.description],
          ['Fecha de Creación', format(new Date(caseData.createdAt), 'dd/MM/yyyy', { locale: es })],
          ['Última Actualización', format(new Date(caseData.updatedAt), 'dd/MM/yyyy', { locale: es })],
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [],
          body: caseInfoData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 50, fontStyle: 'bold' },
            1: { cellWidth: 'auto' },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Section 2: Client Information
      if (options.client && caseData.client) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('2. Información del Cliente', margin, yPosition);
        yPosition += 8;

        const clientData = [
          ['Nombre', caseData.client.name],
          ['Documento de Identidad', caseData.client.documentId],
          ['Email', caseData.client.email],
          ['Teléfono', caseData.client.phone],
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [],
          body: clientData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 50, fontStyle: 'bold' },
            1: { cellWidth: 'auto' },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Section 3: Relevant Facts
      if (options.facts && facts.length > 0) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('3. Hechos Relevantes', margin, yPosition);
        yPosition += 8;

        const factsData = facts.map((fact, index) => [
          `${index + 1}`,
          fact.type.toUpperCase(),
          fact.content,
          fact.isRelevant ? 'Sí' : 'No',
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Tipo', 'Contenido', 'Relevante']],
          body: factsData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 10 },
            1: { cellWidth: 30 },
            2: { cellWidth: 'auto' },
            3: { cellWidth: 25 },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Section 4: Timeline
      if (options.timeline && timelineEvents.length > 0) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('4. Timeline de Eventos', margin, yPosition);
        yPosition += 8;

        const timelineData = timelineEvents
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map((event) => [
            format(new Date(event.createdAt), 'dd/MM/yyyy HH:mm', { locale: es }),
            event.type.toUpperCase(),
            event.description,
          ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Fecha', 'Tipo', 'Descripción']],
          body: timelineData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 35 },
            2: { cellWidth: 'auto' },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Section 5: Notes
      if (options.notes && notes.length > 0) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('5. Notas', margin, yPosition);
        yPosition += 8;

        const notesData = notes.map((note) => [
          format(new Date(note.createdAt), 'dd/MM/yyyy HH:mm', { locale: es }),
          note.user?.name || 'Usuario',
          note.content,
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Fecha', 'Autor', 'Contenido']],
          body: notesData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 35 },
            2: { cellWidth: 'auto' },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Section 6: Documents
      if (options.documents && caseFiles.length > 0) {
        yPosition = checkPageBreak(doc, yPosition, 40);

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('6. Documentos Asociados', margin, yPosition);
        yPosition += 8;

        const documentsData = caseFiles.map((file, index) => [
          `${index + 1}`,
          file.originalName,
          file.fileType.toUpperCase(),
          file.kind.toUpperCase(),
          format(new Date(file.createdAt), 'dd/MM/yyyy', { locale: es }),
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['#', 'Nombre', 'Tipo', 'Categoría', 'Fecha']],
          body: documentsData,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] },
          columnStyles: {
            0: { cellWidth: 10 },
            1: { cellWidth: 'auto' },
            2: { cellWidth: 25 },
            3: { cellWidth: 30 },
            4: { cellWidth: 30 },
          },
          margin: { left: margin, right: margin },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 10;
      }

      // Footer on every page
      const pageCount = doc.internal.pages.length - 1;
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        const pageHeight = doc.internal.pageSize.getHeight();

        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `Generado el ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}`,
          margin,
          pageHeight - 10
        );
        doc.text(
          `Página ${i} de ${pageCount}`,
          pageWidth - margin - 30,
          pageHeight - 10
        );
      }

      // Save PDF
      const fileName = `Reporte_Caso_${caseData.id.substring(0, 8)}_${format(new Date(), 'yyyyMMdd')}.pdf`;
      doc.save(fileName);

      toast.success('PDF generado exitosamente');
      setOpen(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Error al generar el PDF');
    }
  };

  const checkPageBreak = (doc: jsPDF, currentY: number, requiredSpace: number): number => {
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;

    if (currentY + requiredSpace > pageHeight - margin) {
      doc.addPage();
      return 20;
    }
    return currentY;
  };

  const hasAtLeastOneOption = Object.values(options).some((value) => value);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Exportar PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Exportar Reporte en PDF
          </DialogTitle>
          <DialogDescription>
            Selecciona las secciones que deseas incluir en el reporte
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="caseInfo"
              checked={options.caseInfo}
              onCheckedChange={() => toggleOption('caseInfo')}
            />
            <Label htmlFor="caseInfo" className="cursor-pointer">
              Información del caso
            </Label>
          </div>

          {caseData.client && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="client"
                checked={options.client}
                onCheckedChange={() => toggleOption('client')}
              />
              <Label htmlFor="client" className="cursor-pointer">
                Resumen del cliente
              </Label>
            </div>
          )}

          {facts.length > 0 && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="facts"
                checked={options.facts}
                onCheckedChange={() => toggleOption('facts')}
              />
              <Label htmlFor="facts" className="cursor-pointer">
                Hechos relevantes ({facts.length})
              </Label>
            </div>
          )}

          {timelineEvents.length > 0 && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="timeline"
                checked={options.timeline}
                onCheckedChange={() => toggleOption('timeline')}
              />
              <Label htmlFor="timeline" className="cursor-pointer">
                Timeline de eventos ({timelineEvents.length})
              </Label>
            </div>
          )}

          {notes.length > 0 && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notes"
                checked={options.notes}
                onCheckedChange={() => toggleOption('notes')}
              />
              <Label htmlFor="notes" className="cursor-pointer">
                Notas ({notes.length})
              </Label>
            </div>
          )}

          {caseFiles.length > 0 && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="documents"
                checked={options.documents}
                onCheckedChange={() => toggleOption('documents')}
              />
              <Label htmlFor="documents" className="cursor-pointer">
                Lista de documentos ({caseFiles.length})
              </Label>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={generatePDF} disabled={!hasAtLeastOneOption}>
            <Download className="mr-2 h-4 w-4" />
            Generar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
