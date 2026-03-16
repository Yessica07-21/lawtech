'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { clientsApi } from '@/lib/api/clients';
import { Client, Case } from '@/lib/types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Edit, Briefcase, Mail, Phone, FileText } from 'lucide-react';

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClient();
  }, [params.id]);

  const loadClient = async () => {
    try {
      const data = await clientsApi.getById(params.id as string);
      setClient(data);
    } catch (error) {
      toast.error('Error al cargar cliente');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      </MainLayout>
    );
  }

  if (!client) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Cliente no encontrado</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{client.name}</h1>
            <p className="text-muted-foreground">Documento: {client.documentId}</p>
          </div>
          <Button onClick={() => router.push(`/clients/${client.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Editar
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Información de Contacto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{client.phone}</span>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Fecha de registro: {format(new Date(client.createdAt), 'dd/MM/yyyy', { locale: es })}
                </p>
                <p className="text-sm text-muted-foreground">
                  Última actualización: {format(new Date(client.updatedAt), 'dd/MM/yyyy', { locale: es })}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Casos Asociados</CardTitle>
                <Button
                  size="sm"
                  onClick={() => router.push(`/cases/new?clientId=${client.id}`)}
                >
                  <Briefcase className="mr-2 h-4 w-4" />
                  Nuevo Caso
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {client.cases && client.cases.length > 0 ? (
                <div className="space-y-3">
                  {client.cases.map((caseItem: Case) => (
                    <div
                      key={caseItem.id}
                      className="flex justify-between items-start p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                      onClick={() => router.push(`/cases/${caseItem.id}`)}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{caseItem.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {caseItem.description}
                        </p>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {caseItem.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No hay casos asociados a este cliente
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
