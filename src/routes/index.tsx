import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  CircleHelp,
  Info,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/citaclara/StatusBadge";
import { LogoImagen } from "@/components/citaclara/Logo";
import { EXPLICACION_ESTADO, type Estado } from "@/lib/citaclara/types";

const TITULO = "CitaClara · Comprobación de referencias bibliográficas";
const DESCRIPCION =
  "Comprueba tus referencias bibliográficas con Crossref y PubMed y detecta posibles errores antes de publicar. Herramienta de apoyo para bibliotecas hospitalarias.";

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

const ESTADOS: Estado[] = ["coincidente", "discrepancia", "pendiente"];

function Inicio() {
  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-16">
          <div className="min-w-0">
            <LogoImagen className="mb-5 h-16 w-auto sm:h-20" />
            <p className="text-sm font-medium text-teal-strong">
              Bienvenido a CitaClara · «La confianza en la investigación empieza
              por verificar las fuentes»
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.6rem]">
              Comprueba tus referencias bibliográficas y detecta posibles
              errores antes de publicar
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
              Contrasta tus referencias con fuentes académicas como Crossref y
              PubMed para identificar datos coincidentes, discrepancias y
              referencias que necesitan una revisión adicional.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/comprobador">
                  Comenzar comprobación <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/como-funciona">
                  Cómo funciona <CircleHelp aria-hidden />
                </Link>
              </Button>
            </div>
            <p className="mt-5 flex max-w-2xl items-start gap-2.5 rounded-lg border border-border bg-secondary p-4 text-sm leading-relaxed text-foreground">
              <Info
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              La comprobación bibliográfica no garantiza que el contenido
              científico de una cita respalde una afirmación concreta.
            </p>
          </div>

          <aside
            aria-label="Estados posibles de una referencia"
            className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <BookOpenCheck className="size-5 text-teal-strong" aria-hidden />{" "}
              Tres resultados posibles
            </h2>
            <ul className="mt-4 space-y-4">
              {ESTADOS.map((e) => (
                <li key={e}>
                  <StatusBadge estado={e} />
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {EXPLICACION_ESTADO[e]}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-teal-strong"
                aria-hidden
              />
              No se guardan referencias ni documentos. Las comprobaciones se
              hacen en tu navegador contra las API públicas de Crossref y
              PubMed.
            </p>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          ¿Qué puedes hacer con CitaClara?
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              titulo: "Pegar tu bibliografía",
              texto:
                "Acepta referencias en Vancouver, APA, con DOI o PMID y texto libre: una por línea o separadas por líneas en blanco.",
            },
            {
              titulo: "Cargar un documento",
              texto:
                "Extrae la bibliografía de un PDF o DOCX en tu navegador y revísala antes de comprobarla. El documento no se envía.",
            },
            {
              titulo: "Revisar cada resultado",
              texto:
                "Compara campo a campo los datos introducidos con los recuperados, consulta las fuentes y exporta a CSV.",
            },
          ].map((t) => (
            <article
              key={t.titulo}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <h3 className="text-lg font-semibold">{t.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t.texto}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-secondary p-5">
          <p className="min-w-0 flex-1 text-sm text-foreground">
            ¿Tienes ya una bibliografía? Empieza pegándola en el comprobador.
          </p>
          <Button asChild>
            <Link to="/comprobador">
              Comenzar comprobación <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
