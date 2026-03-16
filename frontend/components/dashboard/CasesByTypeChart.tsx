'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Case } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CasesByTypeChartProps {
  cases: Case[];
}

export function CasesByTypeChart({ cases }: CasesByTypeChartProps) {
  // Transform data for the chart
  const caseTypes = ['tutela', 'derecho_peticion', 'accion_popular', 'otros'];
  const statuses = ['intake', 'en_proceso', 'en_revision', 'cerrado'];

  const chartData = caseTypes.map((type) => {
    const dataPoint: any = {
      name: type.replace('_', ' ').charAt(0).toUpperCase() + type.replace('_', ' ').slice(1),
    };

    statuses.forEach((status) => {
      const count = cases.filter((c) => c.caseType === type && c.status === status).length;
      dataPoint[status] = count;
    });

    return dataPoint;
  });

  const statusColors = {
    intake: '#3b82f6', // blue
    en_proceso: '#f59e0b', // amber
    en_revision: '#8b5cf6', // purple
    cerrado: '#10b981', // green
  };

  const statusLabels = {
    intake: 'Intake',
    en_proceso: 'En Proceso',
    en_revision: 'En Revisión',
    cerrado: 'Cerrado',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Casos por Tipo y Estado</CardTitle>
        <CardDescription>Distribución de casos según tipo y estado actual</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="name"
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              formatter={(value) => statusLabels[value as keyof typeof statusLabels] || value}
            />
            {statuses.map((status) => (
              <Bar
                key={status}
                dataKey={status}
                fill={statusColors[status as keyof typeof statusColors]}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
