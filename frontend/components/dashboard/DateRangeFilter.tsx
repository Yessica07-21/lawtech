'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type DateRange = 'week' | 'month' | 'quarter' | 'year' | 'all';

interface DateRangeFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const rangeLabels: Record<DateRange, string> = {
  week: 'Última semana',
  month: 'Último mes',
  quarter: 'Último trimestre',
  year: 'Último año',
  all: 'Todo el tiempo',
};

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Calendar className="h-4 w-4" />
          {rangeLabels[value]}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(rangeLabels) as DateRange[]).map((range) => (
          <DropdownMenuItem
            key={range}
            onClick={() => onChange(range)}
            className={value === range ? 'bg-muted' : ''}
          >
            {rangeLabels[range]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
