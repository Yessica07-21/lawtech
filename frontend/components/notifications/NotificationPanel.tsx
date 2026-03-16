'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Bell, FileText, AlertCircle, Check, CheckCheck, Edit, ExternalLink, AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { useRouter } from 'next/navigation';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead as apiMarkAllAsRead,
  createNotificationStream,
  type Notification
} from '@/lib/api/notifications';
import { EstadoDocumento } from '@/lib/types';
import { toast } from 'sonner';

export function NotificationPanel() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [correctionComments, setCorrectionComments] = useState('');
  const router = useRouter();
  const eventSourceRef = useRef<EventSource | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const [notifs, stats] = await Promise.all([
        getNotifications(false),
        getUnreadCount(),
      ]);

      setNotifications(notifs);
      setUnreadCount(stats.count);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Setup SSE connection for real-time notifications
  useEffect(() => {
    loadNotifications();

    // Create SSE connection using the helper function that passes the token
    const eventSource = createNotificationStream((newNotification) => {
      // Add notification to the list
      setNotifications((prev) => [newNotification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Show toast notification with document link if available
      const hasDocumentUrl = newNotification.metadata?.documentUrl;

      toast.info(newNotification.title, {
        description: newNotification.message,
        duration: 5000,
        action: hasDocumentUrl ? {
          label: 'Ver documento',
          onClick: () => {
            handleMarkAsRead(newNotification);
            window.open(newNotification.metadata?.documentUrl!, '_blank');
          },
        } : {
          label: 'Ver',
          onClick: () => handleNotificationClick(newNotification),
        },
      });
    });

    eventSourceRef.current = eventSource;

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [loadNotifications]);

  const handleMarkAsRead = async (notification: Notification) => {
    if (notification.isRead) return;

    try {
      await markAsRead(notification.id);

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, isRead: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await apiMarkAllAsRead();

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true }))
      );
      setUnreadCount(0);

      toast.success('Todas las notificaciones marcadas como leídas');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Error al marcar notificaciones como leídas');
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    await handleMarkAsRead(notification);

    // If notification has enhanced metadata (estado, hallazgos, etc.), show details dialog
    if (notification.metadata?.estado) {
      setSelectedNotification(notification);
      setDetailsOpen(true);
      setOpen(false);
      return;
    }

    // Otherwise, use old behavior
    setOpen(false);

    // If notification has a document URL, open it in a new tab
    if (notification.metadata?.documentUrl) {
      window.open(notification.metadata.documentUrl, '_blank');
      return;
    }

    // Navigate based on notification type
    if (notification.relatedType === 'document' && notification.relatedId) {
      // Navigate to document
      if (notification.metadata?.caseId) {
        router.push(`/cases/${notification.metadata.caseId}/documents/${notification.relatedId}`);
      }
    } else if (notification.relatedType === 'case' && notification.relatedId) {
      router.push(`/cases/${notification.relatedId}`);
    }
  };

  const handleCorrectManually = () => {
    if (selectedNotification?.metadata?.documentUrl) {
      // TODO: Implementar corrección automática con comentarios
      console.log('Corrección automática con comentarios:', correctionComments);
      toast.info('Función de corrección automática en desarrollo');

      // Por ahora, abrir el documento para edición manual
      window.open(selectedNotification.metadata.documentUrl, '_blank');
      setDetailsOpen(false);
      setCorrectionComments('');
    }
  };

  const handleViewDocument = () => {
    if (selectedNotification?.metadata?.documentUrl) {
      window.open(selectedNotification.metadata.documentUrl, '_blank');
      setDetailsOpen(false);
      setCorrectionComments('');
    }
  };

  const handleDetailsOpenChange = (open: boolean) => {
    setDetailsOpen(open);
    if (!open) {
      setCorrectionComments('');
    }
  };

  const getEstadoBadgeColor = (estado: EstadoDocumento) => {
    switch (estado) {
      case EstadoDocumento.APTO:
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case EstadoDocumento.APTO_CON_OBSERVACIONES:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case EstadoDocumento.NO_APTO:
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getSeverityColor = (severidad?: 'alta' | 'media' | 'baja') => {
    switch (severidad) {
      case 'alta':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'media':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'baja':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'document_completed':
        return <FileText className="h-4 w-4" />;
      case 'document_failed':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'document_completed':
        return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
      case 'document_failed':
        return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  return (
    <>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white dark:bg-red-600">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="font-semibold">Notificaciones</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="h-auto gap-1.5 p-0 text-xs text-muted-foreground hover:text-foreground"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Marcar todas como leídas
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No hay notificaciones
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    'flex cursor-pointer gap-3 p-4 transition-colors hover:bg-muted/50',
                    !notification.isRead && 'bg-primary/5 dark:bg-primary/10'
                  )}
                >
                  <div className={cn(
                    'mt-0.5 rounded-full p-2 flex-shrink-0',
                    getIconColor(notification.type)
                  )}>
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <p className="text-sm font-medium leading-tight">
                      {notification.title}
                    </p>
                    <p className="text-sm text-muted-foreground leading-tight">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                        locale: es,
                      })}
                    </p>
                  </div>
                  <div className="flex items-start pt-1">
                    {!notification.isRead ? (
                      <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0"></div>
                    ) : (
                      <Check className="h-4 w-4 text-muted-foreground/50 flex-shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>

    {/* Details Dialog */}
    <Dialog open={detailsOpen} onOpenChange={handleDetailsOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Análisis del Documento
          </DialogTitle>
          <DialogDescription>
            Revisa el estado y las recomendaciones del documento generado
          </DialogDescription>
        </DialogHeader>

        {selectedNotification && selectedNotification.metadata && (
          <div className="space-y-4">
            {/* Estado y Riesgo */}
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-muted-foreground">Estado</label>
                <div className="mt-1">
                  <Badge className={cn('text-xs', getEstadoBadgeColor(selectedNotification.metadata.estado!))}>
                    {selectedNotification.metadata.estado?.replace(/_/g, ' ')}
                  </Badge>
                </div>
              </div>
              {selectedNotification.metadata.riesgo && (
                <div className="flex-1">
                  <label className="text-sm font-medium text-muted-foreground">Riesgo Jurídico</label>
                  <p className="mt-1 text-sm">{selectedNotification.metadata.riesgo}</p>
                </div>
              )}
            </div>

            {/* Observaciones Generales */}
            {selectedNotification.metadata.observacionesGenerales && (
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <Info className="h-4 w-4" />
                  Observaciones Generales
                </label>
                <p className="mt-1 text-sm bg-muted/50 p-3 rounded-md">
                  {selectedNotification.metadata.observacionesGenerales}
                </p>
              </div>
            )}

            {/* Hallazgos */}
            {(() => {
              // Extraer hallazgos - manejar diferentes estructuras posibles
              let hallazgos: any = selectedNotification.metadata.hallazgos || [];

              // Si hallazgos es un array con un objeto que contiene HALLAZGOS, extraerlo
              if (hallazgos.length > 0 && hallazgos[0]?.HALLAZGOS) {
                hallazgos = hallazgos[0].HALLAZGOS;
              }

              // Filtrar arrays vacíos
              hallazgos = hallazgos.filter((h: any) => h && (typeof h === 'object') && !Array.isArray(h));

              return hallazgos.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    Hallazgos ({hallazgos.length})
                  </label>
                  <div className="mt-2 space-y-2">
                    {hallazgos.map((hallazgo: any, index: number) => {
                      // Soportar ambos formatos: minúsculas (original) y MAYÚSCULAS (n8n)
                      const seccion = hallazgo.SECCION || hallazgo.seccion;
                      const tipo = hallazgo.TIPO;
                      const descripcion = hallazgo.DESCRIPCION || hallazgo.descripcion;
                      const gravedad = hallazgo.GRAVEDAD || hallazgo.severidad;
                      const recomendacion = hallazgo.recomendacion;
                      const requiereCorreccion = hallazgo.REQUIERE_CORRECCION;

                    return (
                      <div key={index} className="border rounded-md p-3 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            {seccion && (
                              <span className="text-xs font-medium text-primary">{seccion}</span>
                            )}
                            {tipo && (
                              <span className="text-xs text-muted-foreground ml-2">• {tipo}</span>
                            )}
                          </div>
                          {gravedad && (
                            <Badge className={cn('text-xs', getSeverityColor(gravedad.toLowerCase() as 'alta' | 'media' | 'baja'))}>
                              {gravedad}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm">{descripcion}</p>
                        {recomendacion && (
                          <p className="text-xs text-muted-foreground mt-1">
                            <strong>Recomendación:</strong> {recomendacion}
                          </p>
                        )}
                        {requiereCorreccion && (
                          <Badge variant="destructive" className="text-xs mt-1">
                            Requiere Corrección
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              );
            })()}

            {/* Campos Faltantes */}
            {selectedNotification.metadata.camposFaltantes && selectedNotification.metadata.camposFaltantes.length > 0 && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Campos Faltantes ({selectedNotification.metadata.camposFaltantes.length})
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedNotification.metadata.camposFaltantes.map((campo, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {campo}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Variables No Reemplazadas */}
            {selectedNotification.metadata.variablesNoReemplazadas && selectedNotification.metadata.variablesNoReemplazadas.length > 0 && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Variables no reemplazadas ({selectedNotification.metadata.variablesNoReemplazadas.length})
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedNotification.metadata.variablesNoReemplazadas.map((variable, index) => (
                    <Badge key={index} variant="destructive" className="text-xs font-mono">
                      {variable}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Recomendación Final */}
            {selectedNotification.metadata.recomendacionFinal && (
              <div>
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <Lightbulb className="h-4 w-4" />
                  Recomendación Final
                </label>
                <div className="mt-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 rounded-md">
                  <p className="text-sm text-blue-900 dark:text-blue-100">
                    {selectedNotification.metadata.recomendacionFinal}
                  </p>
                </div>
              </div>
            )}

            {/* Comentarios adicionales para corrección */}
            {selectedNotification.metadata.estado === EstadoDocumento.APTO_CON_OBSERVACIONES && (
              <div className="space-y-2">
                <Label htmlFor="correctionComments" className="text-sm font-medium">
                  Comentarios adicionales para la corrección (opcional)
                </Label>
                <Textarea
                  id="correctionComments"
                  placeholder="Agrega instrucciones o notas específicas sobre cómo corregir los hallazgos encontrados..."
                  value={correctionComments}
                  onChange={(e) => setCorrectionComments(e.target.value)}
                  rows={3}
                  className="text-sm"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4 border-t">
              {selectedNotification.metadata.estado === EstadoDocumento.APTO_CON_OBSERVACIONES && (
                <Button onClick={handleCorrectManually} className="flex-1 gap-2">
                  <Edit className="h-4 w-4" />
                  Corregir Automaticamente
                </Button>
              )}
              <Button
                onClick={handleViewDocument}
                variant={selectedNotification.metadata.estado === EstadoDocumento.APTO_CON_OBSERVACIONES ? 'outline' : 'default'}
                className="flex-1 gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                Editar Documento
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
