import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HowItWorks } from "@/components/citaclara/HowItWorks";
import { SuggestionForm } from "@/components/citaclara/SuggestionForm";

const TITULO = "Cómo funciona · CitaClara";
const DESCRIPCION =
  "CitaClara en cuatro pasos: introduce tus referencias, consulta Crossref y PubMed, revisa los resultados y consulta los detalles.";

export const Route = createFileRoute("/como-funciona")({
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
  component: ComoFunciona,
});

function ComoFunciona() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">Cómo funciona</h1>
          <p className="mt-2 text-muted-foreground">Cuatro pasos, de la referencia a la revisión.</p>
        </div>
        <Button asChild>
          <Link to="/comprobador">
            Comenzar comprobación <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
      <div className="mt-6">
        <HowItWorks />
      </div>
      <div className="mt-8">
        <SuggestionForm />
      </div>
    </div>
  );
}
