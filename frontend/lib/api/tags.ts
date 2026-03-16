import { apiClient } from './client';
import { Tag, CreateTagDto, UpdateTagDto, CaseTag } from '@/lib/types';

// TODO: Replace with real API endpoints when backend is ready
// This is a MOCK implementation using localStorage for development

const STORAGE_KEY_TAGS = 'lawtech_tags';
const STORAGE_KEY_CASE_TAGS = 'lawtech_case_tags';

// Helper functions for localStorage mock
const getStoredTags = (): Tag[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY_TAGS);
  return stored ? JSON.parse(stored) : [];
};

const setStoredTags = (tags: Tag[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_TAGS, JSON.stringify(tags));
};

const getStoredCaseTags = (): CaseTag[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY_CASE_TAGS);
  return stored ? JSON.parse(stored) : [];
};

const setStoredCaseTags = (caseTags: CaseTag[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_CASE_TAGS, JSON.stringify(caseTags));
};

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const tagsApi = {
  // Tags CRUD
  getAll: async (): Promise<Tag[]> => {
    // TODO: Replace with real API call
    // const response = await apiClient.get<Tag[]>('/tags');
    // return response.data;

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getStoredTags());
      }, 100);
    });
  },

  getById: async (id: string): Promise<Tag> => {
    // TODO: Replace with real API call
    // const response = await apiClient.get<Tag>(`/tags/${id}`);
    // return response.data;

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const tags = getStoredTags();
        const tag = tags.find(t => t.id === id);
        if (tag) {
          resolve(tag);
        } else {
          reject(new Error('Tag not found'));
        }
      }, 100);
    });
  },

  create: async (data: CreateTagDto): Promise<Tag> => {
    // TODO: Replace with real API call
    // const response = await apiClient.post<Tag>('/tags', data);
    // return response.data;

    return new Promise((resolve) => {
      setTimeout(() => {
        const tags = getStoredTags();
        const newTag: Tag = {
          id: generateId(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        tags.push(newTag);
        setStoredTags(tags);
        resolve(newTag);
      }, 100);
    });
  },

  update: async (id: string, data: UpdateTagDto): Promise<Tag> => {
    // TODO: Replace with real API call
    // const response = await apiClient.patch<Tag>(`/tags/${id}`, data);
    // return response.data;

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const tags = getStoredTags();
        const index = tags.findIndex(t => t.id === id);
        if (index !== -1) {
          tags[index] = {
            ...tags[index],
            ...data,
            updatedAt: new Date().toISOString(),
          };
          setStoredTags(tags);
          resolve(tags[index]);
        } else {
          reject(new Error('Tag not found'));
        }
      }, 100);
    });
  },

  delete: async (id: string): Promise<void> => {
    // TODO: Replace with real API call
    // await apiClient.delete(`/tags/${id}`);

    return new Promise((resolve) => {
      setTimeout(() => {
        const tags = getStoredTags();
        const filtered = tags.filter(t => t.id !== id);
        setStoredTags(filtered);

        // Also remove all case-tag associations
        const caseTags = getStoredCaseTags();
        const filteredCaseTags = caseTags.filter(ct => ct.tagId !== id);
        setStoredCaseTags(filteredCaseTags);

        resolve();
      }, 100);
    });
  },

  // Case-Tag associations
  getCaseTags: async (caseId: string): Promise<CaseTag[]> => {
    // TODO: Replace with real API call
    // const response = await apiClient.get<CaseTag[]>(`/cases/${caseId}/tags`);
    // return response.data;

    return new Promise((resolve) => {
      setTimeout(() => {
        const caseTags = getStoredCaseTags();
        const tags = getStoredTags();
        const filtered = caseTags
          .filter(ct => ct.caseId === caseId)
          .map(ct => ({
            ...ct,
            tag: tags.find(t => t.id === ct.tagId),
          }));
        resolve(filtered);
      }, 100);
    });
  },

  addTagToCase: async (caseId: string, tagId: string): Promise<CaseTag> => {
    // TODO: Replace with real API call
    // const response = await apiClient.post<CaseTag>(`/cases/${caseId}/tags`, { tagId });
    // return response.data;

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const caseTags = getStoredCaseTags();
        const tags = getStoredTags();

        // Check if association already exists
        const exists = caseTags.find(ct => ct.caseId === caseId && ct.tagId === tagId);
        if (exists) {
          reject(new Error('Tag already associated with this case'));
          return;
        }

        const newCaseTag: CaseTag = {
          id: generateId(),
          caseId,
          tagId,
          tag: tags.find(t => t.id === tagId),
          createdAt: new Date().toISOString(),
        };

        caseTags.push(newCaseTag);
        setStoredCaseTags(caseTags);
        resolve(newCaseTag);
      }, 100);
    });
  },

  removeTagFromCase: async (caseId: string, tagId: string): Promise<void> => {
    // TODO: Replace with real API call
    // await apiClient.delete(`/cases/${caseId}/tags/${tagId}`);

    return new Promise((resolve) => {
      setTimeout(() => {
        const caseTags = getStoredCaseTags();
        const filtered = caseTags.filter(ct => !(ct.caseId === caseId && ct.tagId === tagId));
        setStoredCaseTags(filtered);
        resolve();
      }, 100);
    });
  },
};
