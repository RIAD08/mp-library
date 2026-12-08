"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { chapterProfiles, type ChapterProfile } from "@/data/chapter-profiles";
import { exercises } from "@/data/exercises";
import { searchResources } from "@/data/search-index";
import {
  ACTIVE_LEADER_KEY,
  ACTIVE_TIMER_KEY,
  DECLARED_SESSIONS_KEY,
  PERSONAL_CHANGED_EVENT,
  PERSONAL_STORAGE_KEY,
  chapterProgressStatuses,
  claimTimerCompletion,
  clearAllPersonalData,
  createDeclaredSession,
  dayKey,
  declaredElapsedMs,
  declaredPeriodTotals,
  electActiveLeader,
  emptyActiveTimer,
  emptyPersonalData,
  exerciseProgressStats,
  exerciseProgressStatuses,
  finishDeclaredSession,
  loadActiveTimer,
  loadDeclaredSessions,
  loadPersonalData,
  pauseDeclaredSession,
  plannedMinutesBySubject,
  periodTotalsFromBuckets,
  progressStats,
  recoverDeclaredSession,
  resumeDeclaredSession,
  sessionTargetMs,
  saveActiveTimer,
  saveDeclaredSessions,
  savePersonalData,
  applyActiveTick,
  type ChapterProgressStatus,
  type DeclaredSession,
  type ExerciseProgressStatus,
  type PersonalData,
  type PlannerObjective,
} from "@/lib/personal";
import { playCompletionSound, unlockTimerAudio } from "@/lib/timer-sound";

function fmtMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h} h ${String(m).padStart(2, "0")} min`;
  if (m > 0) return `${m} min ${String(s).padStart(2, "0")} s`;
  return `${s} s`;
}

function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const btnBase =
  "inline-flex min-h-9 items-center justify-center rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand";
const btnPrimary = `${btnBase} bg-brand text-on-brand hover:bg-brand-strong`;
const btnGhost = `${btnBase} border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground`;
const btnActive = `${btnBase} bg-brand text-on-brand shadow-xs`;

function StatusButtons<T extends string>({
  statuses,
  value,
  onChange,
  ariaLabel,
}: {
  statuses: readonly T[];
  value: T;
  onChange: (status: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {statuses.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={value === status}
          onClick={() => onChange(status)}
          className={value === status ? btnActive : btnGhost}
        >
          {status}
        </button>
      ))}
    </div>
  );
}

/* ---- Magasin externe localStorage (useSyncExternalStore) ---- */

function subscribePersonal(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PERSONAL_CHANGED_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PERSONAL_CHANGED_EVENT, onStoreChange);
  };
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

let cachedPersonalRaw: string | null | undefined;
let cachedPersonal: PersonalData = emptyPersonalData;
function getPersonalSnapshot(): PersonalData {
  const raw = readRaw(PERSONAL_STORAGE_KEY);
  if (raw !== cachedPersonalRaw) {
    cachedPersonalRaw = raw;
    cachedPersonal = raw
      ? { ...emptyPersonalData, ...(JSON.parse(raw) as Partial<PersonalData>) }
      : emptyPersonalData;
  }
  return cachedPersonal;
}

let cachedActiveRaw: string | null | undefined;
let cachedActive = emptyActiveTimer;
function getActiveSnapshot() {
  const raw = readRaw(ACTIVE_TIMER_KEY);
  if (raw !== cachedActiveRaw) {
    cachedActiveRaw = raw;
    cachedActive = raw
      ? { ...emptyActiveTimer, ...(JSON.parse(raw) as Partial<typeof emptyActiveTimer>) }
      : emptyActiveTimer;
  }
  return cachedActive;
}

const EMPTY_SESSIONS: DeclaredSession[] = [];
let cachedSessionsRaw: string | null | undefined;
let cachedSessions: DeclaredSession[] = EMPTY_SESSIONS;
function getSessionsSnapshot(): DeclaredSession[] {
  const raw = readRaw(DECLARED_SESSIONS_KEY);
  if (raw !== cachedSessionsRaw) {
    cachedSessionsRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      cachedSessions =
        parsed && Array.isArray(parsed.sessions) ? parsed.sessions : EMPTY_SESSIONS;
    } catch {
      cachedSessions = EMPTY_SESSIONS;
    }
  }
  return cachedSessions;
}

export function PersonalSpace() {
  const personal = useSyncExternalStore(
    subscribePersonal,
    getPersonalSnapshot,
    () => emptyPersonalData,
  );
  const active = useSyncExternalStore(
    subscribePersonal,
    getActiveSnapshot,
    () => emptyActiveTimer,
  );
  const sessions = useSyncExternalStore(
    subscribePersonal,
    getSessionsSnapshot,
    () => EMPTY_SESSIONS,
  );
  const [now, setNow] = useState(() => Date.now());
  const [selectedChapterId, setSelectedChapterId] = useState(chapterProfiles[0]?.id ?? "");
  const [sessionSubject, setSessionSubject] = useState("");
  const [sessionChapter, setSessionChapter] = useState("");
  const [targetMinutes, setTargetMinutes] = useState<number | null>(null);
  const [customTarget, setCustomTarget] = useState("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [planText, setPlanText] = useState("");
  const [planSubject, setPlanSubject] = useState<PlannerObjective["subject"]>("maths");
  const [planMinutes, setPlanMinutes] = useState("60");
  const [planDay, setPlanDay] = useState(() => dayKey(new Date()));
  const tabIdRef = useRef<string | null>(null);
  const activityRef = useRef(0);

  // Récupération des sessions interrompues (écriture du magasin externe uniquement)
  useEffect(() => {
    const current = loadDeclaredSessions().sessions;
    const recovered = current.map((s) => recoverDeclaredSession(s, Date.now()));
    if (recovered.some((s, i) => s !== current[i])) {
      saveDeclaredSessions({ sessions: recovered });
    }
  }, []);

  // Activité récente (compteur A) : clic, clavier, défilement, tactile
  useEffect(() => {
    if (!active.enabled) return;
    const mark = () => {
      activityRef.current = Date.now();
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    for (const e of events) window.addEventListener(e, mark, { passive: true });
    return () => {
      for (const e of events) window.removeEventListener(e, mark);
    };
  }, [active.enabled]);

  // Ticks : présence active (leader uniquement) + horloge d'affichage
  useEffect(() => {
    const id = window.setInterval(() => {
      const ts = Date.now();
      setNow(ts);
      if (!tabIdRef.current) {
        tabIdRef.current =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `tab-${Math.random().toString(36).slice(2)}`;
      }
      const myTabId = tabIdRef.current;
      // Cœur de leadership multi-onglets (localStorage, fenêtre 6 s)
      let heartbeats: { tabId: string; ts: number }[] = [];
      try {
        const mine = { tabId: myTabId, ts };
        const raw = localStorage.getItem(ACTIVE_LEADER_KEY);
        const prev = raw ? (JSON.parse(raw) as { tabId: string; ts: number }[]) : [];
        heartbeats = [...(Array.isArray(prev) ? prev : []), mine].filter(
          (h) => ts - h.ts <= 6000,
        );
        localStorage.setItem(ACTIVE_LEADER_KEY, JSON.stringify(heartbeats));
      } catch {
        heartbeats = [{ tabId: myTabId, ts }];
      }
      const isLeader = electActiveLeader(heartbeats, ts, myTabId);
      if (isLeader) {
        const current = loadActiveTimer();
        const merged = {
          ...current,
          lastActivityTs: Math.max(current.lastActivityTs, activityRef.current),
        };
        saveActiveTimer(
          applyActiveTick(merged, ts, {
            visible: document.visibilityState === "visible",
          }),
        );
      }
      // Persistance du dernier tick déclaré + notification de fin (exactly once)
      const store = loadDeclaredSessions();
      if (store.sessions.some((s) => s.status === "en cours")) {
        let changed = false;
        const nextSessions = store.sessions.map((s) => {
          if (s.status !== "en cours") return s;
          changed = true;
          const ticked = { ...s, lastTickTs: ts };
          const { session: claimedSession, claimed } = claimTimerCompletion(ticked, ts);
          if (!claimed) return ticked;
          const soundEnabled = loadPersonalData().soundEnabled !== false;
          const played = soundEnabled
            ? playCompletionSound(audioCtxRef.current)
            : false;
          return { ...claimedSession, soundPlayed: played };
        });
        if (changed) saveDeclaredSessions({ sessions: nextSessions });
      }
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  // Flush à la disparition de l'onglet
  useEffect(() => {
    const flush = () => {
      const ts = Date.now();
      const store = loadDeclaredSessions();
      if (!store.sessions.some((s) => s.status === "en cours")) return;
      saveDeclaredSessions({
        sessions: store.sessions.map((s) =>
          s.status === "en cours" ? { ...s, lastTickTs: ts } : s,
        ),
      });
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("beforeunload", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("beforeunload", flush);
    };
  }, []);

  const persistPersonal = (next: PersonalData) => {
    savePersonalData(next);
  };

  const persistSessions = (next: DeclaredSession[]) => {
    saveDeclaredSessions({ sessions: next });
  };

  const activeTotals = useMemo(
    () => periodTotalsFromBuckets(active.buckets, new Date(now)),
    [active.buckets, now],
  );
  const declaredTotals = useMemo(
    () => declaredPeriodTotals(sessions, new Date(now), now),
    [sessions, now],
  );

  const runningSession =
    sessions.find((s) => s.status === "en cours") ??
    sessions.find((s) => s.status === "en pause" || s.status === "interrompue");

  const effectiveTargetMinutes = (() => {
    const custom = Number(customTarget);
    if (customTarget.trim() !== "" && Number.isFinite(custom) && custom > 0) {
      return custom;
    }
    return targetMinutes;
  })();

  const startSession = () => {
    const ts = Date.now();
    // Geste utilisateur : débloque le contexte audio pour le son de fin.
    audioCtxRef.current = unlockTimerAudio(audioCtxRef.current);
    const session = createDeclaredSession(
      `session-${ts}`,
      ts,
      sessionSubject || null,
      sessionChapter || null,
      effectiveTargetMinutes,
    );
    persistSessions([session, ...sessions]);
  };

  const updateSession = (id: string, updater: (s: DeclaredSession) => DeclaredSession) => {
    persistSessions(sessions.map((s) => (s.id === id ? updater(s) : s)));
  };

  const deleteSession = (id: string) =>
    persistSessions(sessions.filter((s) => s.id !== id));

  const chapterStats = useMemo(
    () =>
      progressStats(personal.progress, {
        maths: chapterProfiles.filter((p) => p.subject === "maths").map((p) => p.id),
        physique: chapterProfiles.filter((p) => p.subject === "physique").map((p) => p.id),
      }),
    [personal.progress],
  );

  const exerciseCounts = useMemo(
    () => exerciseProgressStats(personal.exerciseProgress, exercises.map((e) => e.id)),
    [personal.exerciseProgress],
  );

  const selectedProfile: ChapterProfile | undefined = chapterProfiles.find(
    (p) => p.id === selectedChapterId,
  );

  const favoriteResources = personal.favorites
    .map((href) => searchResources.find((r) => r.href === href))
    .filter((r) => r !== undefined);

  const planned = plannedMinutesBySubject(personal.planner);

  const clearAll = () => {
    if (window.confirm("Supprimer toutes vos données locales (favoris, historique, progression, minuteurs, planificateur) ?")) {
      clearAllPersonalData();
    }
  };

  return (
    <div className="space-y-6">
      {/* ---------- Double compteur ---------- */}
      <section aria-labelledby="timer-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="timer-titre" className="text-xl font-bold tracking-tight text-heading">
          Compteurs de temps d&apos;étude
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">
          Deux compteurs distincts, jamais additionnés. Données uniquement dans
          ce navigateur : aucun compte, aucune transmission.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* A — Présence active estimée */}
          <div className="rounded-xl border border-line bg-surface-alt/50 p-4">
            <h3 className="text-sm font-bold text-heading">
              Temps de présence active estimé sur MP Library
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Activé uniquement par vous. Compte l&apos;onglet visible avec
              activité récente ; pause après 5 minutes sans activité, onglet
              caché ou compteur désactivé. La lecture d&apos;un PDF sans
              interaction peut être comptée comme inactivité.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {!active.enabled ? (
                <button
                  type="button"
                  onClick={() => {
                    const ts = Date.now();
                    saveActiveTimer({ ...active, enabled: true, lastActivityTs: ts, lastTickTs: ts });
                  }}
                  className={btnPrimary}
                >
                  Activer le compteur de présence
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    saveActiveTimer({ ...active, enabled: false });
                  }}
                  className={btnGhost}
                >
                  Désactiver
                </button>
              )}
              <button
                type="button"
                onClick={clearAll}
                className={btnGhost}
              >
                Supprimer toutes mes données locales
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {[
                ["Aujourd'hui", fmtMs(activeTotals.today)],
                ["Cette semaine", fmtMs(activeTotals.week)],
                ["Ce mois-ci", fmtMs(activeTotals.month)],
                ["Total", fmtMs(activeTotals.total)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-surface p-2">
                  <dt className="text-[11px] font-medium text-muted">{label}</dt>
                  <dd className="font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* B — Temps d'étude déclaré */}
          <div className="rounded-xl border border-line bg-surface-alt/50 p-4">
            <h3 className="text-sm font-bold text-heading">
              Temps d&apos;étude déclaré par l&apos;utilisateur
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">
              Sessions démarrées explicitement. Continue pendant la navigation
              interne et onglet caché (session déclarée) ; jamais compté
              navigateur fermé — une session interrompue peut être reprise.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={personal.soundEnabled !== false}
                onClick={() => {
                  const nextEnabled = personal.soundEnabled === false;
                  if (nextEnabled) {
                    audioCtxRef.current = unlockTimerAudio(audioCtxRef.current);
                  }
                  persistPersonal({ ...personal, soundEnabled: nextEnabled });
                }}
                className={personal.soundEnabled !== false ? btnActive : btnGhost}
              >
                Son de fin de session : {personal.soundEnabled !== false ? "Activé" : "Désactivé"}
              </button>
              <span className="text-xs text-muted">
                Le son exige un geste initial (démarrer/activer) ; la notification visuelle s&apos;affiche toujours.
              </span>
            </div>
            {!runningSession ? (
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <label className="text-xs font-medium text-muted">
                    Matière (optionnel){" "}
                    <select
                      value={sessionSubject}
                      onChange={(e) => setSessionSubject(e.target.value)}
                      className="mt-1 block min-h-9 rounded-lg border border-line bg-surface px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      <option value="">Aucune</option>
                      <option value="Mathématiques">Mathématiques</option>
                      <option value="Physique">Physique</option>
                    </select>
                  </label>
                  <label className="text-xs font-medium text-muted">
                    Chapitre (optionnel){" "}
                    <select
                      value={sessionChapter}
                      onChange={(e) => setSessionChapter(e.target.value)}
                      className="mt-1 block min-h-9 max-w-56 rounded-lg border border-line bg-surface px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      <option value="">Aucun</option>
                      {chapterProfiles.map((p) => (
                        <option key={p.id} value={`${p.subjectLabel} — ${p.title}`}>
                          {p.subjectLabel} — {p.num} {p.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Durée cible de la session">
                  <span className="text-xs text-muted">Durée cible :</span>
                  {[25, 30, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      aria-pressed={customTarget.trim() === "" && targetMinutes === mins}
                      onClick={() => {
                        setTargetMinutes(mins);
                        setCustomTarget("");
                      }}
                      className={customTarget.trim() === "" && targetMinutes === mins ? btnActive : btnGhost}
                    >
                      {mins} min
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={effectiveTargetMinutes === null}
                    onClick={() => {
                      setTargetMinutes(null);
                      setCustomTarget("");
                    }}
                    className={effectiveTargetMinutes === null ? btnActive : btnGhost}
                  >
                    Aucune durée cible
                  </button>
                  <label className="text-xs font-medium text-muted">
                    Personnalisée (min){" "}
                    <input
                      type="number"
                      min="0.1"
                      step="0.5"
                      value={customTarget}
                      onChange={(e) => setCustomTarget(e.target.value)}
                      placeholder="Ex. 90"
                      className="mt-1 block min-h-9 w-24 rounded-lg border border-line bg-surface px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand sm:mt-0 sm:inline-block"
                    />
                  </label>
                </div>
                <button type="button" onClick={startSession} className={btnPrimary}>
                  Démarrer une session
                </button>
                {effectiveTargetMinutes !== null && (
                  <p className="text-xs text-muted">
                    À {effectiveTargetMinutes} minutes : notification visible (+ son si activé et autorisé), une seule fois. La session continue jusqu&apos;à Terminer.
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-foreground">
                  <span className="text-2xl font-bold">{fmtMs(declaredElapsedMs(runningSession, now))}</span>
                  {" "}· {runningSession.status}
                  {runningSession.subject ? ` · ${runningSession.subject}` : ""}
                  {runningSession.chapterId ? ` · ${runningSession.chapterId}` : ""}
                  {sessionTargetMs(runningSession) !== null
                    ? ` · cible ${fmtMs(sessionTargetMs(runningSession) as number)}`
                    : ""}
                </p>
                {runningSession.notified && !runningSession.notifiedDismissed && (
                  <div
                    role="status"
                    className="rounded-xl border border-brand/40 bg-brand/10 p-3 text-sm text-foreground"
                  >
                    <p className="font-semibold">Durée cible atteinte</p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {runningSession.soundPlayed
                        ? "Le signal sonore de fin de session a été joué une seule fois."
                        : "Aucun son n'a pu être joué (navigateur sans geste récent, onglet silencieux ou son désactivé) — cette notification visuelle fait foi."}{" "}
                      La session continue jusqu&apos;à ce que vous la terminiez.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateSession(runningSession.id, (s) => finishDeclaredSession(s, Date.now()))}
                        className={btnPrimary}
                      >
                        Terminer la session
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSession(runningSession.id, (s) => ({
                            ...s,
                            notifiedDismissed: true,
                          }))
                        }
                        className={btnGhost}
                      >
                        Masquer la notification
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {runningSession.status === "en cours" && (
                    <button type="button" onClick={() => updateSession(runningSession.id, (s) => pauseDeclaredSession(s, Date.now()))} className={btnGhost}>
                      Pause
                    </button>
                  )}
                  {(runningSession.status === "en pause" || runningSession.status === "interrompue") && (
                    <button type="button" onClick={() => updateSession(runningSession.id, (s) => resumeDeclaredSession(s, Date.now()))} className={btnPrimary}>
                      Reprendre
                    </button>
                  )}
                  <button type="button" onClick={() => updateSession(runningSession.id, (s) => finishDeclaredSession(s, Date.now()))} className={btnGhost}>
                    Terminer
                  </button>
                </div>
              </div>
            )}
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {[
                ["Aujourd'hui", fmtMs(declaredTotals.today)],
                ["Cette semaine", fmtMs(declaredTotals.week)],
                ["Ce mois-ci", fmtMs(declaredTotals.month)],
                ["Total", fmtMs(declaredTotals.total)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-surface p-2">
                  <dt className="text-[11px] font-medium text-muted">{label}</dt>
                  <dd className="font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <h3 className="mt-5 text-sm font-bold text-heading">Historique des sessions déclarées</h3>
        {sessions.length === 0 ? (
          <p className="mt-1 text-xs text-muted">Aucune session déclarée pour le moment.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-xs text-foreground">
                <span>
                  {fmtDate(s.startedAt)} · {fmtMs(declaredElapsedMs(s, now))} · {s.status}
                  {s.subject ? ` · ${s.subject}` : ""}
                  {s.chapterId ? ` · ${s.chapterId}` : ""}
                </span>
                <span className="flex gap-1.5">
                  {(s.status === "en pause" || s.status === "interrompue") && (
                    <button type="button" onClick={() => updateSession(s.id, (x) => resumeDeclaredSession(x, Date.now()))} className={btnGhost}>
                      Reprendre
                    </button>
                  )}
                  <button type="button" onClick={() => deleteSession(s.id)} aria-label="Supprimer cette session" className={btnGhost}>
                    Supprimer
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Favoris & consultations récentes ---------- */}
      <section aria-labelledby="favoris-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="favoris-titre" className="text-xl font-bold tracking-tight text-heading">
          Favoris et consultations récentes
        </h2>
        <h3 className="mt-4 text-sm font-bold text-heading">Favoris ({favoriteResources.length})</h3>
        {favoriteResources.length === 0 ? (
          <p className="mt-1 text-sm text-muted">
            Aucun favori. Utilisez le bouton « ☆ Favori » sur une ressource pour l&apos;ajouter ici.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {favoriteResources.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-alt/50 px-3 py-2 text-sm">
                <span>
                  <span className="font-medium text-foreground">{r.title}</span>{" "}
                  <span className="text-xs text-muted">· {r.subjectLabel} · {r.typeLabel}</span>
                </span>
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand hover:underline">
                  Consulter
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-heading">Consultations récentes ({personal.recents.length})</h3>
          {personal.recents.length > 0 && (
            <button
              type="button"
              onClick={() => persistPersonal({ ...personal, recents: [] })}
              className={btnGhost}
            >
              Effacer l&apos;historique
            </button>
          )}
        </div>
        {personal.recents.length === 0 ? (
          <p className="mt-1 text-sm text-muted">Aucune consultation enregistrée. Ouvrez un PDF via « Consulter » pour le retrouver ici.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {personal.recents.map((r) => (
              <li key={r.href} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-alt/50 px-3 py-2 text-sm">
                <span>
                  <span className="font-medium text-foreground">{r.title}</span>{" "}
                  <span className="text-xs text-muted">· {fmtDate(r.ts)}</span>
                </span>
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand hover:underline">
                  Consulter
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Progression chapitres ---------- */}
      <section aria-labelledby="progression-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="progression-titre" className="text-xl font-bold tracking-tight text-heading">
          Ma progression par chapitre
        </h2>
        <p className="mt-1 text-sm text-muted">
          Statut auto-déclaré par chapitre. Ouvrir un PDF ne marque rien :
          seul votre choix compte.
        </p>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(chapterStats.bySubject).map(([subject, stats]) => (
            <div key={subject} className="rounded-xl border border-line bg-surface-alt/50 p-3">
              <p className="font-semibold text-foreground">
                {subject === "maths" ? "Mathématiques" : "Physique"} : {stats.fait}/{stats.total} révisés ou maîtrisés
              </p>
              <p className="mt-1 text-xs text-muted">
                À faire {stats["À faire"]} · En cours {stats["En cours"]} · Révisé {stats["Révisé"]} · Maîtrisé {stats["Maîtrisé"]}
              </p>
            </div>
          ))}
        </div>
        {chapterStats.toContinue.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            À poursuivre :{" "}
            {chapterStats.toContinue
              .map((id) => {
                const p = chapterProfiles.find((x) => x.id === id);
                return p ? `${p.subjectLabel} ${p.num} ${p.title}` : id;
              })
              .join(" · ")}
          </p>
        )}
        <div className="mt-4">
          <label htmlFor="progress-chapter" className="text-sm font-semibold text-heading">
            Chapitre
          </label>
          <select
            id="progress-chapter"
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            className="mt-1 block min-h-11 w-full max-w-xl rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand"
          >
            {chapterProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.subjectLabel} — {String(p.num).padStart(2, "0")} {p.title}
              </option>
            ))}
          </select>
          <div className="mt-3">
            <StatusButtons<ChapterProgressStatus>
              statuses={chapterProgressStatuses}
              value={personal.progress[selectedChapterId] ?? "À faire"}
              ariaLabel="Statut de progression du chapitre sélectionné"
              onChange={(status) =>
                persistPersonal({
                  ...personal,
                  progress: { ...personal.progress, [selectedChapterId]: status },
                })
              }
            />
          </div>
        </div>
      </section>

      {/* ---------- Parcours d'étude (profil de chapitre) ---------- */}
      {selectedProfile && (
        <section aria-labelledby="parcours-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 id="parcours-titre" className="text-xl font-bold tracking-tight text-heading">
            Parcours — {selectedProfile.subjectLabel} {String(selectedProfile.num).padStart(2, "0")} {selectedProfile.title}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Étapes proposées uniquement à partir des ressources réellement
            disponibles. Terminer un parcours ne garantit pas la maîtrise.
          </p>
          <ol className="mt-4 space-y-3">
            <li className="rounded-xl border border-line bg-surface-alt/50 p-3">
              <p className="text-sm font-semibold text-foreground">1. Cours essentiel</p>
              <a href={selectedProfile.essential.href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-semibold text-brand hover:underline">
                {selectedProfile.essential.title}
              </a>
              <p className="text-xs text-muted">{selectedProfile.essential.detail}</p>
            </li>
            <li className="rounded-xl border border-line bg-surface-alt/50 p-3">
              <p className="text-sm font-semibold text-foreground">2. Résumé de cours</p>
              {selectedProfile.summaries.length === 0 ? (
                <p className="mt-1 text-sm text-muted">Non disponible pour ce chapitre.</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {selectedProfile.summaries.map((s) => (
                    <li key={s.href} className="text-sm">
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">{s.title}</a>{" "}
                      <span className="text-xs text-muted">({s.detail})</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li className="rounded-xl border border-line bg-surface-alt/50 p-3">
              <p className="text-sm font-semibold text-foreground">3. Exercices associés</p>
              {selectedProfile.exercises.length === 0 ? (
                <p className="mt-1 text-sm text-muted">Non disponible pour ce chapitre.</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {selectedProfile.exercises.map(({ exercise }) => (
                    <li key={exercise.id} className="text-sm">
                      <a href={exercise.statement.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
                        {exercise.title}
                      </a>{" "}
                      <span className="text-xs text-muted">
                        ({exercise.competition}
                        {exercise.year ? ` ${exercise.year}` : ""}
                        {exercise.years ? ` ${exercise.years.join(", ")}` : ""} —{" "}
                        {exercise.correction ? "corrigé disponible" : "sans corrigé publié"})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li className="rounded-xl border border-line bg-surface-alt/50 p-3">
              <p className="text-sm font-semibold text-foreground">4. Auto-évaluation</p>
              <p className="mt-1 text-xs text-muted">
                Marquez ce chapitre selon votre ressenti (section progression ci-dessus, même chapitre sélectionné) :{" "}
                <strong>{personal.progress[selectedProfile.id] ?? "À faire"}</strong>
              </p>
            </li>
          </ol>
          <p className="mt-3 text-xs text-muted">
            Prérequis et définitions/théorèmes : Non disponible (aucun contenu vérifié
            n&apos;est encore associé dans le catalogue). Exercices signalés
            « entraînement » dans leurs fiches : se référer à la fiche détaillée.
          </p>
        </section>
      )}

      {/* ---------- Exercices : progression ---------- */}
      <section aria-labelledby="exercices-progression-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="exercices-progression-titre" className="text-xl font-bold tracking-tight text-heading">
          Progression des exercices
        </h2>
        <p className="mt-1 text-sm text-muted">
          {Object.entries(exerciseCounts)
            .map(([label, count]) => `${label} : ${count}`)
            .join(" · ")}
        </p>
        <ExerciseProgressForm
          onSelect={(id, status) =>
            persistPersonal({
              ...personal,
              exerciseProgress: { ...personal.exerciseProgress, [id]: status },
            })
          }
          progress={personal.exerciseProgress}
        />
      </section>

      {/* ---------- Planificateur ---------- */}
      <section aria-labelledby="planificateur-titre" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="planificateur-titre" className="text-xl font-bold tracking-tight text-heading">
          Planificateur d&apos;étude
        </h2>
        <p className="mt-1 text-sm text-muted">
          Objectifs personnels (30 min, 1 h, 2 h ou durée libre). Aucun rappel
          automatique, aucune routine imposée.
        </p>
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const text = planText.trim();
            const minutes = Number(planMinutes);
            if (!text || !Number.isFinite(minutes) || minutes <= 0) return;
            persistPersonal({
              ...personal,
              planner: [
                ...personal.planner,
                { id: `plan-${Date.now()}`, text, subject: planSubject, minutes: Math.round(minutes), day: planDay },
              ],
            });
            setPlanText("");
          }}
        >
          <label className="text-xs font-medium text-muted">
            Objectif
            <input
              value={planText}
              onChange={(e) => setPlanText(e.target.value)}
              placeholder="Ex. Revoir les séries entières"
              className="mt-1 block min-h-11 w-64 max-w-full rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand"
            />
          </label>
          <label className="text-xs font-medium text-muted">
            Matière
            <select value={planSubject} onChange={(e) => setPlanSubject(e.target.value as PlannerObjective["subject"])} className="mt-1 block min-h-11 rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand">
              <option value="maths">Mathématiques</option>
              <option value="physique">Physique</option>
              <option value="les-deux">Les deux</option>
            </select>
          </label>
          <label className="text-xs font-medium text-muted">
            Durée (min)
            <input type="number" min={1} value={planMinutes} onChange={(e) => setPlanMinutes(e.target.value)} className="mt-1 block min-h-11 w-24 rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand" />
          </label>
          <label className="text-xs font-medium text-muted">
            Jour
            <input type="date" value={planDay} onChange={(e) => setPlanDay(e.target.value)} className="mt-1 block min-h-11 rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand" />
          </label>
          <button type="submit" className={btnPrimary}>Ajouter</button>
        </form>
        <p className="mt-3 text-xs text-muted">
          Temps planifié : Mathématiques {planned.maths} min · Physique {planned.physique} min · Les deux {planned["les-deux"]} min
        </p>
        {personal.planner.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Aucun objectif planifié.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {personal.planner.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-alt/50 px-3 py-2 text-sm">
                <span>
                  <span className="font-medium text-foreground">{item.text}</span>{" "}
                  <span className="text-xs text-muted">
                    · {item.day} · {item.minutes} min · {item.subject === "les-deux" ? "Les deux" : item.subject === "maths" ? "Mathématiques" : "Physique"}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`Supprimer l'objectif ${item.text}`}
                  onClick={() => persistPersonal({ ...personal, planner: personal.planner.filter((p) => p.id !== item.id) })}
                  className={btnGhost}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-xs leading-5 text-muted">
        Confidentialité : favoris, historique, progression, planificateur et
        minuteurs sont stockés uniquement dans ce navigateur (localStorage),
        jamais transmis à un serveur. Aucun compte requis. Le bouton
        « Supprimer toutes mes données locales » (section minuteurs) efface tout.
      </p>
    </div>
  );
}

