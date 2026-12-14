import { Link } from "@tanstack/react-router";
import { BookOpenCheck, CircleHelp, House } from "lucide-react";
import { useComprobador } from "./CheckerProvider";
import { Logo } from "./Logo";

const PESTANAS = [
  { to: "/", texto: "Inicio", Icono: House },
  { to: "/comprobador", texto: "Comprobador de referencias", Icono: BookOpenCheck },
  { to: "/como-funciona", texto: "Cómo funciona", Icono: CircleHelp },
] as const;

export function SiteHeader() {
  const { resultados, enCurso } = useComprobador();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col px-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-6">
        <Link to="/" aria-label="CitaClara, ir al inicio" className="flex min-w-0 py-2">
          <Logo />
        </Link>
        <nav aria-label="Secciones de CitaClara" className="flex min-w-0 gap-1 overflow-x-auto md:self-stretch">
          {PESTANAS.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              activeOptions={{ exact: true }}
              className="group flex shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] border-transparent px-2.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[status=active]:border-teal data-[status=active]:text-primary sm:px-4 md:py-0"
            >
              <p.Icono className="size-4 group-data-[status=active]:text-teal-strong" aria-hidden />
              {p.texto}
              {p.to === "/comprobador" && (resultados.length > 0 || enCurso) && (
                <span className="rounded-full bg-teal-soft px-1.5 text-xs tabular-nums text-teal-strong">
                  {enCurso ? "…" : resultados.length}
                  <span className="sr-only">{enCurso ? " comprobación en curso" : " resultados"}</span>
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
