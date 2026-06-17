import { getStore } from '../data/store.js';
import type {
  Survey,
  SurveySubmission,
  SurveyResults,
  QuestionResult,
  QuestionOptionStat,
  RatingStat,
} from '../types/index.js';
import type { TicketOrder } from '../../shared/types/index.js';

const generateId = (): string =>
  Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export interface CheckAccessResult {
  allowed: boolean;
  orderId?: string;
  order?: TicketOrder;
  reason?: string;
}

export const surveyService = {
  async checkAccess(exhibitionId: string, phone?: string, orderId?: string): Promise<CheckAccessResult> {
    const store = getStore();

    if (orderId) {
      const order = store.orders.find(
        (o) =>
          o.id === orderId &&
          o.exhibitionId === exhibitionId &&
          (o.status === 'paid' || o.status === 'used'),
      );
      if (order) {
        return { allowed: true, orderId: order.id, order };
      }
    }

    if (phone) {
      const order = store.orders.find(
        (o) =>
          o.visitorPhone === phone &&
          o.exhibitionId === exhibitionId &&
          (o.status === 'paid' || o.status === 'used'),
      );
      if (order) {
        return { allowed: true, orderId: order.id, order };
      }
    }

    return { allowed: false, reason: '您尚未购买该展览门票或已参观过才能填写问卷' };
  },

  async list(exhibitionId?: string): Promise<Survey[]> {
    const store = getStore();
    let surveys = [...store.surveys];
    if (exhibitionId) {
      surveys = surveys.filter((s) => s.exhibitionId === exhibitionId);
    }
    return surveys.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getById(id: string): Promise<Survey | null> {
    const store = getStore();
    return store.surveys.find((s) => s.id === id) || null;
  },

  async create(data: Omit<Survey, 'id' | 'createdAt'>): Promise<Survey> {
    const store = getStore();
    const survey: Survey = {
      ...data,
      id: `survey-${generateId()}`,
      createdAt: new Date().toISOString(),
    };
    store.addSurvey(survey);
    return survey;
  },

  async update(id: string, data: Partial<Survey>): Promise<Survey | null> {
    const store = getStore();
    const updated = store.updateSurvey(id, data);
    return updated || null;
  },

  async delete(id: string): Promise<boolean> {
    const store = getStore();
    return store.deleteSurvey(id);
  },

  async submit(
    surveyId: string,
    answers: Record<string, string | string[] | number>,
    orderId?: string,
  ): Promise<SurveySubmission | null> {
    const store = getStore();
    const survey = store.surveys.find((s) => s.id === surveyId);
    if (!survey) return null;

    for (const q of survey.questions) {
      if (q.required) {
        const answer = answers[q.id];
        if (answer === undefined || answer === null || answer === '') return null;
        if (Array.isArray(answer) && answer.length === 0) return null;
      }
    }

    const submission: SurveySubmission = {
      id: `sub-${generateId()}`,
      surveyId,
      orderId,
      answers,
      submittedAt: new Date().toISOString(),
    };
    store.addSurveySubmission(submission);
    return submission;
  },

  async getResults(surveyId: string): Promise<SurveyResults | null> {
    const store = getStore();
    const survey = store.surveys.find((s) => s.id === surveyId);
    if (!survey) return null;

    const submissions = store.surveySubmissions.filter((sub) => sub.surveyId === surveyId);
    const questionResults: QuestionResult[] = survey.questions.map((q) => {
      const relevantAnswers = submissions
        .map((sub) => sub.answers[q.id])
        .filter((a) => a !== undefined && a !== null && a !== '' && !(Array.isArray(a) && a.length === 0));

      const baseResult: QuestionResult = {
        questionId: q.id,
        type: q.type,
        title: q.title,
        totalResponses: relevantAnswers.length,
      };

      switch (q.type) {
        case 'single': {
          const counts: Record<string, number> = {};
          relevantAnswers.forEach((answer) => {
            const key = String(answer);
            counts[key] = (counts[key] || 0) + 1;
          });
          const total = relevantAnswers.length || 1;
          baseResult.optionStats = (q.options || []).map((opt): QuestionOptionStat => ({
            option: opt,
            count: counts[opt] || 0,
            percentage: Math.round(((counts[opt] || 0) / total) * 100 * 10) / 10,
          }));
          break;
        }
        case 'multiple': {
          const counts: Record<string, number> = {};
          let totalSelections = 0;
          relevantAnswers.forEach((answer) => {
            if (Array.isArray(answer)) {
              answer.forEach((opt) => {
                counts[opt] = (counts[opt] || 0) + 1;
                totalSelections++;
              });
            }
          });
          const base = totalSelections || 1;
          baseResult.optionStats = (q.options || []).map((opt): QuestionOptionStat => ({
            option: opt,
            count: counts[opt] || 0,
            percentage: Math.round(((counts[opt] || 0) / base) * 100 * 10) / 10,
          }));
          break;
        }
        case 'rating': {
          const numericAnswers = relevantAnswers
            .map((a) => Number(a))
            .filter((n) => !isNaN(n) && n > 0);
          const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          let sum = 0;
          numericAnswers.forEach((n) => {
            const rounded = Math.max(1, Math.min(5, Math.round(n)));
            distribution[rounded] = (distribution[rounded] || 0) + 1;
            sum += rounded;
          });
          const ratingStat: RatingStat = {
            average: numericAnswers.length > 0 ? Math.round((sum / numericAnswers.length) * 10) / 10 : 0,
            distribution,
          };
          baseResult.ratingStat = ratingStat;
          break;
        }
        case 'text': {
          baseResult.textResponses = relevantAnswers
            .map((a) => String(a))
            .filter((s) => s.length > 0);
          break;
        }
      }

      return baseResult;
    });

    return {
      surveyId,
      totalSubmissions: submissions.length,
      questionResults,
    };
  },
};
