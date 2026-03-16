'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Case, CreateCaseDto, UpdateCaseDto, CaseType, CaseStatus, Client } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import { clientsApi } from '@/lib/api/clients';
import { toast } from 'sonner';

interface CaseFormProps {
  caseData?: Case;
  onSubmit: (data: CreateCaseDto | UpdateCaseDto) => Promise<void>;
  onCancel: () => void;
  preselectedClientId?: string;
}

export function CaseForm({ caseData, onSubmit, onCancel, preselectedClientId }: CaseFormProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState(caseData?.title || '');
  const [description, setDescription] = useState(caseData?.description || '');
  const [caseType, setCaseType] = useState<CaseType>(caseData?.caseType || CaseType.TUTELA);
  const [status, setStatus] = useState<CaseStatus>(caseData?.status || CaseStatus.INTAKE);
  const [clientId, setClientId] = useState(caseData?.clientId || preselectedClientId || '');
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingClients, setLoadingClients] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (caseData) {
      setTitle(caseData.title);
      setDescription(caseData.description);
      setCaseType(caseData.caseType);
      setStatus(caseData.status);
      setClientId(caseData.clientId);
    }
  }, [caseData]);

  const loadClients = async () => {
    try {
      const data = await clientsApi.getAll();
      setClients(data);
    } catch (error) {
      toast.error('Error al cargar clientes');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    try {
      const data: CreateCaseDto | UpdateCaseDto = caseData
        ? ({ title, description, caseType, status, clientId } as UpdateCaseDto)
        : ({ title, description, caseType, status, clientId, createdById: user.id } as CreateCaseDto);

      await onSubmit(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="clientId">Cliente</Label>
        <Select
          value={clientId}
          onValueChange={setClientId}
          disabled={loadingClients || !!preselectedClientId}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione un cliente" />
          </SelectTrigger>
          <SelectContent>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.id}>
                {client.name} - {client.documentId}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Título del caso</Label>
        <Input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Ej: Tutela por derecho a la salud"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          placeholder="Describa el caso detalladamente..."
          rows={5}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="caseType">Tipo de caso</Label>
          <Select value={caseType} onValueChange={(value) => setCaseType(value as CaseType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CaseType.TUTELA}>Tutela</SelectItem>
              <SelectItem value={CaseType.DERECHO_PETICION}>Derecho de Petición</SelectItem>
              <SelectItem value={CaseType.ACCION_POPULAR}>Acción Popular</SelectItem>
              <SelectItem value={CaseType.OTROS}>Otros</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Estado</Label>
          <Select value={status} onValueChange={(value) => setStatus(value as CaseStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CaseStatus.INTAKE}>Intake</SelectItem>
              <SelectItem value={CaseStatus.EN_PROCESO}>En Proceso</SelectItem>
              <SelectItem value={CaseStatus.EN_REVISION}>En Revisión</SelectItem>
              <SelectItem value={CaseStatus.CERRADO}>Cerrado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading || !clientId}>
          {loading ? 'Guardando...' : caseData ? 'Actualizar' : 'Crear'}
        </Button>
      </div>
    </form>
  );
}
