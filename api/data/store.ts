import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import type {
  Exhibition,
  Exhibit,
  TicketType,
  TicketOrder,
  Survey as SharedSurvey,
  SurveyQuestion as SharedSurveyQuestion,
  SurveySubmission,
  VerificationRecord as SharedVerificationRecord,
} from '../../shared/types/index.js';

import type {
  Survey,
  SurveyQuestion,
  VerificationRecord,
} from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DataStoreState {
  exhibitions: Record<string, Exhibition>;
  exhibits: Record<string, Exhibit>;
  ticketTypes: Record<string, TicketType>;
  orders: Record<string, TicketOrder>;
  surveys: Record<string, SharedSurvey>;
  surveyQuestions: Record<string, SharedSurveyQuestion>;
  surveySubmissions: Record<string, SurveySubmission>;
  verifications: Record<string, SharedVerificationRecord>;
}

const DATA_FILE = path.resolve(__dirname, 'data.json');

type StoreKey = keyof DataStoreState;

class DataStore {
  private state: DataStoreState;

  constructor() {
    this.state = {
      exhibitions: {},
      exhibits: {},
      ticketTypes: {},
      orders: {},
      surveys: {},
      surveyQuestions: {},
      surveySubmissions: {},
      verifications: {},
    };
    this.loadFromFile();
  }

  private loadFromFile(): void {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<DataStoreState>;
        if (parsed.exhibitions) this.state.exhibitions = parsed.exhibitions;
        if (parsed.exhibits) this.state.exhibits = parsed.exhibits;
        if (parsed.ticketTypes) this.state.ticketTypes = parsed.ticketTypes;
        if (parsed.orders) this.state.orders = parsed.orders;
        if (parsed.surveys) this.state.surveys = parsed.surveys;
        if (parsed.surveyQuestions) this.state.surveyQuestions = parsed.surveyQuestions;
        if (parsed.surveySubmissions) this.state.surveySubmissions = parsed.surveySubmissions;
        if (parsed.verifications) this.state.verifications = parsed.verifications;
      }
    } catch {
      this.state = {
        exhibitions: {},
        exhibits: {},
        ticketTypes: {},
        orders: {},
        surveys: {},
        surveyQuestions: {},
        surveySubmissions: {},
        verifications: {},
      };
    }
  }

  private persistToFile(): void {
    try {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const newContent = JSON.stringify(this.state, null, 2);
      try {
        if (fs.existsSync(DATA_FILE)) {
          const existingContent = fs.readFileSync(DATA_FILE, 'utf-8');
          if (existingContent === newContent) {
            return;
          }
        }
      } catch {
      }
      fs.writeFileSync(DATA_FILE, newContent, 'utf-8');
    } catch {
    }
  }

  getAll<K extends StoreKey>(key: K): DataStoreState[K][keyof DataStoreState[K]][] {
    const record = this.state[key];
    return Object.values(record) as DataStoreState[K][keyof DataStoreState[K]][];
  }

  getById<K extends StoreKey>(
    key: K,
    id: string
  ): DataStoreState[K][keyof DataStoreState[K]] | undefined {
    const record = this.state[key];
    return record[id] as DataStoreState[K][keyof DataStoreState[K]] | undefined;
  }

  create<K extends StoreKey>(
    key: K,
    id: string,
    data: DataStoreState[K][keyof DataStoreState[K]]
  ): DataStoreState[K][keyof DataStoreState[K]] {
    (this.state[key] as Record<string, unknown>)[id] = data;
    this.persistToFile();
    return data;
  }

  update<K extends StoreKey>(
    key: K,
    id: string,
    data: Partial<DataStoreState[K][keyof DataStoreState[K]]>
  ): DataStoreState[K][keyof DataStoreState[K]] | undefined {
    const record = this.state[key];
    const existing = record[id];
    if (!existing) return undefined;
    const updated = { ...existing, ...data } as DataStoreState[K][keyof DataStoreState[K]];
    (this.state[key] as Record<string, unknown>)[id] = updated;
    this.persistToFile();
    return updated;
  }

  delete(key: StoreKey, id: string): boolean {
    const record = this.state[key];
    if (!(id in record)) return false;
    delete record[id];
    this.persistToFile();
    return true;
  }

  clear(): void {
    this.state = {
      exhibitions: {},
      exhibits: {},
      ticketTypes: {},
      orders: {},
      surveys: {},
      surveyQuestions: {},
      surveySubmissions: {},
      verifications: {},
    };
    this.persistToFile();
  }

  replaceAll(data: DataStoreState): void {
    this.state = data;
    this.persistToFile();
  }
}

