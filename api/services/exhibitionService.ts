import { getStore } from '../data/store.js';
import type {
  Exhibition,
  ExhibitionStatus,
  ExhibitionListParams,
  PaginatedResult,
} from '../types/index.js';

const generateId = (): string =>
  Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export const exhibitionService = {
  async list(params: ExhibitionListParams = {}): Promise<PaginatedResult<Exhibition>> {
    const { keyword, status, page = 1, pageSize = 10 } = params;
    const store = getStore();

    let list = [...store.exhibitions];

    if (keyword) {
      const kw = keyword.toLowerCase();
      list = list.filter(
        (exh) =>
          exh.title.toLowerCase().includes(kw) ||
          exh.description.toLowerCase().includes(kw) ||
          exh.organizer.toLowerCase().includes(kw) ||
          exh.tags.some((tag) => tag.toLowerCase().includes(kw)),
      );
    }

    if (status) {
      list = list.filter((exh) => exh.status === status);
    }

    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = list.length;
    const start = (page - 1) * pageSize;
    const pagedList = list.slice(start, start + pageSize);

    return {
      list: pagedList,
      total,
      page,
      pageSize,
    };
  },

  async getById(id: string): Promise<Exhibition | null> {
    const store = getStore();
    return store.exhibitions.find((exh) => exh.id === id) || null;
  },

  async create(data: Omit<Exhibition, 'id' | 'createdAt'>): Promise<Exhibition> {
    const store = getStore();
    const exhibition: Exhibition = {
      ...data,
      id: `exh-${generateId()}`,
      createdAt: new Date().toISOString(),
    };
    store.addExhibition(exhibition);
    return exhibition;
  },

  async update(id: string, data: Partial<Exhibition>): Promise<Exhibition | null> {
    const store = getStore();
    const updated = store.updateExhibition(id, data);
    return updated || null;
  },

  async delete(id: string): Promise<boolean> {
    const store = getStore();
    const exhibitIds = store.exhibits
      .filter((ex) => ex.exhibitionId === id)
      .map((ex) => ex.id);
    const ticketTypeIds = store.ticketTypes
      .filter((tt) => tt.exhibitionId === id)
      .map((tt) => tt.id);
    const orderIds = store.orders
      .filter((o) => o.exhibitionId === id)
      .map((o) => o.id);
    const verificationIds = store.verifications
      .filter((r) => r.exhibitionId === id)
      .map((r) => r.id);
    const surveys = store.surveys.filter((s) => s.exhibitionId === id);
    const surveyIds = surveys.map((s) => s.id);
    const surveySubmissionIds = store.surveySubmissions
      .filter((sub) => surveyIds.includes(sub.surveyId))
      .map((sub) => sub.id);

    surveySubmissionIds.forEach((sid) => store.deleteSurveySubmission(sid));
    surveyIds.forEach((sid) => store.deleteSurvey(sid));
    verificationIds.forEach((vid) => store.deleteVerification(vid));
    orderIds.forEach((oid) => store.deleteOrder(oid));
    ticketTypeIds.forEach((tid) => store.deleteTicketType(tid));
    exhibitIds.forEach((eid) => store.deleteExhibit(eid));

    return store.deleteExhibition(id);
  },

  async listExhibits(exhibitionId: string) {
    const store = getStore();
    return store.exhibits.filter((ex) => ex.exhibitionId === exhibitionId);
  },
};
