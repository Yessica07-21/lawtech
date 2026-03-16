import { useState, useEffect, useCallback } from 'react';
import { Fact, CreateFactDto, UpdateFactDto } from '@/lib/types';
import { factsApi } from '@/lib/api/facts';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api/error-handler';
import { ProcessedError } from '@/lib/api/types/errors';

export interface UseFactsReturn {
  facts: Fact[];
  loading: boolean;
  error: Error | null;
  createFact: (dto: CreateFactDto) => Promise<Fact | null>;
  updateFact: (id: string, dto: UpdateFactDto) => Promise<Fact | null>;
  deleteFact: (id: string) => Promise<boolean>;
  reloadFacts: () => Promise<void>;
  getFactById: (id: string) => Fact | undefined;
  relevantFacts: Fact[];
  factsByType: (type: string) => Fact[];
}

export function useFacts(caseId: string): UseFactsReturn {
  const [facts, setFacts] = useState<Fact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadFacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await factsApi.getAll(caseId);
      setFacts(data);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(extractErrorMessage(err));
      setError(error);
      // El interceptor de axios ya muestra el toast, evitar duplicados
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading facts:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    if (caseId) {
      loadFacts();
    }
  }, [caseId, loadFacts]);

  const createFact = useCallback(async (dto: CreateFactDto): Promise<Fact | null> => {
    try {
      const newFact = await factsApi.create(dto);
      setFacts(prevFacts => [...prevFacts, newFact]);
      toast.success('Hecho creado exitosamente');
      return newFact;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error creating fact:', err);
      }
      return null;
    }
  }, []);

  const updateFact = useCallback(async (id: string, dto: UpdateFactDto): Promise<Fact | null> => {
    try {
      const updatedFact = await factsApi.update(id, dto);
      setFacts(prevFacts =>
        prevFacts.map(fact => (fact.id === id ? updatedFact : fact))
      );
      toast.success('Hecho actualizado exitosamente');
      return updatedFact;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error updating fact:', err);
      }
      return null;
    }
  }, []);

  const deleteFact = useCallback(async (id: string): Promise<boolean> => {
    try {
      await factsApi.delete(id);
      setFacts(prevFacts => prevFacts.filter(fact => fact.id !== id));
      toast.success('Hecho eliminado exitosamente');
      return true;
    } catch (err: unknown) {
      // El interceptor de axios ya maneja el toast de error
      if (process.env.NODE_ENV === 'development') {
        console.error('Error deleting fact:', err);
      }
      return false;
    }
  }, []);

  const reloadFacts = async () => {
    await loadFacts();
  };

  const getFactById = (id: string): Fact | undefined => {
    return facts.find(fact => fact.id === id);
  };

  const relevantFacts = facts.filter(fact => fact.isRelevant);

  const factsByType = (type: string): Fact[] => {
    return facts.filter(fact => fact.type === type);
  };

  return {
    facts,
    loading,
    error,
    createFact,
    updateFact,
    deleteFact,
    reloadFacts,
    getFactById,
    relevantFacts,
    factsByType,
  };
}
