"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import {
  curriculumNodes,
  getCurriculumNode,
  getGalaxyGroups,
  layoutCurriculumNodes,
} from "@/data/curriculum-map";
import { chapterPath } from "@/data/chapter-profiles";
import { normalizeSearchText } from "@/data/search-index";
import {
  PERSONAL_CHANGED_EVENT,
  PERSONAL_STORAGE_KEY,
  chapterProgressStatuses,
  emptyPersonalData,
  loadPersonalData,
  savePersonalData,
  type ChapterProgressStatus,
  type PersonalData,
} from "@/lib/personal";

function subscribePersonal(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PERSONAL_CHANGED_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PERSONAL_CHANGED_EVENT, onStoreChange);
  };
}

let cachedRaw: string | null | undefined;
let cachedData: PersonalData = emptyPersonalData;
function getPersonalSnapshot(): PersonalData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PERSONAL_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedData = raw
      ? { ...emptyPersonalData, ...(JSON.parse(raw) as Partial<PersonalData>) }
      : emptyPersonalData;
  }
  return cachedData;
}

const pillBase =
  "inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand";
const pillActive = `${pillBase} bg-brand text-on-brand`;
const pillGhost = `${pillBase} border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground`;

export function CurriculumMap() {
  const [subject, setSubject] = useState<"maths" | "physique">("maths");
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState(curriculumNodes[0]?.profile.id ?? "");
  const personal = useSyncExternalStore(
    subscribePersonal,
    getPersonalSnapshot,
    () => emptyPersonalData,
  );

  const galaxyGroups = useMemo(() => getGalaxyGroups(subject), [subject]);
  const layoutById = useMemo(
    () => new Map(layoutCurriculumNodes(subject).map((item) => [item.nodeId, item])),
    [subject],
  );

  const nodes = useMemo(() => {
    const tokens = normalizeSearchText(query).split(" ").filter(Boolean);
    return curriculumNodes.filter((node) => {
      if (node.profile.subject !== subject) return false;
      if (sectionFilter !== "all") {
        const layout = layoutById.get(node.profile.id);
        if (!layout || layout.groupId !== sectionFilter) return false;
      }
      if (tokens.length === 0) return true;
      const haystack = normalizeSearchText(`${node.profile.title} ${node.part ?? ""}`);
      return tokens.every((t) => haystack.includes(t));
    });
  }, [subject, query, sectionFilter, layoutById]);

  const selected = getCurriculumNode(selectedId) ?? nodes[0];
  const selectedStatus: ChapterProgressStatus =
    (selected && (personal.progress[selected.profile.id] as ChapterProgressStatus)) ||
    "À faire";

  const setStatus = (status: ChapterProgressStatus) => {
    if (!selected) return;
    const data = loadPersonalData();
    savePersonalData({
      ...data,
      progress: { ...data.progress, [selected.profile.id]: status },
    });
  };

  const searching = query.trim() !== "" || sectionFilter !== "all";

  const sections = useMemo(() => {
    return galaxyGroups
      .map((group) => ({
        group,
        nodes: nodes.filter((n) => layoutById.get(n.profile.id)?.groupId === group.id),
      }))
      .filter((s) => s.nodes.length > 0);
  }, [nodes, galaxyGroups, layoutById]);

  const toggleSection = (id: string) =>
    setExpanded((prev) => {
      const currentlyOpen = searching ? true : (prev[id] ?? true);
      return { ...prev, [id]: !currentlyOpen };
    });

  const isOpen = (id: string) => searching || (expanded[id] ?? true);

  return (
    <div className="mt-8 space-y-5">
      {/* Matière + recherche */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choisir la matière">
          {(
            [
              { id: "maths", label: "Mathématiques" },
              { id: "physique", label: "Physique" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={subject === tab.id}
              onClick={() => {
                setSubject(tab.id);
                setSectionFilter("all");
                const first = curriculumNodes.find((n) => n.profile.subject === tab.id);
                if (first) setSelectedId(first.profile.id);
              }}
              className={subject === tab.id ? pillActive : pillGhost}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="carte-recherche">
            Rechercher un chapitre
          </label>
          <input
            id="carte-recherche"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un chapitre…"
            className="min-h-11 w-full flex-1 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-brand"
          />
          {query.trim() !== "" && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className={`${pillGhost} shrink-0`}
            >
              Réinitialiser
            </button>
          )}
        </div>

        <div role="group" aria-label="Filtrer par section" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={sectionFilter === "all"}
            onClick={() => setSectionFilter("all")}
            className={sectionFilter === "all" ? pillActive : pillGhost}
          >
            Toutes les sections
          </button>
          {galaxyGroups.map((group) => {
            const count = curriculumNodes.filter(
              (n) =>
                n.profile.subject === subject &&
                layoutCurriculumNodes(subject).find((l) => l.nodeId === n.profile.id)?.groupId ===
                  group.id,
            ).length;
            return (
              <button
                key={group.id}
                type="button"
                aria-pressed={sectionFilter === group.id}
                onClick={() => setSectionFilter(group.id)}
                className={sectionFilter === group.id ? pillActive : pillGhost}
              >
                <span
                  aria-hidden="true"
                  className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: group.color }}
                />
                {group.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {nodes.length} chapitre{nodes.length > 1 ? "s" : ""}{" "}
        {subject === "maths" ? "de mathématiques" : "de physique"} affiché{nodes.length > 1 ? "s" : ""}.
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Sections dépliables + lignes de chapitres */}
        <div className="space-y-4">
          {sections.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted">
              Aucun chapitre ne correspond à la recherche.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSectionFilter("all");
                }}
                className="font-semibold text-brand hover:underline"
              >
                Réinitialiser
              </button>
            </p>
          ) : (
            sections.map(({ group, nodes: groupNodes }) => {
              const open = isOpen(group.id);
              const panelId = `section-${group.id}`;
              return (
                <section
                  key={group.id}
                  aria-labelledby={`${panelId}-titre`}
                  className="rounded-2xl border border-line bg-surface"
                >
                  <h2 id={`${panelId}-titre`} className="font-sans">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => toggleSection(group.id)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-5 py-3 text-left focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      <span className="flex items-center gap-2.5 text-base font-semibold text-foreground">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        {group.label}
                        <span className="text-sm font-normal text-muted">
                          ({groupNodes.length})
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-muted">
                        {open ? "▾" : "▸"}
                      </span>
                    </button>
                  </h2>
                  {open && (
                    <ul id={panelId} className="divide-y divide-line border-t border-line">
                      {groupNodes.map((node) => {
                        const status =
                          (personal.progress[node.profile.id] as ChapterProgressStatus) ||
                          "À faire";
                        const isSelected = selected?.profile.id === node.profile.id;
                        return (
                          <li key={node.profile.id}>
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedId(node.profile.id)}
                              className={`flex min-h-12 w-full flex-wrap items-center gap-3 px-5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-brand ${isSelected ? "bg-brand/10" : "hover:bg-surface-alt/60"}`}
                            >
                              <span
                                aria-hidden="true"
                                className="w-10 shrink-0 text-center text-sm font-bold tabular-nums text-muted"
                              >
                                {String(node.profile.num).padStart(2, "0")}
                              </span>
                              <span className="min-w-40 flex-1 text-sm font-medium text-foreground">
                                {node.profile.title}
                              </span>
                              <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                                <span className="rounded-full border border-line bg-surface-alt/60 px-2 py-0.5 text-muted">
                                  Cours
                                </span>
                                {node.hasSummary ? (
                                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">
                                    Résumé
                                  </span>
                                ) : (
                                  <span className="rounded-full border border-line px-2 py-0.5 text-muted">
                                    Sans résumé
                                  </span>
                                )}
                                {node.exerciseCount > 0 && (
                                  <span className="rounded-full border border-line px-2 py-0.5 text-muted">
                                    Exercices · {node.exerciseCount}
                                  </span>
                                )}
                                <span className="text-muted">{status}</span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </div>

        {/* Détail du chapitre sélectionné */}
        {selected && (
          <section
            aria-labelledby="carte-detail-titre"
            className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {selected.profile.subjectLabel}
              {selected.part ? ` · ${selected.part}` : ""}
            </p>
            <h2 id="carte-detail-titre" className="mt-1 font-sans text-xl font-bold text-foreground">
              {String(selected.profile.num).padStart(2, "0")} {selected.profile.title}
            </h2>
            <p className="mt-1.5">
              <a
                href={chapterPath(selected.profile)}
                className="text-sm font-semibold text-brand hover:underline"
              >
                Fiche complète du chapitre →
              </a>
            </p>

            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-foreground">Cours essentiel</dt>
                <dd className="mt-1">
                  <span className="font-medium text-success">Disponible</span>{" "}
                  <span className="text-muted">— {selected.profile.essential.detail}</span>
                  <span className="mt-1 block">
                    <a
                      href={selected.profile.essential.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand hover:underline"
                    >
                      {selected.profile.essential.title}
                    </a>
                  </span>
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground">Résumé de cours</dt>
                <dd className="mt-1">
                  {selected.profile.summaries.length === 0 ? (
                    <span className="text-muted">Non disponible pour ce chapitre.</span>
                  ) : (
                    <ul className="space-y-1">
                      {selected.profile.summaries.map((s) => (
                        <li key={s.href}>
                          <span className="font-medium text-success">Disponible</span>{" "}
                          <a href={s.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
                            {s.title}
                          </a>{" "}
                          <span className="text-xs text-muted">({s.detail})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground">Exercices et concours associés</dt>
                <dd className="mt-1">
                  {selected.profile.exercises.length === 0 ? (
                    <span className="text-muted">Non disponible pour ce chapitre.</span>
                  ) : (
                    <ul className="space-y-1">
                      {selected.profile.exercises.map(({ exercise }) => (
                        <li key={exercise.id}>
                          <span className="font-medium text-success">Disponible</span>{" "}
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
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground">Prérequis</dt>
                <dd className="mt-1 text-muted">
                  Non disponible — aucun prérequis officiel vérifié n&apos;est publié
                  dans le catalogue.
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground">Chapitres liés</dt>
                <dd className="mt-1">
                  {selected.relatedIds.length === 0 ? (
                    <span className="text-muted">Non disponible pour ce chapitre.</span>
                  ) : (
                    <>
                      <p className="text-xs text-muted">
                        Même partie du catalogue (relation inférée par la plateforme,
                        pas un prérequis officiel) :
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {selected.relatedIds.map((id) => {
                          const related = getCurriculumNode(id);
                          if (!related) return null;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setSelectedId(id)}
                              className={pillGhost}
                            >
                              {related.profile.num} {related.profile.title}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </dd>
              </div>

              <div>
                <dt className="font-semibold text-foreground">Ma progression</dt>
                <dd className="mt-2">
                  <div role="group" aria-label="Statut de progression" className="flex flex-wrap gap-1.5">
                    {chapterProgressStatuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        aria-pressed={selectedStatus === status}
                        onClick={() => setStatus(status)}
                        className={selectedStatus === status ? pillActive : pillGhost}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    Synchronisé avec Mon espace (même stockage local).
                  </p>
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
