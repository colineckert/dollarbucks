import { buildWeekRecords } from '@/lib/bucks';
import { newId } from '@/lib/id';
import type { DayList, Kid, Repo, WeekPlan } from './types';

const STORAGE_KEY = 'dollarbucks:v1';

type Doc = {
  version: 1;
  kids: Kid[];
  /** keyed by `${kidId}|${weekStart}` */
  weekPlans: Record<string, WeekPlan>;
  /** keyed by `${kidId}|${date}` */
  dayLists: Record<string, DayList>;
  /** keyed by `${kidId}|${date}` → choreId → completedAt */
  completions: Record<string, Record<string, string>>;
};

function emptyDoc(): Doc {
  return { version: 1, kids: [], weekPlans: {}, dayLists: {}, completions: {} };
}

const k = (a: string, b: string) => `${a}|${b}`;

/**
 * Web driver backed by a single localStorage JSON document. Data volume is
 * tiny (one family), so every mutation rewrites the whole document.
 */
export function createRepo(): Repo {
  let doc: Doc = emptyDoc();

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
  }

  return {
    async init() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) doc = JSON.parse(raw);
      } catch {
        doc = emptyDoc();
      }
    },

    async listKids() {
      return [...doc.kids].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async getKid(id) {
      return doc.kids.find((kid) => kid.id === id) ?? null;
    },

    async createKid(name, avatar) {
      const kid: Kid = { id: newId(), name, avatar, createdAt: new Date().toISOString() };
      doc.kids.push(kid);
      save();
      return kid;
    },

    async deleteKid(id) {
      doc.kids = doc.kids.filter((kid) => kid.id !== id);
      for (const map of [doc.weekPlans, doc.dayLists, doc.completions]) {
        for (const key of Object.keys(map)) {
          if (key.startsWith(`${id}|`)) delete map[key];
        }
      }
      save();
    },

    async getWeekPlan(kidId, weekStart) {
      return doc.weekPlans[k(kidId, weekStart)] ?? null;
    },

    async setWeekPlanChores(kidId, weekStart, choreIds) {
      const existing = doc.weekPlans[k(kidId, weekStart)];
      doc.weekPlans[k(kidId, weekStart)] = {
        kidId,
        weekStart,
        choreIds,
        cashedInAt: existing?.cashedInAt ?? null,
        bucksAtCashIn: existing?.bucksAtCashIn ?? null,
      };
      save();
    },

    async cashInWeek(kidId, weekStart, bucks) {
      const existing = doc.weekPlans[k(kidId, weekStart)];
      doc.weekPlans[k(kidId, weekStart)] = {
        kidId,
        weekStart,
        choreIds: existing?.choreIds ?? [],
        cashedInAt: new Date().toISOString(),
        bucksAtCashIn: bucks,
      };
      save();
    },

    async getDayList(kidId, date) {
      return doc.dayLists[k(kidId, date)] ?? null;
    },

    async confirmDayList(kidId, date, choreIds) {
      doc.dayLists[k(kidId, date)] = {
        kidId,
        date,
        choreIds,
        confirmedAt: new Date().toISOString(),
      };
      const done = doc.completions[k(kidId, date)];
      if (done) {
        for (const choreId of Object.keys(done)) {
          if (!choreIds.includes(choreId)) delete done[choreId];
        }
      }
      save();
    },

    async getCompletedChoreIds(kidId, date) {
      return Object.keys(doc.completions[k(kidId, date)] ?? {});
    },

    async setChoreCompleted(kidId, date, choreId, completed) {
      const key = k(kidId, date);
      const done = (doc.completions[key] ??= {});
      if (completed) {
        done[choreId] = new Date().toISOString();
      } else {
        delete done[choreId];
      }
      save();
    },

    async getCompletionCounts(kidId, dates) {
      const counts: Record<string, number> = {};
      for (const date of dates) {
        const n = Object.keys(doc.completions[k(kidId, date)] ?? {}).length;
        if (n > 0) counts[date] = n;
      }
      return counts;
    },

    async listWeekRecords(kidId) {
      const counts: Record<string, number> = {};
      for (const key of Object.keys(doc.completions)) {
        const [owner, date] = key.split('|');
        if (owner !== kidId) continue;
        const n = Object.keys(doc.completions[key]).length;
        if (n > 0) counts[date] = n;
      }
      const plans = Object.values(doc.weekPlans).filter((p) => p.kidId === kidId);
      return buildWeekRecords(counts, plans);
    },
  };
}
