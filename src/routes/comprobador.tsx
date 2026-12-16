import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { LIMITE_REFERENCIAS, useComprobador } from "@/components/citaclara/CheckerProvider";
import { ReferenceInput } from "@/components/citaclara/ReferenceInput";
import { ResultsPanel } from "@/components/citaclara/ResultsPanel";

const TITULO = "Comprobador de referencias · CitaClara";
const DESCRIPCION =
  "Copia y pega una o varias referencias bibliográficas para comprobar sus datos en Crossref y PubMed.";

export const Route = createFileRoute("/comprobador")({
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
  component: Comprobador,
});

const ESTILO_AVISO = {
  ok: { clase: "border-teal/40 bg-teal-soft text-teal-strong", Icono: CircleCheck },
  error: { clase: "border-coral/50 bg-coral-soft text-coral-strong", Icono: CircleAlert },
  info: { clase: "border-border bg-secondary text-foreground", Icono: Info },
};

function Comprobador() {
  const c = useComprobador();
  const zonaResultados = useRef<HTMLDivElement>(null);
  const avisoPrevio = useRef(c.aviso);

  // Al terminar una comprobación, lleva la vista a los resultados.
  useEffect(() => {
    if (c.aviso && c.aviso !== avisoPrevio.current) {
      zonaResultados.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    avisoPrevio.current = c.aviso;
  }, [c.aviso]);

  const estilo = c.aviso ? ESTILO_AVISO[c.aviso.tipo] : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold sm:text-3xl">Comprueba tus referencias</h1>
      <p className="mt-2 text-muted-foreground">
        Copia y pega una o varias referencias bibliográficas para comprobar sus datos en Crossref y
        PubMed.
      </p>
      <div className="mt-5">
        <ReferenceInput
          texto={c.texto}
          onTexto={c.setTexto}
          pestana={c.pestana}
          onPestana={c.setPestana}
          extraidas={c.extraidas}
          onExtraidas={c.setExtraidas}
          documento={c.documento}
          onArchivo={c.cargarArchivo}
          demoCargada={c.demoCargada}
          numReferencias={c.referencias.length}
          limite={LIMITE_REFERENCIAS}
          enCurso={c.enCurso}
          progreso={c.progreso}
          onComprobar={c.comprobar}
          onEjemplo={c.cargarEjemplo}
          onLimpiar={c.limpiarTodo}
          onCancelar={c.cancelar}
        />
      </div>

      <div ref={zonaResultados} className="scroll-mt-32">
        <div aria-live="polite">
          {c.aviso && estilo && (
            <p className={`mt-8 flex items-start gap-2.5 rounded-lg border p-3.5 text-sm ${estilo.clase}`}>
              <estilo.Icono className="mt-0.5 size-4 shrink-0" aria-hidden />
              {c.aviso.texto}
            </p>
          )}
        </div>
        {c.resultados.length > 0 && (
          <section className="mt-6" aria-labelledby="titulo-resultados">
            <h2 id="titulo-resultados" className="mb-4 text-xl font-semibold sm:text-2xl">
              Resultados de la comprobación
            </h2>
            <ResultsPanel
              resultados={c.resultados}
              enCurso={c.enCurso}
              onRepetirTodo={c.repetirTodo}
              onRepetirUna={c.repetirUna}
              onLimpiar={c.limpiarResultados}
            />
          </section>
        )}
      </div>
    </div>
  );
}
