"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";

import { chapterProfiles } from "@/data/chapter-profiles";
import { searchResources } from "@/data/search-index";
import {
  PERSONAL_CHANGED_EVENT,
  PERSONAL_STORAGE_KEY,
  emptyPersonalData,
  progressStats,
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

/**
 * Résumé d'activité locale réelle (favoris, consultations récentes,
 * progression) lu dans le stockage du navigateur. État vide honnête
 * lorsqu'aucune activité n'existe — jamais de données inventées.
 */
export function HomePersonalSummary() {
  const personal = useSyncExternalStore(
    subscribePersonal,
    getPersonalSnapshot,
    () => emptyPersonalData,
  );

  const stats = useMemo(
    () =>
      progressStats(personal.progress, {
        maths: chapterProfiles.filter((p) => p.subject === "maths").map((p) => p.id),
        physique: chapterProfiles.filter((p) => p.subject === "physique").map((p) => p.id),
      }),
    [personal.progress],
  );

  const hasActivity =
    personal.favorites.length > 0 ||
    personal.recents.length > 0 ||
    stats.toContinue.length > 0 ||
    Object.keys(personal.progress).length > 0;

  return (
    <section aria-labelledby="resume-personnel-titre" className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
        <h2 id="resume-personnel-titre" className="text-2xl font-bold tracking-tight text-heading">
          Reprendre où vous étiez
        </h2>
        <Link href="/espace" className="text-sm font-semibold text-brand hover:underline">
          Ouvrir Mon espace →
        </Link>
      </div>

      {!hasActivity ? (
        <p className="mt-4 max-w-3xl text-sm leading-6 text-muted">
          Aucune activité locale pour le moment. Ouvrez une ressource, ajoutez
          un favori ou marquez un chapitre dans{" "}
          <Link href="/espace" className="font-semibold text-brand hover:underline">
            Mon espace
          </Link>{" "}
          pour retrouver ici vos consultations et votre progression.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="text-sm font-bold text-heading">
              Favoris ({personal.favorites.length})
            </h3>
            {personal.favorites.length === 0 ? (
              <p className="mt-1 text-xs text-muted">Aucun favori pour le moment.</p>
            ) : (
              <ul className="mt-2 space-y-1">
                {personal.favorites.slice(0, 3).map((href) => {
                  const resource = searchResources.find((r) => r.href === href);
                  return (
                    <li key={href} className="text-sm">
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-brand hover:underline"
                      >
                        {resource?.title ?? href}
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="text-sm font-bold text-heading">Consultations récentes</h3>
            {personal.recents.length === 0 ? (
              <p className="mt-1 text-xs text-muted">Aucune consultation enregistrée.</p>
            ) : (
              <ul className="mt-2 space-y-1">
                {personal.recents.slice(0, 3).map((recent) => (
                  <li key={recent.href} className="text-sm">
                    <a
                      href={recent.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-brand hover:underline"
                    >
                      {recent.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="text-sm font-bold text-heading">Progression</h3>
            <p className="mt-1 text-sm text-muted">
              Mathématiques : {stats.bySubject.maths?.fait ?? 0}/
              {stats.bySubject.maths?.total ?? 0} révisés ou maîtrisés
            </p>
            <p className="text-sm text-muted">
              Physique : {stats.bySubject.physique?.fait ?? 0}/
              {stats.bySubject.physique?.total ?? 0} révisés ou maîtrisés
            </p>
            {stats.toContinue.length > 0 && (
              <p className="mt-1 text-xs text-muted">
                À poursuivre : {stats.toContinue.length} chapitre
                {stats.toContinue.length > 1 ? "s" : ""} entamé{stats.toContinue.length > 1 ? "s" : ""}.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
