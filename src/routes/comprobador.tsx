import { useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { ReferenceInput } from "@/components/citaclara/ReferenceInput";
import { ResultsPanel } from "@/components/citaclara/ResultsPanel";
import {
  useComprobador,
  LIMITE_REFERENCIAS,
} from "@/components/citaclara/CheckerProvider";

const TITULO = "Comprobador de referencias · CitaClara";
const DESCRIPCION =
  "Pega tus referencias o carga un documento PDF o DOCX y contrasta sus datos con Crossref y PubMed.";

export const Route = createFileRoute("/comprobador")({
  head: () => ({
    meta: [
      { title: TITULO },
      { name: "description", content: DESCRIPCION },
      { property: "og:title", content: TITULO },
      { property: "og:description", content: DESCRIPCION },
    ],
  }),
  component: PaginaComprobador,
});

function PaginaComprobador() {
  const c = useComprobador();
  const zonaResultados = useRef<HTMLDivElement>(null);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">
        Comprobador de referencias
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground sm:text-base">
        Pega tus referencias o carga un documento. Contrastamos los datos con
        Crossref y PubMed y comparamos lo recuperado con lo introducido.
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
          onComprobar={() => {
            c.comprobar();
            requestAnimationFrame(() =>
              zonaResultados.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              }),
            );
          }}
          onEjemplo={c.cargarEjemplo}
          onLimpiar={c.limpiarTodo}
          onCancelar={c.cancelar}
        />
      </div>

      <div ref={zonaResultados} className="scroll-mt-28 pt-8">
        <h2 className="text-xl font-semibold sm:text-2xl">Resultados</h2>

        <div aria-live="polite" className="mt-3">
          {c.aviso && (
            <p
              className={
                c.aviso.tipo === "ok"
                  ? "flex items-start gap-2.5 rounded-lg border border-teal/40 bg-teal-soft p-3 text-sm text-teal-strong"
                  : c.aviso.tipo === "error"
                    ? "flex items-start gap-2.5 rounded-lg border border-coral/50 bg-coral-soft p-3 text-sm text-coral-strong"
                    : "flex items-start gap-2.5 rounded-lg border border-border bg-secondary p-3 text-sm text-foreground"
              }
            >
              {c.aviso.tipo === "ok" ? (
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : c.aviso.tipo === "error" ? (
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : (
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              )}
              {c.aviso.texto}
            </p>
          )}
        </div>

        <div className="mt-4">
          {c.resultados.length > 0 ? (
            <ResultsPanel
              resultados={c.resultados}
              enCurso={c.enCurso}
              onRepetirTodo={c.repetirTodo}
              onRepetirUna={c.repetirUna}
              onLimpiar={c.limpiarResultados}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              {c.enCurso
                ? "Consultando las fuentes académicas…"
                : "Todavía no hay resultados. Introduce referencias y pulsa «Comprobar referencias», o prueba con «Cargar ejemplo»."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
