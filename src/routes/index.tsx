import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, GitCompareArrows, ListChecks, SearchCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoImagen } from "@/components/citaclara/Logo";

const TITULO = "CitaClara · Comprobación de referencias bibliográficas";
const DESCRIPCION =
  "Contrasta tus referencias con Crossref y PubMed, detecta posibles discrepancias y localiza las que necesitan una revisión adicional.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRIPCION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inicio,
});

const VENTAJAS = [
  {
    Icono: SearchCheck,
    titulo: "Comprobación bibliográfica",
    texto: "Consulta referencias en fuentes académicas.",
  },
  {
    Icono: GitCompareArrows,
    titulo: "Detección de discrepancias",
    texto: "Identifica diferencias en los datos bibliográficos.",
  },
  {
    Icono: ListChecks,
    titulo: "Revisión más sencilla",
    texto: "Organiza los resultados para facilitar el trabajo profesional.",
  },
];

function Inicio() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="grid items-center gap-8 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-12">
        <div className="flex flex-col items-center text-center lg:w-64">
          <LogoImagen className="h-28 w-auto" />
          <p className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary">
            Cita<span className="text-teal-strong">Clara</span>
          </p>
          <p className="mt-2 text-sm leading-snug text-muted-foreground">
            Herramienta de comprobación de referencias bibliográficas para bibliotecas hospitalarias
          </p>
        </div>
        <div className="text-center lg:border-l lg:border-border lg:pl-12 lg:text-left">
          <p className="text-sm font-medium text-teal-strong">
            «La confianza en la investigación empieza por verificar las fuentes»
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
            Comprueba tus referencias bibliográficas de forma sencilla
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-foreground sm:text-lg lg:mx-0">
            Contrasta tus referencias con Crossref y PubMed, detecta posibles discrepancias y localiza
            las que necesitan una revisión adicional.
          </p>
          <Button asChild size="lg" className="mt-6 h-12 px-8 text-base">
            <Link to="/comprobador">
              Comenzar comprobación <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>

      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {VENTAJAS.map((v) => (
          <li key={v.titulo} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-strong">
              <v.Icono className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold">{v.titulo}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.texto}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        La comprobación bibliográfica no garantiza que una cita respalde una afirmación concreta.{" "}
        <Link to="/como-funciona" className="font-medium text-teal-strong underline underline-offset-4 hover:text-primary">
          Cómo funciona
        </Link>
      </p>
    </div>
  );
}
