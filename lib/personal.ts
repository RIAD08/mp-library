/**
 * Espace personnel local-first : favoris, consultations récentes, progression,
 * planificateur et double compteur de temps.
 *
 * Logique pure (timestamps explicites) pour être testable hors navigateur.
 * Le stockage navigateur (localStorage) est optionnel et explicite :
 * aucune donnée n'est transmise à un serveur, aucun compte n'est requis.
 */

export const INACTIVITY_LIMIT_MS = 5 * 60 * 1000;

export type ChapterProgressStatus = "À faire" | "En cours" | "Révisé" | "Maîtrisé";
export const chapterProgressStatuses: ChapterProgressStatus[] = [
  "À faire",
  "En cours",
  "Révisé",
  "Maîtrisé",
];

export type ExerciseProgressStatus =
  | "Non commencé"
  | "En cours"
  | "Réussi"
  | "À retravailler";
export const exerciseProgressStatuses: ExerciseProgressStatus[] = [
  "Non commencé",
  "En cours",
  "Réussi",
  "À retravailler",
];

export interface RecentEntry {
  href: string;
  title: string;
  ts: number;
}

export interface PlannerObjective {
  id: string;
  text: string;
  subject: "maths" | "physique" | "les-deux";
  minutes: number;
  day: string; // YYYY-MM-DD local
}

export interface PersonalData {
  favorites: string[];
  recents: RecentEntry[];
  progress: Record<string, ChapterProgressStatus>;
  exerciseProgress: Record<string, ExerciseProgressStatus>;
  planner: PlannerObjective[];
  /** Son de fin de session du minuteur déclaré (activé par défaut, désactivable). */
  soundEnabled: boolean;
}

export const emptyPersonalData: PersonalData = {
  favorites: [],
  recents: [],
  progress: {},
  exerciseProgress: {},
  planner: [],
  soundEnabled: true,
};

/* ---------------- Favoris & consultations récentes ---------------- */

export function toggleFavorite(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export const MAX_RECENTS = 20;

export function addRecent(
  list: RecentEntry[],
  entry: RecentEntry,
): RecentEntry[] {
  const without = list.filter((item) => item.href !== entry.href);
  return [entry, ...without].slice(0, MAX_RECENTS);
}

/* ---------------- Progression ---------------- */

export function setProgressStatus<K extends string>(
  map: Record<K, string>,
  id: K,
  status: string,
): Record<K, string> {
  return { ...map, [id]: status };
}

export function progressStats(
  progress: Record<string, ChapterProgressStatus>,
  chapterIdsBySubject: Record<string, string[]>,
): {
  bySubject: Record<string, Record<ChapterProgressStatus, number> & { total: number; fait: number }>;
  toContinue: string[];
} {
  const bySubject: ProgressStats["bySubject"] = {};
  const toContinue: string[] = [];
  for (const [subject, ids] of Object.entries(chapterIdsBySubject)) {
    const counts: Record<ChapterProgressStatus, number> = {
      "À faire": 0,
      "En cours": 0,
      Révisé: 0,
      Maîtrisé: 0,
    };
    for (const id of ids) {
      const status = progress[id] ?? "À faire";
      counts[status] = (counts[status] ?? 0) + 1;
      if (status === "En cours") toContinue.push(id);
    }
    bySubject[subject] = {
      ...counts,
      total: ids.length,
      fait: counts["Révisé"] + counts["Maîtrisé"],
    };
  }
  return { bySubject, toContinue };
}

export type ProgressStats = ReturnType<typeof progressStats>;

export function exerciseProgressStats(
  progress: Record<string, ExerciseProgressStatus>,
  exerciseIds: string[],
): Record<ExerciseProgressStatus, number> {
  const counts: Record<ExerciseProgressStatus, number> = {
    "Non commencé": 0,
    "En cours": 0,
    Réussi: 0,
    "À retravailler": 0,
  };
  for (const id of exerciseIds) {
    const status = progress[id] ?? "Non commencé";
    counts[status] = (counts[status] ?? 0) + 1;
  }
  return counts;
}

/* ---------------- Planificateur ---------------- */

export function addObjective(
  list: PlannerObjective[],
  objective: PlannerObjective,
): PlannerObjective[] {
  return [...list, objective];
}

export function plannedMinutesBySubject(
  list: PlannerObjective[],
): Record<PlannerObjective["subject"], number> {
  const totals: Record<PlannerObjective["subject"], number> = {
    maths: 0,
    physique: 0,
    "les-deux": 0,
  };
  for (const item of list) totals[item.subject] += item.minutes;
  return totals;
}

/* ---------------- Dates locales (frontières jour/semaine/mois) ---------------- */

export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Lundi de la semaine locale contenant `date`, en clé jour. */
export function weekStartKey(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dow = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - dow);
  return dayKey(d);
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Répartit [startTs, endTs) dans des buckets par jour local. */
export function addMsToDayBuckets(
  buckets: Record<string, number>,
  startTs: number,
  endTs: number,
): Record<string, number> {
  if (endTs <= startTs) return buckets;
  const result = { ...buckets };
  let cursor = startTs;
  while (cursor < endTs) {
    const d = new Date(cursor);
    const nextMidnight = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate() + 1,
    ).getTime();
    const sliceEnd = Math.min(endTs, nextMidnight);
    const key = dayKey(d);
    result[key] = (result[key] ?? 0) + (sliceEnd - cursor);
    cursor = sliceEnd;
  }
  return result;
}

