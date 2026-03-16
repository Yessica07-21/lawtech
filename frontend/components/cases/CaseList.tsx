'use client';

import { useState, useEffect } from 'react';
import { Case, CaseTag } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { TagBadge } from '@/components/tags/TagBadge';
import { MoreVertical, Eye, Edit, Trash2, User, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { tagsApi } from '@/lib/api/tags';

interface CaseListProps {
  cases: Case[];
  onDelete: (id: string) => void;
}

const statusColors = {
  intake: 'bg-blue-100 text-blue-800',
  en_proceso: 'bg-yellow-100 text-yellow-800',
  en_revision: 'bg-purple-100 text-purple-800',
  cerrado: 'bg-gray-100 text-gray-800',
};

const typeLabels = {
  tutela: 'Tutela',
  derecho_peticion: 'Derecho de Petición',
  accion_popular: 'Acción Popular',
  otros: 'Otros',
};

export function CaseList({ cases, onDelete }: CaseListProps) {
  const router = useRouter();
  const [caseTagsMap, setCaseTagsMap] = useState<Record<string, CaseTag[]>>({});

  useEffect(() => {
    loadAllCaseTags();
  }, [cases]);

  const loadAllCaseTags = async () => {
    const tagsMap: Record<string, CaseTag[]> = {};
    for (const caseItem of cases) {
      try {
        const tags = await tagsApi.getCaseTags(caseItem.id);
        tagsMap[caseItem.id] = tags;
      } catch (error) {
        console.error(`Error loading tags for case ${caseItem.id}:`, error);
        tagsMap[caseItem.id] = [];
      }
    }
    setCaseTagsMap(tagsMap);
  };

  if (cases.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No hay casos registrados</p>
      </div>
    );
  }

  const CaseActions = ({ caseItem }: { caseItem: Case }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => router.push(`/cases/${caseItem.id}`)}>
          <Eye className="mr-2 h-4 w-4" />
          Ver detalles
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`/cases/${caseItem.id}/edit`)}>
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            if (confirm('¿Está seguro de eliminar este caso?')) {
              onDelete(caseItem.id);
            }
          }}
          className="text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      {/* Mobile View - Cards */}
      <div className="md:hidden space-y-4">
        {cases.map((caseItem) => (
          <Card
            key={caseItem.id}
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => router.push(`/cases/${caseItem.id}`)}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-base">{caseItem.title}</CardTitle>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {caseItem.description}
                  </p>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <CaseActions caseItem={caseItem} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline">{typeLabels[caseItem.caseType]}</Badge>
                <Badge className={statusColors[caseItem.status]}>
                  {caseItem.status.replace('_', ' ')}
                </Badge>
              </div>

              {caseTagsMap[caseItem.id]?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {caseTagsMap[caseItem.id].map((caseTag) => (
                    caseTag.tag && (
                      <TagBadge key={caseTag.id} tag={caseTag.tag} size="small" />
                    )
                  ))}
                </div>
              )}

              {caseItem.client && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>{caseItem.client.name}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(caseItem.createdAt), 'dd/MM/yyyy', { locale: es })}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop View - Table */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Fecha de creación</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((caseItem) => (
              <TableRow key={caseItem.id}>
                <TableCell className="font-medium">
                  <div>
                    <p>{caseItem.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {caseItem.description}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  {caseItem.client ? (
                    <div>
                      <p>{caseItem.client.name}</p>
                      <p className="text-sm text-muted-foreground">{caseItem.client.documentId}</p>
                    </div>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {typeLabels[caseItem.caseType]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[caseItem.status]}>
                    {caseItem.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  {caseTagsMap[caseItem.id]?.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {caseTagsMap[caseItem.id].slice(0, 3).map((caseTag) => (
                        caseTag.tag && (
                          <TagBadge key={caseTag.id} tag={caseTag.tag} size="small" />
                        )
                      ))}
                      {caseTagsMap[caseItem.id].length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{caseTagsMap[caseItem.id].length - 3}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  {format(new Date(caseItem.createdAt), 'dd/MM/yyyy', { locale: es })}
                </TableCell>
                <TableCell>
                  <CaseActions caseItem={caseItem} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
