'use client';

import { MainLayout } from '@/components/layout/MainLayout';
import { ClientForm } from '@/components/clients/ClientForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { clientsApi } from '@/lib/api/clients';
import { CreateClientDto, UpdateClientDto } from '@/lib/types';
import { toast } from 'sonner';

export default function NewClientPage() {
  const router = useRouter();

  const handleSubmit = async (data: CreateClientDto | UpdateClientDto) => {
    try {
      await clientsApi.create(data as CreateClientDto);
      toast.success('Cliente creado exitosamente');
      router.push('/clients');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear cliente');
      throw error;
    }
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Nuevo Cliente</h1>
          <p className="text-muted-foreground">
            Complete el formulario para registrar un nuevo cliente
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
            <CardDescription>
              Ingrese los datos del cliente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClientForm
              onSubmit={handleSubmit}
              onCancel={() => router.push('/clients')}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
