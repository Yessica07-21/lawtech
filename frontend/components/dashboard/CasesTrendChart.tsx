'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Case } from '@/lib/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';

interface CasesTrendChartProps {
  cases: Case[];
}

export function CasesTrendChart({ cases }: CasesTrendChartProps) {
  // Get last 6 months
  const endDate = new Date();
  const startDate = subMonths(endDate, 5);

  const months = eachMonthOfInterval({
    start: startOfMonth(startDate),
    end: endOfMonth(endDate),
  });

  const chartData = months.map((month) => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);

    const createdInMonth = cases.filter((c) => {
      const createdDate = new Date(c.createdAt);
      return createdDate >= monthStart && createdDate <= monthEnd;
    }).length;

    const closedInMonth = cases.filter((c) => {
      const createdDate = new Date(c.createdAt);
      return (
        createdDate >= monthStart &&
        createdDate <= monthEnd &&
        c.status === 'cerrado'
      );
    }).length;

    const activeInMonth = createdInMonth - closedInMonth;

    return {
      name: format(month, 'MMM yyyy', { locale: es }),
      creados: createdInMonth,
      activos: activeInMonth,
      cerrados: closedInMonth,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evolución de Casos</CardTitle>
        <CardDescription>Tendencia de casos en los últimos 6 meses</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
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
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Line
              type="monotone"
              dataKey="creados"
              name="Creados"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="activos"
              name="Activos"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: '#f59e0b', r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="cerrados"
              name="Cerrados"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