export interface PeriodTotals {
  today: number;
  week: number;
  month: number;
  total: number;
}

export function periodTotalsFromBuckets(
  buckets: Record<string, number>,
  now: Date,
): PeriodTotals {
  const today = dayKey(now);
  const weekStart = weekStartKey(now);
  const month = monthKey(now);
  let week = 0;
  let monthTotal = 0;
  let total = 0;
  for (const [key, ms] of Object.entries(buckets)) {
    total += ms;
    if (key >= weekStart && key <= today) week += ms;
    if (key.startsWith(month)) monthTotal += ms;
  }
  return { today: buckets[today] ?? 0, week, month: monthTotal, total };
}

/* ---------------- Compteur A : présence active estimée ---------------- */

export interface ActiveTimerState {
  enabled: boolean;
  buckets: Record<string, number>;
  lastActivityTs: number;
  lastTickTs: number;
}

export const emptyActiveTimer: ActiveTimerState = {
  enabled: false,
  buckets: {},
  lastActivityTs: 0,
  lastTickTs: 0,
};

/**
 * Applique un tick du compteur de présence active.
 * Crédite uniquement si activé, onglet visible et activité récente
 * (plafond : dernière activité + 5 min). Retourne le nouvel état.
 */
export function applyActiveTick(
  state: ActiveTimerState,
  nowTs: number,
  opts: { visible: boolean },
): ActiveTimerState {
  if (!state.enabled) {
    return { ...state, lastTickTs: nowTs };
  }
  if (!opts.visible) {
    return { ...state, lastTickTs: nowTs };
  }
  if (state.lastTickTs === 0) {
    return { ...state, lastTickTs: nowTs };
  }
  const creditEnd = Math.min(nowTs, state.lastActivityTs + INACTIVITY_LIMIT_MS);
  const creditStart = Math.max(state.lastTickTs, creditEnd - INACTIVITY_LIMIT_MS);
  if (creditEnd <= creditStart) {
    return { ...state, lastTickTs: nowTs };
  }
  return {
    ...state,
    buckets: addMsToDayBuckets(state.buckets, creditStart, creditEnd),
    lastTickTs: nowTs,
  };
}

/** Élection du leader multi-onglets : plus petite tabId parmi les cœurs frais. */
export function electActiveLeader(
  heartbeats: { tabId: string; ts: number }[],
  nowTs: number,
  selfId: string,
): boolean {
  const fresh = heartbeats
    .filter((h) => nowTs - h.ts <= 6000)
    .sort((a, b) => a.tabId.localeCompare(b.tabId));
  if (fresh.length === 0) return true;
  return fresh[0].tabId === selfId;
}