export const dataStore = new DataStore();
export default DataStore;

type CollectionName =
  | 'exhibitions'
  | 'exhibits'
  | 'ticketTypes'
  | 'orders'
  | 'surveys'
  | 'surveyQuestions'
  | 'surveySubmissions'
  | 'verifications';

interface StoreProxy {
  exhibitions: Exhibition[];
  exhibits: Exhibit[];
  ticketTypes: TicketType[];
  orders: TicketOrder[];
  surveys: Survey[];
  surveyQuestions: SurveyQuestion[];
  surveySubmissions: SurveySubmission[];
  verifications: VerificationRecord[];

  addExhibition(item: Exhibition): Exhibition;
  updateExhibition(id: string, data: Partial<Exhibition>): Exhibition | undefined;
  deleteExhibition(id: string): boolean;

  addExhibit(item: Exhibit): Exhibit;
  updateExhibit(id: string, data: Partial<Exhibit>): Exhibit | undefined;
  deleteExhibit(id: string): boolean;

  addTicketType(item: TicketType): TicketType;
  updateTicketType(id: string, data: Partial<TicketType>): TicketType | undefined;
  deleteTicketType(id: string): boolean;

  addOrder(item: TicketOrder): TicketOrder;
  updateOrder(id: string, data: Partial<TicketOrder>): TicketOrder | undefined;
  deleteOrder(id: string): boolean;

  addSurvey(item: Survey): Survey;
  updateSurvey(id: string, data: Partial<Survey>): Survey | undefined;
  deleteSurvey(id: string): boolean;

  addSurveyQuestion(item: SurveyQuestion): SurveyQuestion;
  updateSurveyQuestion(id: string, data: Partial<SurveyQuestion>): SurveyQuestion | undefined;
  deleteSurveyQuestion(id: string): boolean;

  addSurveySubmission(item: SurveySubmission): SurveySubmission;
  updateSurveySubmission(id: string, data: Partial<SurveySubmission>): SurveySubmission | undefined;
  deleteSurveySubmission(id: string): boolean;

  addVerification(item: VerificationRecord): VerificationRecord;
  updateVerification(id: string, data: Partial<VerificationRecord>): VerificationRecord | undefined;
  deleteVerification(id: string): boolean;

  findBy<T>(collection: CollectionName, predicate: (item: T) => boolean): T | undefined;
  filterBy<T>(collection: CollectionName, predicate: (item: T) => boolean): T[];
}

function buildSurveysWithQuestions(): Survey[] {
  const sharedSurveys = dataStore.getAll('surveys') as SharedSurvey[];
  const allQuestions = dataStore.getAll('surveyQuestions') as SharedSurveyQuestion[];

  return sharedSurveys.map((s): Survey => {
    const questions = allQuestions
      .filter((q) => q.surveyId === s.id)
      .sort((a, b) => a.order - b.order) as SurveyQuestion[];

    return {
      id: s.id,
      exhibitionId: s.exhibitionId,
      title: s.title,
      description: s.description,
      status: s.status as Survey['status'],
      createdAt: s.createdAt,
      questions,
    };
  });
}

function buildVerificationRecords(): VerificationRecord[] {
  const sharedVerifications = dataStore.getAll('verifications') as SharedVerificationRecord[];
  const orders = dataStore.getAll('orders') as TicketOrder[];
  const ordersMap = new Map(orders.map((o) => [o.id, o]));

  return sharedVerifications.map((v): VerificationRecord => {
    const order = ordersMap.get(v.orderId);
    return {
      id: v.id,
      orderId: v.orderId,
      orderNo: order?.orderNo ?? '',
      exhibitionId: v.exhibitionId,
      visitorName: order?.visitorName ?? '',
      visitorPhone: order?.visitorPhone ?? '',
      verifiedAt: v.verifiedAt,
      verifier: v.verifierName,
    };
  });
}

