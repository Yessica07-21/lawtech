'use client';

import { useState } from 'react';
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { FileText, Image as ImageIcon, FileAudio, File, Download, Trash2, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { CaseFile } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import '@/lib/pdf-config';

interface FilePreviewProps {
  file: CaseFile;
  onDelete?: (fileId: string) => void;
}

export function FilePreview({ file, onDelete }: FilePreviewProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);

  const getFileIcon = () => {
    switch (file.fileType) {
      case 'pdf':
        return FileText;
      case 'imagen':
        return ImageIcon;
      case 'audio':
        return FileAudio;
      default:
        return File;
    }
  };

  const getFileTypeColor = () => {
    switch (file.fileType) {
      case 'pdf':
        return 'text-red-500';
      case 'imagen':
        return 'text-blue-500';
      case 'audio':
        return 'text-purple-500';
      default:
        return 'text-gray-500';
    }
  };

  const formatFileSize = (url: string): string => {
    // Since we don't have actual file size from URL, return placeholder
    return 'N/A';
  };

  const handleDownload = () => {
    window.open(file.fileUrl, '_blank');
    toast.success('Descargando archivo...');
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(file.id);
      setShowDeleteDialog(false);
      toast.success('Archivo eliminado');
    }
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  };

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  const zoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const zoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));

  const FileIcon = getFileIcon();

  const renderPreview = () => {
    // PDF Preview
    if (file.fileType === 'pdf') {
      return (
        <div className="relative bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
          <Document
            file={file.fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <div className="h-48 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Cargando PDF...</p>
              </div>
            }
            error={
              <div className="h-48 flex items-center justify-center">
                <p className="text-sm text-destructive">Error al cargar PDF</p>
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              loading={
                <div className="h-48 flex items-center justify-center">
                  <p className="text-sm text-muted-foreground">Cargando página...</p>
                </div>
              }
              className="mx-auto"
            />
          </Document>

          {numPages > 1 && (
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg">
              <Button
                size="icon-sm"
                variant="ghost"
                disabled={pageNumber <= 1}
                onClick={previousPage}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-medium min-w-[60px] text-center">
                {pageNumber} / {numPages}
              </span>
              <Button
                size="icon-sm"
                variant="ghost"
                disabled={pageNumber >= numPages}
                onClick={nextPage}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="absolute top-2 right-2 flex gap-1 bg-background/90 backdrop-blur-sm rounded-full p-1 shadow-lg">
            <Button size="icon-sm" variant="ghost" onClick={zoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button size="icon-sm" variant="ghost" onClick={zoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>
      );
    }

    // Image Preview
    if (file.fileType === 'imagen') {
      return (
        <>
          <div
            className="relative group cursor-pointer overflow-hidden rounded-md"
            onClick={() => setShowLightbox(true)}
          >
            <img
              src={file.fileUrl}
              alt={file.originalName}
              className="w-full h-48 object-cover transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          {/* Lightbox */}
          <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
            <DialogContent className="max-w-4xl p-0">
              <div className="relative">
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute top-2 right-2 z-10 bg-background/80 backdrop-blur-sm"
                  onClick={() => setShowLightbox(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
                <img
                  src={file.fileUrl}
                  alt={file.originalName}
                  className="w-full h-auto max-h-[80vh] object-contain"
                />
              </div>
            </DialogContent>
          </Dialog>
        </>
      );
    }

    // Audio Preview
    if (file.fileType === 'audio') {
      return (
        <div className="bg-muted rounded-md p-6">
          <audio controls className="w-full">
            <source src={file.fileUrl} type="audio/mpeg" />
            Tu navegador no soporta el elemento de audio.
          </audio>
        </div>
      );
    }

    // Default Preview
    return (
      <div className="h-48 flex flex-col items-center justify-center bg-muted rounded-md">
        <FileIcon className={cn('h-12 w-12 mb-2', getFileTypeColor())} />
        <p className="text-sm text-muted-foreground">Vista previa no disponible</p>
      </div>
    );
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <CardContent className="p-0">
          {renderPreview()}
        </CardContent>

        <CardHeader className="p-4 pb-3">
          <div className="flex items-start gap-3">
            <div className={cn('p-2 rounded-md bg-muted', getFileTypeColor())}>
              <FileIcon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium truncate">{file.originalName}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-muted-foreground uppercase">
                  {file.fileType}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(file.createdAt), 'dd/MM/yyyy', { locale: es })}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardFooter className="p-4 pt-0 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={handleDownload}
          >
            <Download className="mr-2 h-4 w-4" />
            Descargar
          </Button>
          {onDelete && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </CardFooter>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar archivo</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar {file.originalName}? Esta acción no se puede
              deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