/* ---------------- Compteur B : temps d'étude déclaré ---------------- */

export type DeclaredSessionStatus =
  | "en cours"
  | "en pause"
  | "terminée"
  | "interrompue";

export interface DeclaredSession {
  id: string;
  subject: string | null;
  chapterId: string | null;
  startedAt: number;
  accumulatedMs: number;
  runningSinceTs: number | null;
  lastTickTs: number;
  status: DeclaredSessionStatus;
  /** Durée cible optionnelle en minutes (null = session libre). */
  targetMinutes?: number | null;
  /** Notification de fin déjà émise (exactly-once, persistée). */
  notified?: boolean;
  /** Notification affichée puis masquée par l'utilisateur. */
  notifiedDismissed?: boolean;
  /** Le son a-t-il pu être joué lors de la notification ? */
  soundPlayed?: boolean;
}

export function createDeclaredSession(
  id: string,
  nowTs: number,
  subject: string | null,
  chapterId: string | null,
  targetMinutes: number | null = null,
): DeclaredSession {
  return {
    id,
    subject,
    chapterId,
    startedAt: nowTs,
    accumulatedMs: 0,
    runningSinceTs: nowTs,
    lastTickTs: nowTs,
    status: "en cours",
    targetMinutes,
    notified: false,
    notifiedDismissed: false,
    soundPlayed: false,
  };
}

export function sessionTargetMs(session: DeclaredSession): number | null {
  const minutes = session.targetMinutes ?? null;
  if (minutes === null || !Number.isFinite(minutes) || minutes <= 0) return null;
  return Math.round(minutes * 60_000);
}

/**
 * Déclenche la notification de fin exactement une fois par session :
 * la première évaluation où la durée écoulée atteint la cible marque
 * `notified=true` (persisté par l'appelant) ; les suivantes ne réclament rien.
 */
export function claimTimerCompletion(
  session: DeclaredSession,
  nowTs: number,
): { session: DeclaredSession; claimed: boolean } {
  const targetMs = sessionTargetMs(session);
  if (targetMs === null || session.notified) return { session, claimed: false };
  if (declaredElapsedMs(session, nowTs) < targetMs) return { session, claimed: false };
  return { session: { ...session, notified: true }, claimed: true };
}

export function declaredElapsedMs(session: DeclaredSession, nowTs: number): number {
  if (session.runningSinceTs === null) return session.accumulatedMs;
  return session.accumulatedMs + Math.max(0, nowTs - session.runningSinceTs);
}

export function pauseDeclaredSession(
  session: DeclaredSession,
  nowTs: number,
): DeclaredSession {
  if (session.status !== "en cours" || session.runningSinceTs === null) return session;
  return {
    ...session,
    accumulatedMs: declaredElapsedMs(session, nowTs),
    runningSinceTs: null,
    lastTickTs: nowTs,
    status: "en pause",
  };
}

export function resumeDeclaredSession(
  session: DeclaredSession,
  nowTs: number,
): DeclaredSession {
  if (session.status !== "en pause" && session.status !== "interrompue") return session;
  return {
    ...session,
    runningSinceTs: nowTs,
    lastTickTs: nowTs,
    status: "en cours",
  };
}

export function finishDeclaredSession(
  session: DeclaredSession,
  nowTs: number,
): DeclaredSession {
  return {
    ...session,
    accumulatedMs: declaredElapsedMs(session, nowTs),
    runningSinceTs: null,
    lastTickTs: nowTs,
    status: "terminée",
  };
}

/**
 * Récupération après interruption (rechargement/fermeture inopinée) :
 * si la session était « en cours » mais que le dernier tick persisté date
 * de plus de `staleMs`, on comptabilise jusqu'au dernier tick et on marque
 * « interrompue » — le temps écoulé navigateur fermé n'est jamais compté.
 */
