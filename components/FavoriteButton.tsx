"use client";

import { useEffect, useState } from "react";

import {
  loadPersonalData,
  savePersonalData,
  toggleFavorite,
} from "@/lib/personal";

/**
 * Bouton favori local (aucun compte, aucune transmission).
 * Identifiant stable : l'URL de la ressource.
 */
export function FavoriteButton({
  resourceId,
  title,
}: {
  resourceId: string;
  title: string;
}) {
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFavorite(loadPersonalData().favorites.includes(resourceId));
    };
    sync();
    window.addEventListener("mpl-personal-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mpl-personal-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [resourceId]);

  const toggle = () => {
    const data = loadPersonalData();
    const favorites = toggleFavorite(data.favorites, resourceId);
    savePersonalData({ ...data, favorites });
    setFavorite(favorites.includes(resourceId));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorite}
      aria-label={
        favorite
          ? `Retirer « ${title} » des favoris`
          : `Ajouter « ${title} » aux favoris`
      }
      className={`inline-flex min-h-9 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand ${favorite ? "border-brand bg-brand/10 text-brand" : "border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground"}`}
    >
      <span aria-hidden="true">{favorite ? "★" : "☆"}</span>
      <span className="ml-1">{favorite ? "Favori" : "Favori"}</span>
    </button>
  );
}
