"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="mt-6">
      <label htmlFor="chapter-search" className="text-sm font-semibold text-heading">
        Rechercher un chapitre
      </label>
      <input
        id="chapter-search"
        type="search"
        placeholder="Titre ou nom de fichier…"
        className="mt-2 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-foreground shadow-xs placeholder:text-muted/70 focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
