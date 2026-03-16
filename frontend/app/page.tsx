'use client';

import { useEffect, useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { casesApi } from '@/lib/api/cases';
import { clientsApi } from '@/lib/api/clients';
import { Case, Client } from '@/lib/types';
import { toast } from 'sonner';
import { Users, Briefcase, FileText, TrendingUp } from 'lucide-react';
import { format, subDays, subMonths, subYears, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CasesByTypeChart } from '@/components/dashboard/CasesByTypeChart';
import { CasesTrendChart } from '@/components/dashboard/CasesTrendChart';
import { CasesDistributionChart } from '@/components/dashboard/CasesDistributionChart';
import { DateRangeFilter, DateRange } from '@/components/dashboard/DateRangeFilter';

export default function DashboardPage() {
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>('month');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [casesData, clientsData] = await Promise.all([
        casesApi.getAll({ limit: 100 }), // Increased limit for better filtering
        clientsApi.getAll(),
      ]);
      setCases(casesData.data || casesData as unknown);
      setClients(clientsData);
    } catch (error) {
      toast.error('Error al cargar datos del dashboard');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Filter cases based on selected date range
  const filteredCases = useMemo(() => {
    if (dateRange === 'all') return cases;

    const now = new Date();
    let cutoffDate: Date;

    switch (dateRange) {
      case 'week':
        cutoffDate = subDays(now, 7);
        break;
      case 'month':
        cutoffDate = subMonths(now, 1);
        break;
      case 'quarter':
        cutoffDate = subMonths(now, 3);
        break;
      case 'year':
        cutoffDate = subYears(now, 1);
        break;
      default:
        return cases;
    }

    return cases.filter((c) => isAfter(new Date(c.createdAt), cutoffDate));
  }, [cases, dateRange]);

  const stats = {
    totalClients: clients.length,
    totalCases: filteredCases.length,
    activeCases: filteredCases.filter(c => c.status !== 'cerrado').length,
    closedCases: filteredCases.filter(c => c.status === 'cerrado').length,
  };

  const recentCases = filteredCases.slice(0, 5);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Bienvenido al portal de gestión de casos legales
            </p>
          </div>
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
        </div>

        {loading ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Clientes"
              value={stats.totalClients}
              description="Clientes registrados"
              icon={Users}
              trend={{ value: 12, isPositive: true }}
            />
            <StatsCard
              title="Total Casos"
              value={stats.totalCases}
              description="Casos en el sistema"
              icon={Briefcase}
              trend={{ value: 8, isPositive: true }}
            />
            <StatsCard
              title="Casos Activos"
              value={stats.activeCases}
              description="En proceso o revisión"
              icon={TrendingUp}
              trend={{ value: 5, isPositive: true }}
            />
            <StatsCard
              title="Casos Cerrados"
              value={stats.closedCases}
              description="Casos finalizados"
              icon={FileText}
              trend={{ value: 3, isPositive: false }}
            />
          </div>
        )}

        {/* Charts Section */}
        {loading ? (
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            <Skeleton className="h-[400px]" />
            <Skeleton className="h-[400px]" />
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            <CasesByTypeChart cases={filteredCases} />
            <CasesDistributionChart cases={filteredCases} />
          </div>
        )}

        {loading ? (
          <Skeleton className="h-[400px]" />
        ) : (
          <CasesTrendChart cases={filteredCases} />
        )}

        {/* Recent Cases Section */}
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Casos Recientes</CardTitle>
              <CardDescription>Últimos casos agregados al sistema</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : recentCases.length > 0 ? (
                <div className="space-y-3">
                  {recentCases.map((caseItem) => (
                    <div
                      key={caseItem.id}
                      className="flex justify-between items-start p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => router.push(`/cases/${caseItem.id}`)}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{caseItem.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {caseItem.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(caseItem.createdAt), 'dd/MM/yyyy', { locale: es })}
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
                  No hay casos registrados
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distribución por Tipo</CardTitle>
              <CardDescription>Casos por tipo de acción legal</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <div className="space-y-3">
                  {['tutela', 'derecho_peticion', 'accion_popular', 'otros'].map((type) => {
                    const count = filteredCases.filter((c) => c.caseType === type).length;
                    const percentage = filteredCases.length > 0 ? (count / filteredCases.length) * 100 : 0;
                    return (
                      <div key={type} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="capitalize">{type.replace('_', ' ')}</span>
                          <span className="text-muted-foreground">{count} casos</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
