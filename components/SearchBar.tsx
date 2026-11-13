"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Libellé accessible du champ. Par défaut : recherche de chapitre. */
  label?: string;
  placeholder?: string;
  /** Identifiant du champ, pour éviter les doublons sur une même page. */
  id?: string;
};

export function SearchBar({
  value,
  onChange,
  label = "Rechercher un chapitre",
  placeholder = "Titre ou nom de fichier…",
  id = "chapter-search",
}: Props) {
  return (
    <div className="mt-6">
      <label htmlFor={id} className="text-sm font-semibold text-heading">
        {label}
      </label>
      <input
        id={id}
        type="search"
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-foreground shadow-xs placeholder:text-muted/70 focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
