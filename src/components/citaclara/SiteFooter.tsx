import { LogoImagen } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="flex items-center gap-2 font-medium text-primary">
          <LogoImagen className="size-6" /> CitaClara
        </p>
        <p className="min-w-0">
          Fuentes consultadas:{" "}
          <a
            className="underline underline-offset-4 hover:text-primary"
            href="https://www.crossref.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Crossref
          </a>{" "}
          y{" "}
          <a
            className="underline underline-offset-4 hover:text-primary"
            href="https://pubmed.ncbi.nlm.nih.gov/"
            target="_blank"
            rel="noopener noreferrer"
          >
            PubMed
          </a>
          . Prototipo de apoyo a la revisión bibliográfica.
        </p>
      </div>
    </footer>
  );
}
