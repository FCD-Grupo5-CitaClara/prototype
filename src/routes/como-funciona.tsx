import { createFileRoute } from "@tanstack/react-router";
import { HowItWorks } from "@/components/citaclara/HowItWorks";

const TITULO = "Cómo funciona · CitaClara";
const DESCRIPCION =
  "Cuatro pasos para comprobar una bibliografía con CitaClara: introduce las referencias, consulta Crossref y PubMed, compara los metadatos y revisa los resultados.";

export const Route = createFileRoute("/como-funciona")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRIPCION },
    ],
  }),
  component: PaginaComoFunciona,
});

function PaginaComoFunciona() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">Cómo funciona</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">
        Un proceso en cuatro pasos pensado como apoyo a la revisión
        bibliográfica, no como sustituto del criterio profesional.
      </p>
      <div className="mt-8">
        <HowItWorks />
      </div>
    </section>
  );
}
