export type Kid = {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
};

export type Chore = {
  id: string;
  name: string;
  emoji: string;
};

/** The chores a kid confirmed for one specific day. */
export type DayList = {
  kidId: string;
  date: string;
  choreIds: string[];
  confirmedAt: string;
};

/** A kid's default chore set for a week, plus cash-in state. */
export type WeekPlan = {
  kidId: string;
  weekStart: string;
  choreIds: string[];
  cashedInAt: string | null;
  bucksAtCashIn: number | null;
};

/** One row of week history. */
export type WeekRecord = {
  weekStart: string;
  totalBucks: number;
  cashedInAt: string | null;
};

export interface Repo {
  init(): Promise<void>;

  listKids(): Promise<Kid[]>;
  getKid(id: string): Promise<Kid | null>;
  createKid(name: string, avatar: string): Promise<Kid>;
  /** Remove a kid and all their history (week plans, day lists, completions). */
  deleteKid(id: string): Promise<void>;

  getWeekPlan(kidId: string, weekStart: string): Promise<WeekPlan | null>;
  setWeekPlanChores(kidId: string, weekStart: string, choreIds: string[]): Promise<void>;
  cashInWeek(kidId: string, weekStart: string, bucks: number): Promise<void>;

  getDayList(kidId: string, date: string): Promise<DayList | null>;
  /**
   * Confirm (or re-confirm) the chore list for a day. Completions of chores
   * no longer on the list are pruned so earned bucks always match the list.
   */
  confirmDayList(kidId: string, date: string, choreIds: string[]): Promise<void>;

  getCompletedChoreIds(kidId: string, date: string): Promise<string[]>;
  setChoreCompleted(
    kidId: string,
    date: string,
    choreId: string,
    completed: boolean
  ): Promise<void>;
  /** Raw completion counts for the given dates, keyed by date (missing = 0). */
  getCompletionCounts(kidId: string, dates: string[]): Promise<Record<string, number>>;

  listWeekRecords(kidId: string): Promise<WeekRecord[]>;
}
