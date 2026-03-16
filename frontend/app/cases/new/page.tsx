'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { CaseForm } from '@/components/cases/CaseForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { casesApi } from '@/lib/api/cases';
import { CreateCaseDto, UpdateCaseDto } from '@/lib/types';
import { toast } from 'sonner';

function NewCaseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clientId = searchParams.get('clientId') || undefined;

  const handleSubmit = async (data: CreateCaseDto | UpdateCaseDto) => {
    try {
      await casesApi.create(data as CreateCaseDto);
      toast.success('Caso creado exitosamente');
      router.push('/cases');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear caso');
      throw error;
    }
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Nuevo Caso</h1>
          <p className="text-muted-foreground">
            Complete el formulario para registrar un nuevo caso
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Caso</CardTitle>
            <CardDescription>
              Ingrese los datos del caso legal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CaseForm
              onSubmit={handleSubmit}
              onCancel={() => router.push('/cases')}
              preselectedClientId={clientId}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

export default function NewCasePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <NewCaseContent />
    </Suspense>
  );
}