export function recoverDeclaredSession(
  session: DeclaredSession,
  nowTs: number,
  staleMs = 15000,
): DeclaredSession {
  if (session.status !== "en cours" || session.runningSinceTs === null) return session;
  if (nowTs - session.lastTickTs <= staleMs) return session;
  return {
    ...session,
    accumulatedMs:
      session.accumulatedMs + Math.max(0, session.lastTickTs - session.runningSinceTs),
    runningSinceTs: null,
    status: "interrompue",
  };
}

export function declaredPeriodTotals(
  sessions: DeclaredSession[],
  now: Date,
  nowTs: number,
): PeriodTotals {
  const buckets: Record<string, number> = {};
  for (const session of sessions) {
    const elapsed = declaredElapsedMs(session, nowTs);
    if (elapsed <= 0) continue;
    // Session attribuée à son jour de début ; session en cours comptée jusqu'à maintenant
    // via buckets par jour sur [startedAt, startedAt+elapsed) — approximation honnête documentée.
    const credited = addMsToDayBuckets(buckets, session.startedAt, session.startedAt + elapsed);
    Object.assign(buckets, credited);
  }
  return periodTotalsFromBuckets(buckets, now);
}

/* ---------------- Stockage local (navigateur uniquement) ---------------- */

export const PERSONAL_STORAGE_KEY = "mpl.personal.v1";
export const ACTIVE_TIMER_KEY = "mpl.activeTimer.v1";
export const DECLARED_SESSIONS_KEY = "mpl.declaredSessions.v1";
export const ACTIVE_LEADER_KEY = "mpl.activeLeader.v1";

export const PERSONAL_CHANGED_EVENT = "mpl-personal-changed";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) } as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(PERSONAL_CHANGED_EVENT));
  } catch {
    // Stockage indisponible (navigation privée…) : l'interface reste fonctionnelle.
  }
}

export function loadPersonalData(): PersonalData {
  if (typeof localStorage === "undefined") return emptyPersonalData;
  return readJson<PersonalData>(PERSONAL_STORAGE_KEY, emptyPersonalData);
}

export function savePersonalData(data: PersonalData): void {
  if (typeof localStorage === "undefined") return;
  writeJson(PERSONAL_STORAGE_KEY, data);
}

export function loadActiveTimer(): ActiveTimerState {
  if (typeof localStorage === "undefined") return emptyActiveTimer;
  return readJson<ActiveTimerState>(ACTIVE_TIMER_KEY, emptyActiveTimer);
}

export function saveActiveTimer(state: ActiveTimerState): void {
  if (typeof localStorage === "undefined") return;
  writeJson(ACTIVE_TIMER_KEY, state);
}

export interface DeclaredStore {
  sessions: DeclaredSession[];
}

export function loadDeclaredSessions(): DeclaredStore {
  if (typeof localStorage === "undefined") return { sessions: [] };
  try {
    const raw = localStorage.getItem(DECLARED_SESSIONS_KEY);
    const parsed = raw ? (JSON.parse(raw) as DeclaredStore) : { sessions: [] };
    return { sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [] };
  } catch {
    return { sessions: [] };
  }
}

export function saveDeclaredSessions(store: DeclaredStore): void {
  if (typeof localStorage === "undefined") return;
  writeJson(DECLARED_SESSIONS_KEY, store);
}

/** Supprime toutes les données personnelles locales (favoris, historique, progression, minuteurs). */
export function clearAllPersonalData(): void {
  if (typeof localStorage === "undefined") return;
  for (const key of [
    PERSONAL_STORAGE_KEY,
    ACTIVE_TIMER_KEY,
    DECLARED_SESSIONS_KEY,
    ACTIVE_LEADER_KEY,
  ]) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
  window.dispatchEvent(new Event(PERSONAL_CHANGED_EVENT));
}

export function recordRecentView(entry: RecentEntry): void {
  if (typeof localStorage === "undefined") return;
  const data = loadPersonalData();
  savePersonalData({ ...data, recents: addRecent(data.recents, entry) });
}
