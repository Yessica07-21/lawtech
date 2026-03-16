'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { ClientForm } from '@/components/clients/ClientForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { clientsApi } from '@/lib/api/clients';
import { Client, UpdateClientDto } from '@/lib/types';
import { toast } from 'sonner';

export default function EditClientPage() {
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

  const handleSubmit = async (data: UpdateClientDto) => {
    try {
      await clientsApi.update(params.id as string, data);
      toast.success('Cliente actualizado exitosamente');
      router.push(`/clients/${params.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar cliente');
      throw error;
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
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
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Editar Cliente</h1>
          <p className="text-muted-foreground">
            Actualice la información del cliente
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
            <CardDescription>
              Modifique los datos del cliente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClientForm
              client={client}
              onSubmit={handleSubmit}
              onCancel={() => router.push(`/clients/${params.id}`)}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