function ExerciseProgressForm({
  progress,
  onSelect,
}: {
  progress: Record<string, ExerciseProgressStatus>;
  onSelect: (id: string, status: ExerciseProgressStatus) => void;
}) {
  const [selectedId, setSelectedId] = useState(exercises[0]?.id ?? "");
  const selected = exercises.find((e) => e.id === selectedId);
  return (
    <div className="mt-3">
      <label htmlFor="exercise-progress-select" className="text-sm font-semibold text-heading">
        Exercice
      </label>
      <select
        id="exercise-progress-select"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="mt-1 block min-h-11 w-full max-w-xl rounded-xl border border-line bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-brand"
      >
        {exercises.map((e) => (
          <option key={e.id} value={e.id}>
            {e.subject === "maths" ? "Mathématiques" : "Physique"} — {e.title}
          </option>
        ))}
      </select>
      {selected && (
        <p className="mt-1 text-xs text-muted">
          {selected.competition}
          {selected.year ? ` ${selected.year}` : ""}
          {selected.years ? ` ${selected.years.join(", ")}` : ""} ·{" "}
          {selected.correction ? "corrigé disponible" : "sans corrigé publié"}
        </p>
      )}
      <div className="mt-3">
        <StatusButtons<ExerciseProgressStatus>
          statuses={exerciseProgressStatuses}
          value={progress[selectedId] ?? "Non commencé"}
          ariaLabel="État de progression de l'exercice sélectionné"
          onChange={(status) => onSelect(selectedId, status)}
        />
      </div>
      <p className="mt-2 text-xs text-muted">
        Ouvrir un exercice ne change pas son statut : choisissez-le explicitement.
      </p>
    </div>
  );
}
