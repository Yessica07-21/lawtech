'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { CaseForm } from '@/components/cases/CaseForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { casesApi } from '@/lib/api/cases';
import { Case, UpdateCaseDto } from '@/lib/types';
import { toast } from 'sonner';

export default function EditCasePage() {
  const params = useParams();
  const router = useRouter();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCase();
  }, [params.id]);

  const loadCase = async () => {
    try {
      const data = await casesApi.getById(params.id as string);
      setCaseData(data);
    } catch (error) {
      toast.error('Error al cargar caso');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: UpdateCaseDto) => {
    try {
      await casesApi.update(params.id as string, data);
      toast.success('Caso actualizado exitosamente');
      router.push(`/cases/${params.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar caso');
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

  if (!caseData) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Caso no encontrado</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Editar Caso</h1>
          <p className="text-muted-foreground">
            Actualice la información del caso
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Caso</CardTitle>
            <CardDescription>
              Modifique los datos del caso legal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CaseForm
              caseData={caseData}
              onSubmit={handleSubmit}
              onCancel={() => router.push(`/cases/${params.id}`)}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
