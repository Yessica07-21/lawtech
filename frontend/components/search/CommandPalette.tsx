'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { casesApi } from '@/lib/api/cases';
import { clientsApi } from '@/lib/api/clients';
import { documentsApi } from '@/lib/api/documents';
import { factsApi } from '@/lib/api/facts';
import { notesApi } from '@/lib/api/notes';
import { Case, Client, Document, Fact, Note } from '@/lib/types';
import {
  Briefcase,
  Users,
  FileText,
  List,
  StickyNote,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';

interface SearchResults {
  cases: Case[];
  clients: Client[];
  documents: Document[];
  facts: Fact[];
  notes: Note[];
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<SearchResults>({
    cases: [],
    clients: [],
    documents: [],
    facts: [],
    notes: [],
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Keyboard shortcut handler
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Search functionality
  const performSearch = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setResults({
        cases: [],
        clients: [],
        documents: [],
        facts: [],
        notes: [],
      });
      return;
    }

    setLoading(true);
    try {
      const [casesData, clientsData, documentsData, factsData, notesData] = await Promise.all([
        casesApi.getAll({ search: query, limit: 5 }).catch(() => ({ data: [] })),
        clientsApi.getAll().catch(() => []),
        documentsApi.getAll().catch(() => []),
        factsApi.getAll().catch(() => []),
        notesApi.getAll().catch(() => []),
      ]);

      const lowerQuery = query.toLowerCase();

      setResults({
        cases: casesData.data || [],
        clients: clientsData.filter((client: Client) =>
          client.name.toLowerCase().includes(lowerQuery) ||
          client.email.toLowerCase().includes(lowerQuery)
        ).slice(0, 5),
        documents: documentsData.filter((doc: Document) =>
          doc.title.toLowerCase().includes(lowerQuery)
        ).slice(0, 5),
        facts: factsData.filter((fact: Fact) =>
          fact.content.toLowerCase().includes(lowerQuery)
        ).slice(0, 5),
        notes: notesData.filter((note: Note) =>
          note.content.toLowerCase().includes(lowerQuery)
        ).slice(0, 5),
      });
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Error al buscar');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, performSearch]);

  const handleSelect = useCallback((type: string, id: string) => {
    setOpen(false);
    setSearch('');

    switch (type) {
      case 'case':
        router.push(`/cases/${id}`);
        break;
      case 'client':
        router.push(`/clients/${id}`);
        break;
      case 'document':
        router.push(`/documents/${id}`);
        break;
      case 'fact':
        // Navigate to the case that contains this fact
        const fact = results.facts.find(f => f.id === id);
        if (fact?.caseId) {
          router.push(`/cases/${fact.caseId}#facts`);
        }
        break;
      case 'note':
        // Navigate to the case that contains this note
        const note = results.notes.find(n => n.id === id);
        if (note?.caseId) {
          router.push(`/cases/${note.caseId}#notes`);
        }
        break;
    }
  }, [router, results]);

  const totalResults =
    results.cases.length +
    results.clients.length +
    results.documents.length +
    results.facts.length +
    results.notes.length;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Buscar casos, clientes, documentos, hechos, notas..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        {loading && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Buscando...
          </div>
        )}

        {!loading && search.length >= 2 && totalResults === 0 && (
          <CommandEmpty>No se encontraron resultados.</CommandEmpty>
        )}

        {!loading && results.cases.length > 0 && (
          <>
            <CommandGroup heading="Casos">
              {results.cases.map((caseItem) => (
                <CommandItem
                  key={caseItem.id}
                  value={`case-${caseItem.id}`}
                  onSelect={() => handleSelect('case', caseItem.id)}
                  className="flex items-start gap-2"
                >
                  <Briefcase className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{caseItem.title}</div>
                    {caseItem.description && (
                      <div className="text-xs text-muted-foreground line-clamp-1">
                        {caseItem.description}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground mt-1">
                      {caseItem.caseType} • {caseItem.status}
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {!loading && results.clients.length > 0 && (
          <>
            <CommandGroup heading="Clientes">
              {results.clients.map((client) => (
                <CommandItem
                  key={client.id}
                  value={`client-${client.id}`}
                  onSelect={() => handleSelect('client', client.id)}
                  className="flex items-start gap-2"
                >
                  <Users className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{client.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {client.email} • {client.documentId}
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {!loading && results.documents.length > 0 && (
          <>
            <CommandGroup heading="Documentos">
              {results.documents.map((document) => (
                <CommandItem
                  key={document.id}
                  value={`document-${document.id}`}
                  onSelect={() => handleSelect('document', document.id)}
                  className="flex items-start gap-2"
                >
                  <FileText className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{document.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {document.documentType} • {document.status}
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {!loading && results.facts.length > 0 && (
          <>
            <CommandGroup heading="Hechos">
              {results.facts.map((fact) => (
                <CommandItem
                  key={fact.id}
                  value={`fact-${fact.id}`}
                  onSelect={() => handleSelect('fact', fact.id)}
                  className="flex items-start gap-2"
                >
                  <List className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm line-clamp-2">{fact.content}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {fact.type} {fact.isRelevant && '• Relevante'}
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {!loading && results.notes.length > 0 && (
          <CommandGroup heading="Notas">
            {results.notes.map((note) => (
              <CommandItem
                key={note.id}
                value={`note-${note.id}`}
                onSelect={() => handleSelect('note', note.id)}
                className="flex items-start gap-2"
              >
                <StickyNote className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex-1">
                  <div className="text-sm line-clamp-2">{note.content}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