export function getStore(): StoreProxy {
  return {
    get exhibitions(): Exhibition[] {
      return dataStore.getAll('exhibitions') as Exhibition[];
    },
    get exhibits(): Exhibit[] {
      return dataStore.getAll('exhibits') as Exhibit[];
    },
    get ticketTypes(): TicketType[] {
      return dataStore.getAll('ticketTypes') as TicketType[];
    },
    get orders(): TicketOrder[] {
      return dataStore.getAll('orders') as TicketOrder[];
    },
    get surveys(): Survey[] {
      return buildSurveysWithQuestions();
    },
    get surveyQuestions(): SurveyQuestion[] {
      return dataStore.getAll('surveyQuestions') as SurveyQuestion[];
    },
    get surveySubmissions(): SurveySubmission[] {
      return dataStore.getAll('surveySubmissions') as SurveySubmission[];
    },
    get verifications(): VerificationRecord[] {
      return buildVerificationRecords();
    },

    addExhibition(item: Exhibition): Exhibition {
      return dataStore.create('exhibitions', item.id, item) as Exhibition;
    },
    updateExhibition(id: string, data: Partial<Exhibition>): Exhibition | undefined {
      return dataStore.update('exhibitions', id, data) as Exhibition | undefined;
    },
    deleteExhibition(id: string): boolean {
      return dataStore.delete('exhibitions', id);
    },

    addExhibit(item: Exhibit): Exhibit {
      return dataStore.create('exhibits', item.id, item) as Exhibit;
    },
    updateExhibit(id: string, data: Partial<Exhibit>): Exhibit | undefined {
      return dataStore.update('exhibits', id, data) as Exhibit | undefined;
    },
    deleteExhibit(id: string): boolean {
      return dataStore.delete('exhibits', id);
    },

    addTicketType(item: TicketType): TicketType {
      return dataStore.create('ticketTypes', item.id, item) as TicketType;
    },
    updateTicketType(id: string, data: Partial<TicketType>): TicketType | undefined {
      return dataStore.update('ticketTypes', id, data) as TicketType | undefined;
    },
    deleteTicketType(id: string): boolean {
      return dataStore.delete('ticketTypes', id);
    },

    addOrder(item: TicketOrder): TicketOrder {
      return dataStore.create('orders', item.id, item) as TicketOrder;
    },
    updateOrder(id: string, data: Partial<TicketOrder>): TicketOrder | undefined {
      return dataStore.update('orders', id, data) as TicketOrder | undefined;
    },
    deleteOrder(id: string): boolean {
      return dataStore.delete('orders', id);
    },

    addSurvey(item: Survey): Survey {
      const { questions, ...surveyData } = item;
      const sharedSurvey: SharedSurvey = {
        id: surveyData.id,
        exhibitionId: surveyData.exhibitionId,
        title: surveyData.title,
        description: surveyData.description,
        status: surveyData.status === 'closed' ? 'published' : surveyData.status,
        createdAt: surveyData.createdAt,
      };
      dataStore.create('surveys', item.id, sharedSurvey);
      (questions || []).forEach((q) => {
        dataStore.create('surveyQuestions', q.id, q as SharedSurveyQuestion);
      });
      return item;
    },
    updateSurvey(id: string, data: Partial<Survey>): Survey | undefined {
      const existing = dataStore.getById('surveys', id) as SharedSurvey | undefined;
      if (!existing) return undefined;

      if (data.questions !== undefined) {
        const existingQuestions = (dataStore.getAll('surveyQuestions') as SharedSurveyQuestion[])
          .filter((q) => q.surveyId === id);
        existingQuestions.forEach((q) => {
          dataStore.delete('surveyQuestions', q.id);
        });
        data.questions.forEach((q) => {
          dataStore.create('surveyQuestions', q.id, q as SharedSurveyQuestion);
        });
      }

      if (
        data.title !== undefined ||
        data.description !== undefined ||
        data.status !== undefined ||
        data.exhibitionId !== undefined
      ) {
        const partial: Partial<SharedSurvey> = {};
        if (data.title !== undefined) partial.title = data.title;
        if (data.description !== undefined) partial.description = data.description;
        if (data.exhibitionId !== undefined) partial.exhibitionId = data.exhibitionId;
        if (data.status !== undefined) {
          partial.status = data.status === 'closed' ? 'published' : data.status;
        }
        dataStore.update('surveys', id, partial);
      }

      const rebuilt = buildSurveysWithQuestions();
      return rebuilt.find((s) => s.id === id);
    },
    deleteSurvey(id: string): boolean {
      const questions = (dataStore.getAll('surveyQuestions') as SharedSurveyQuestion[])
        .filter((q) => q.surveyId === id);
      questions.forEach((q) => {
        dataStore.delete('surveyQuestions', q.id);
      });
      const submissions = (dataStore.getAll('surveySubmissions') as SurveySubmission[])
        .filter((s) => s.surveyId === id);
      submissions.forEach((s) => {
        dataStore.delete('surveySubmissions', s.id);
      });
      return dataStore.delete('surveys', id);
    },

    addSurveyQuestion(item: SurveyQuestion): SurveyQuestion {
      return dataStore.create('surveyQuestions', item.id, item as SharedSurveyQuestion) as SurveyQuestion;
    },
    updateSurveyQuestion(id: string, data: Partial<SurveyQuestion>): SurveyQuestion | undefined {
      return dataStore.update('surveyQuestions', id, data as Partial<SharedSurveyQuestion>) as SurveyQuestion | undefined;
    },
    deleteSurveyQuestion(id: string): boolean {
      return dataStore.delete('surveyQuestions', id);
    },

    addSurveySubmission(item: SurveySubmission): SurveySubmission {
      return dataStore.create('surveySubmissions', item.id, item) as SurveySubmission;
    },
    updateSurveySubmission(id: string, data: Partial<SurveySubmission>): SurveySubmission | undefined {
      return dataStore.update('surveySubmissions', id, data) as SurveySubmission | undefined;
    },
    deleteSurveySubmission(id: string): boolean {
      return dataStore.delete('surveySubmissions', id);
    },

    addVerification(item: VerificationRecord): VerificationRecord {
      const sharedRecord: SharedVerificationRecord = {
        id: item.id,
        orderId: item.orderId,
        exhibitionId: item.exhibitionId,
        verifiedAt: item.verifiedAt,
        verifierName: item.verifier ?? '',
        status: 'success',
      };
      dataStore.create('verifications', item.id, sharedRecord);
      return item;
    },
    updateVerification(id: string, data: Partial<VerificationRecord>): VerificationRecord | undefined {
      const existing = dataStore.getById('verifications', id) as SharedVerificationRecord | undefined;
      if (!existing) return undefined;

      const partial: Partial<SharedVerificationRecord> = {};
      if (data.orderId !== undefined) partial.orderId = data.orderId;
      if (data.exhibitionId !== undefined) partial.exhibitionId = data.exhibitionId;
      if (data.verifiedAt !== undefined) partial.verifiedAt = data.verifiedAt;
      if (data.verifier !== undefined) partial.verifierName = data.verifier;

      dataStore.update('verifications', id, partial);

      const rebuilt = buildVerificationRecords();
      return rebuilt.find((v) => v.id === id);
    },
    deleteVerification(id: string): boolean {
      return dataStore.delete('verifications', id);
    },

    findBy<T>(collection: CollectionName, predicate: (item: T) => boolean): T | undefined {
      const items = (() => {
        switch (collection) {
          case 'exhibitions':
            return this.exhibitions;
          case 'exhibits':
            return this.exhibits;
          case 'ticketTypes':
            return this.ticketTypes;
          case 'orders':
            return this.orders;
          case 'surveys':
            return this.surveys;
          case 'surveyQuestions':
            return this.surveyQuestions;
          case 'surveySubmissions':
            return this.surveySubmissions;
          case 'verifications':
            return this.verifications;
        }
      })();
      return (items as T[]).find(predicate);
    },

    filterBy<T>(collection: CollectionName, predicate: (item: T) => boolean): T[] {
      const items = (() => {
        switch (collection) {
          case 'exhibitions':
            return this.exhibitions;
          case 'exhibits':
            return this.exhibits;
          case 'ticketTypes':
            return this.ticketTypes;
          case 'orders':
            return this.orders;
          case 'surveys':
            return this.surveys;
          case 'surveyQuestions':
            return this.surveyQuestions;
          case 'surveySubmissions':
            return this.surveySubmissions;
          case 'verifications':
            return this.verifications;
        }
      })();
      return (items as T[]).filter(predicate);
    },
  };
}
