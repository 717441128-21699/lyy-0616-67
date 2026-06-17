import { getStore } from '../data/store.js';
import type { Exhibit } from '../types/index.js';

const generateId = (): string =>
  Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const generateQrCodeUrl = (exhibitId: string): string => {
  return `https://gallery.example.com/guide/${exhibitId}`;
};

export const exhibitService = {
  async getById(id: string): Promise<Exhibit | null> {
    const store = getStore();
    return store.exhibits.find((ex) => ex.id === id) || null;
  },

  async createForExhibition(exhibitionId: string, data: Omit<Exhibit, 'id' | 'exhibitionId' | 'qrCode'>): Promise<Exhibit> {
    const store = getStore();
    const id = `${exhibitionId}-exhibit-${generateId()}`;
    const exhibit: Exhibit = {
      ...data,
      id,
      exhibitionId,
      qrCode: generateQrCodeUrl(id),
    };
    store.addExhibit(exhibit);
    return exhibit;
  },

  async update(id: string, data: Partial<Exhibit>): Promise<Exhibit | null> {
    const store = getStore();
    const updated = store.updateExhibit(id, data);
    return updated || null;
  },

  async delete(id: string): Promise<boolean> {
    const store = getStore();
    return store.deleteExhibit(id);
  },

  generateQrCodeUrl,
};
