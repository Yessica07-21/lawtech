'use client';

import { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Case, CaseTag } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GripVertical, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { useRouter } from 'next/navigation';
import { TagBadge } from '@/components/tags/TagBadge';
import { tagsApi } from '@/lib/api/tags';

interface KanbanCardProps {
  caseItem: Case;
}

export function KanbanCard({ caseItem }: KanbanCardProps) {
  const router = useRouter();
  const [caseTags, setCaseTags] = useState<CaseTag[]>([]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: caseItem.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    loadCaseTags();
  }, [caseItem.id]);

  const loadCaseTags = async () => {
    try {
      const tags = await tagsApi.getCaseTags(caseItem.id);
      setCaseTags(tags);
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const getCaseTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      tutela: 'Tutela',
      derecho_peticion: 'Derecho de Petición',
      accion_popular: 'Acción Popular',
      otros: 'Otros',
    };
    return labels[type] || type;
  };

  const getCaseTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      tutela: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
      derecho_peticion: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
      accion_popular: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
      otros: 'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300',
    };
    return colors[type] || colors.otros;
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md',
        isDragging && 'opacity-50 shadow-lg'
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute left-2 top-2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      <div
        className="cursor-pointer pl-4"
        onClick={() => router.push(`/cases/${caseItem.id}`)}
      >
        <div className="mb-2">
          <span
            className={cn(
              'inline-block px-2 py-0.5 rounded text-xs font-medium',
              getCaseTypeColor(caseItem.caseType)
            )}
          >
            {getCaseTypeLabel(caseItem.caseType)}
          </span>
        </div>

        <h3 className="font-medium text-sm line-clamp-2 mb-2">
          {caseItem.title}
        </h3>

        {caseItem.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {caseItem.description}
          </p>
        )}

        {caseTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {caseTags.slice(0, 2).map((caseTag) => (
              caseTag.tag && (
                <TagBadge key={caseTag.id} tag={caseTag.tag} size="small" />
              )
            ))}
            {caseTags.length > 2 && (
              <span className="text-xs text-muted-foreground px-1">
                +{caseTags.length - 2}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3" />
            <span className="truncate max-w-[120px]">
              {caseItem.client?.name || 'Sin cliente'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>
              {format(new Date(caseItem.createdAt), 'dd MMM', { locale: es })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
