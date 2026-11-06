export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-sm leading-6 text-muted sm:px-6">
        <p className="font-semibold text-foreground">MP Library</p>
        <p>
          Physique propose des cours réels. Maths reste une maquette : ses
          cartes sont des exemples fictifs.
        </p>
      </div>
    </footer>
  );
}
