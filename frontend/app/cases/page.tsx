'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { CaseList } from '@/components/cases/CaseList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { casesApi } from '@/lib/api/cases';
import { Case, CaseStatus, CaseType } from '@/lib/types';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function CasesPage() {
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<CaseType | 'all'>('all');

  useEffect(() => {
    loadCases();
  }, [statusFilter, typeFilter]);

  const loadCases = async () => {
    try {
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (typeFilter !== 'all') params.caseType = typeFilter;
      if (search) params.search = search;

      const response = await casesApi.getAll(params);
      setCases(response.data || response as any);
    } catch (error) {
      toast.error('Error al cargar casos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await casesApi.delete(id);
      toast.success('Caso eliminado exitosamente');
      loadCases();
    } catch (error) {
      toast.error('Error al eliminar caso');
      console.error(error);
    }
  };

  const handleSearch = () => {
    loadCases();
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Casos</h1>
            <p className="text-muted-foreground">
              Gestión de casos legales
            </p>
          </div>
          <Button onClick={() => router.push('/cases/new')}>
            <Plus className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Nuevo Caso</span>
            <span className="sm:hidden">Nuevo</span>
          </Button>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex-1 flex gap-2">
            <Input
              placeholder="Buscar casos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value={CaseStatus.INTAKE}>Intake</SelectItem>
                <SelectItem value={CaseStatus.EN_PROCESO}>En Proceso</SelectItem>
                <SelectItem value={CaseStatus.EN_REVISION}>En Revisión</SelectItem>
                <SelectItem value={CaseStatus.CERRADO}>Cerrado</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value as any)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los tipos</SelectItem>
                <SelectItem value={CaseType.TUTELA}>Tutela</SelectItem>
                <SelectItem value={CaseType.DERECHO_PETICION}>Derecho de Petición</SelectItem>
                <SelectItem value={CaseType.ACCION_POPULAR}>Acción Popular</SelectItem>
                <SelectItem value={CaseType.OTROS}>Otros</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <CaseList cases={cases} onDelete={handleDelete} />
        )}
      </div>
    </MainLayout>
  );
}
