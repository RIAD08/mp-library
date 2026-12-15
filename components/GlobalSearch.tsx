"use client";

import { useMemo, useState } from "react";

import { FavoriteButton } from "@/components/FavoriteButton";
import {
  filterSearchResources,
  searchDownloadHref,
  searchResources,
  type SearchSubjectFilter,
  type SearchTypeFilter,
} from "@/data/search-index";
import { recordRecentView } from "@/lib/personal";

const suggestions = [
  "Électrostatique",
  "Séries entières",
  "Michelson",
  "Réduction des endomorphismes",
];

const subjectFilters: { id: SearchSubjectFilter; label: string }[] = [
  { id: "all", label: "Tout" },
  { id: "maths", label: "Mathématiques" },
  { id: "physique", label: "Physique" },
];

const typeFilters: { id: SearchTypeFilter; label: string }[] = [
  { id: "all", label: "Tous types" },
  { id: "cours", label: "Cours" },
  { id: "resume", label: "Résumés" },
  { id: "annale", label: "Annales CCP" },
];

/**
 * Recherche globale locale (métadonnées uniquement, aucun contenu PDF).
 * Résultats dynamiques, filtres matière/type combinables, état vide clair.
 */
export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<SearchSubjectFilter>("all");
  const [type, setType] = useState<SearchTypeFilter>("all");

  const hasActiveSearch =
    query.trim() !== "" || subject !== "all" || type !== "all";

  const results = useMemo(
    () => filterSearchResources(searchResources, { query, subject, type }),
    [query, subject, type],
  );

  const reset = () => {
    setQuery("");
    setSubject("all");
    setType("all");
  };

  return (
    <section
      aria-labelledby="recherche-globale-titre"
      className="mt-10 rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
    >
      <h2
        id="recherche-globale-titre"
        className="text-xl font-bold tracking-tight text-heading"
      >
        Rechercher une ressource
      </h2>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">
        Recherche dans les titres, chapitres et mots-clés des cours essentiels
        et des résumés de Mathématiques et de Physique ({searchResources.length}{" "}
        ressources). La recherche ne parcourt pas le contenu des PDF.
      </p>

      <div className="mt-4">
        <label htmlFor="global-search-input" className="text-sm font-semibold text-heading">
          Rechercher un cours ou un résumé
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="global-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex. électrostatique, séries entières, Michelson…"
            className="min-h-11 w-full flex-1 rounded-xl border border-line bg-surface-alt/50 px-4 py-3 text-sm text-foreground shadow-xs placeholder:text-muted/70 focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          />
          {hasActiveSearch && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
        <div role="group" aria-label="Filtrer par matière" className="flex flex-wrap items-center gap-1.5">
          {subjectFilters.map((filter) => {
            const selected = subject === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSubject(filter.id)}
                className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand ${selected ? "bg-brand text-on-brand shadow-xs" : "border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground"}`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Filtrer par type de document" className="flex flex-wrap items-center gap-1.5">
          {typeFilters.map((filter) => {
            const selected = type === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setType(filter.id)}
                className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand ${selected ? "bg-brand text-on-brand shadow-xs" : "border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground"}`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {!hasActiveSearch && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted">Exemples :</span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuery(suggestion)}
              className="min-h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium text-foreground/80 transition-colors hover:bg-surface-alt hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <p aria-live="polite" className="mt-4 text-xs font-medium text-muted">
        {!hasActiveSearch
          ? "Tapez un mot-clé ou choisissez un filtre pour afficher les ressources correspondantes."
          : results.length === 0
            ? "Aucun résultat pour cette recherche."
            : `${results.length} ressource${results.length > 1 ? "s" : ""} trouvée${results.length > 1 ? "s" : ""}.`}
      </p>

      {hasActiveSearch &&
        (results.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line bg-surface-alt/40 p-5 text-center">
            <p className="text-sm font-medium text-foreground">
              Aucun document ne correspond à « {query.trim()} ».
            </p>
            <p className="mt-1 text-xs text-muted">
              Essayez un autre mot-clé, sans accent si besoin, ou réinitialisez la recherche.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 inline-flex min-h-9 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-on-brand transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
            >
              Réinitialiser la recherche
            </button>
          </div>
        ) : (
          <ul className="mt-3 max-h-[32rem] space-y-2 overflow-y-auto pr-1">
            {results.map((resource) => (
              <li
                key={resource.id}
                className="flex flex-col gap-2 rounded-xl border border-line bg-surface-alt/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">
                      {resource.subjectLabel}
                    </span>
                    <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                      {resource.typeLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 break-words text-sm font-semibold text-foreground">
                    {resource.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    {resource.description}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  <a
                    href={resource.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      recordRecentView({
                        href: resource.href,
                        title: resource.title,
                        ts: Date.now(),
                      })
                    }
                    aria-label={
                      resource.type === "annale"
                        ? resource.href.startsWith("/ccp-physique-pc")
                          ? `Consulter ${resource.title} dans CCP Physique PC`
                          : `Consulter ${resource.title} dans CCP énoncés et corrigés`
                        : `Consulter ${resource.title} (PDF, nouvel onglet)`
                    }
                    className="inline-flex min-h-9 items-center justify-center rounded-lg bg-brand px-3.5 text-xs font-semibold text-on-brand transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    Consulter
                  </a>
                  <a
                    href={searchDownloadHref(resource)}
                    download={resource.fileName}
                    aria-label={`Télécharger ${resource.title} (PDF)`}
                    className="inline-flex min-h-9 items-center justify-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
                  >
                    Télécharger
                  </a>
                  <FavoriteButton resourceId={resource.href} title={resource.title} />
                </div>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
