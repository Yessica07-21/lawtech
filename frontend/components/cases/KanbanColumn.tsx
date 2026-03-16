'use client';

import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Case } from '@/lib/types';
import { KanbanCard } from './KanbanCard';
import { cn } from '@/lib/utils';

interface KanbanColumnProps {
  id: string;
  title: string;
  color: string;
  count: number;
  cases: Case[];
}

export function KanbanColumn({
  id,
  title,
  color,
  count,
  cases,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <div className="flex flex-col">
      <div className="mb-3">
        <div className={cn('inline-block px-3 py-1 rounded-t-lg text-white text-sm font-medium', color)}>
          {title}
        </div>
        <div className="text-sm text-muted-foreground mt-1">
          {count} {count === 1 ? 'caso' : 'casos'}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-lg border-2 border-dashed p-2 transition-colors min-h-[500px]',
          isOver
            ? 'border-primary bg-primary/5 dark:bg-primary/10'
            : 'border-muted-foreground/20 bg-muted/20 dark:bg-muted/10'
        )}
      >
        <SortableContext
          items={cases.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {cases.map((caseItem) => (
              <KanbanCard key={caseItem.id} caseItem={caseItem} />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
