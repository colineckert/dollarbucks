import * as SQLite from 'expo-sqlite';

import { buildWeekRecords } from '@/lib/bucks';
import { newId } from '@/lib/id';
import type { Kid, Repo, WeekPlan, WeekRecord } from './types';

/** Native (iOS/Android) driver backed by expo-sqlite. */
export function createRepo(): Repo {
  let db: SQLite.SQLiteDatabase;

  return {
    async init() {
      db = await SQLite.openDatabaseAsync('dollarbucks.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS kids (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          avatar TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS week_plans (
          kid_id TEXT NOT NULL,
          week_start TEXT NOT NULL,
          chore_ids TEXT NOT NULL,
          cashed_in_at TEXT,
          bucks_at_cash_in INTEGER,
          PRIMARY KEY (kid_id, week_start)
        );
        CREATE TABLE IF NOT EXISTS day_lists (
          kid_id TEXT NOT NULL,
          date TEXT NOT NULL,
          chore_ids TEXT NOT NULL,
          confirmed_at TEXT NOT NULL,
          PRIMARY KEY (kid_id, date)
        );
        CREATE TABLE IF NOT EXISTS completions (
          kid_id TEXT NOT NULL,
          date TEXT NOT NULL,
          chore_id TEXT NOT NULL,
          completed_at TEXT NOT NULL,
          PRIMARY KEY (kid_id, date, chore_id)
        );
      `);
    },

    async listKids() {
      const rows = await db.getAllAsync<{
        id: string;
        name: string;
        avatar: string;
        created_at: string;
      }>('SELECT * FROM kids ORDER BY created_at');
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        avatar: r.avatar,
        createdAt: r.created_at,
      }));
    },

    async getKid(id) {
      const r = await db.getFirstAsync<{
        id: string;
        name: string;
        avatar: string;
        created_at: string;
      }>('SELECT * FROM kids WHERE id = ?', [id]);
      return r
        ? { id: r.id, name: r.name, avatar: r.avatar, createdAt: r.created_at }
        : null;
    },

    async createKid(name, avatar) {
      const kid: Kid = {
        id: newId(),
        name,
        avatar,
        createdAt: new Date().toISOString(),
      };
      await db.runAsync(
        'INSERT INTO kids (id, name, avatar, created_at) VALUES (?, ?, ?, ?)',
        [kid.id, kid.name, kid.avatar, kid.createdAt]
      );
      return kid;
    },

    async deleteKid(id) {
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM completions WHERE kid_id = ?', [id]);
        await db.runAsync('DELETE FROM day_lists WHERE kid_id = ?', [id]);
        await db.runAsync('DELETE FROM week_plans WHERE kid_id = ?', [id]);
        await db.runAsync('DELETE FROM kids WHERE id = ?', [id]);
      });
    },

    async getWeekPlan(kidId, weekStart) {
      const r = await db.getFirstAsync<{
        chore_ids: string;
        cashed_in_at: string | null;
        bucks_at_cash_in: number | null;
      }>(
        'SELECT chore_ids, cashed_in_at, bucks_at_cash_in FROM week_plans WHERE kid_id = ? AND week_start = ?',
        [kidId, weekStart]
      );
      if (!r) return null;
      return {
        kidId,
        weekStart,
        choreIds: JSON.parse(r.chore_ids),
        cashedInAt: r.cashed_in_at,
        bucksAtCashIn: r.bucks_at_cash_in,
      };
    },

    async setWeekPlanChores(kidId, weekStart, choreIds) {
      await db.runAsync(
        `INSERT INTO week_plans (kid_id, week_start, chore_ids) VALUES (?, ?, ?)
         ON CONFLICT (kid_id, week_start) DO UPDATE SET chore_ids = excluded.chore_ids`,
        [kidId, weekStart, JSON.stringify(choreIds)]
      );
    },

    async cashInWeek(kidId, weekStart, bucks) {
      await db.runAsync(
        `INSERT INTO week_plans (kid_id, week_start, chore_ids, cashed_in_at, bucks_at_cash_in)
         VALUES (?, ?, '[]', ?, ?)
         ON CONFLICT (kid_id, week_start)
         DO UPDATE SET cashed_in_at = excluded.cashed_in_at, bucks_at_cash_in = excluded.bucks_at_cash_in`,
        [kidId, weekStart, new Date().toISOString(), bucks]
      );
    },

    async getDayList(kidId, date) {
      const r = await db.getFirstAsync<{ chore_ids: string; confirmed_at: string }>(
        'SELECT chore_ids, confirmed_at FROM day_lists WHERE kid_id = ? AND date = ?',
        [kidId, date]
      );
      if (!r) return null;
      return {
        kidId,
        date,
        choreIds: JSON.parse(r.chore_ids),
        confirmedAt: r.confirmed_at,
      };
    },

    async confirmDayList(kidId, date, choreIds) {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `INSERT INTO day_lists (kid_id, date, chore_ids, confirmed_at) VALUES (?, ?, ?, ?)
           ON CONFLICT (kid_id, date)
           DO UPDATE SET chore_ids = excluded.chore_ids, confirmed_at = excluded.confirmed_at`,
          [kidId, date, JSON.stringify(choreIds), new Date().toISOString()]
        );
        const placeholders = choreIds.map(() => '?').join(',');
        await db.runAsync(
          `DELETE FROM completions WHERE kid_id = ? AND date = ?
           ${choreIds.length ? `AND chore_id NOT IN (${placeholders})` : ''}`,
          [kidId, date, ...choreIds]
        );
      });
    },

    async getCompletedChoreIds(kidId, date) {
      const rows = await db.getAllAsync<{ chore_id: string }>(
        'SELECT chore_id FROM completions WHERE kid_id = ? AND date = ?',
        [kidId, date]
      );
      return rows.map((r) => r.chore_id);
    },

    async setChoreCompleted(kidId, date, choreId, completed) {
      if (completed) {
        await db.runAsync(
          `INSERT OR IGNORE INTO completions (kid_id, date, chore_id, completed_at)
           VALUES (?, ?, ?, ?)`,
          [kidId, date, choreId, new Date().toISOString()]
        );
      } else {
        await db.runAsync(
          'DELETE FROM completions WHERE kid_id = ? AND date = ? AND chore_id = ?',
          [kidId, date, choreId]
        );
      }
    },

    async getCompletionCounts(kidId, dates) {
      if (dates.length === 0) return {};
      const placeholders = dates.map(() => '?').join(',');
      const rows = await db.getAllAsync<{ date: string; n: number }>(
        `SELECT date, COUNT(*) AS n FROM completions
         WHERE kid_id = ? AND date IN (${placeholders}) GROUP BY date`,
        [kidId, ...dates]
      );
      return Object.fromEntries(rows.map((r) => [r.date, r.n]));
    },

    async listWeekRecords(kidId): Promise<WeekRecord[]> {
      const countRows = await db.getAllAsync<{ date: string; n: number }>(
        'SELECT date, COUNT(*) AS n FROM completions WHERE kid_id = ? GROUP BY date',
        [kidId]
      );
      const planRows = await db.getAllAsync<{
        week_start: string;
        chore_ids: string;
        cashed_in_at: string | null;
        bucks_at_cash_in: number | null;
      }>('SELECT * FROM week_plans WHERE kid_id = ?', [kidId]);

      const counts = Object.fromEntries(countRows.map((r) => [r.date, r.n]));
      const plans: WeekPlan[] = planRows.map((r) => ({
        kidId,
        weekStart: r.week_start,
        choreIds: JSON.parse(r.chore_ids),
        cashedInAt: r.cashed_in_at,
        bucksAtCashIn: r.bucks_at_cash_in,
      }));
      return buildWeekRecords(counts, plans);
    },
  };
}
