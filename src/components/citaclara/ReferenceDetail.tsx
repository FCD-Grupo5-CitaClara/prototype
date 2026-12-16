import { useState } from "react";
import { Check, CircleAlert, CircleCheck, Copy, ExternalLink, Minus, RotateCw } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resumenTexto } from "@/lib/citaclara/export";
import {
  ETIQUETA_CAMPO,
  ETIQUETA_RESULTADO_CAMPO,
  NOMBRE_FUENTE,
  type CampoId,
  type ConsultaFuente,
  type ResultadoCampo,
  type ResultadoReferencia,
} from "@/lib/citaclara/types";
import { StatusBadge } from "./StatusBadge";

const ESTILO_CAMPO: Record<ResultadoCampo, { clase: string; Icono: typeof Check }> = {
  coincide: { clase: "border-teal/40 bg-teal-soft text-teal-strong", Icono: CircleCheck },
  discrepa: { clase: "border-coral/50 bg-coral-soft text-coral-strong", Icono: CircleAlert },
  no_indicado: { clase: "border-border bg-neutral-soft text-neutral-strong", Icono: Minus },
  no_disponible: { clase: "border-border bg-neutral-soft text-neutral-strong", Icono: Minus },
  no_comparado: { clase: "border-border bg-neutral-soft text-neutral-strong", Icono: Minus },
};

const ESTADO_CONSULTA: Record<ConsultaFuente["estado"], { texto: string; clase: string }> = {
  encontrado: { texto: "Registro localizado", clase: "border-teal/40 bg-teal-soft text-teal-strong" },
  sin_resultados: {
    texto: "Sin coincidencia suficiente",
    clase: "border-border bg-neutral-soft text-neutral-strong",
  },
  error: { texto: "Problema técnico", clase: "border-coral/50 bg-coral-soft text-coral-strong" },
};

const METODO: Record<NonNullable<ConsultaFuente["metodo"]>, string> = {
  doi: "Búsqueda por DOI",
  pmid: "Búsqueda por PMID",
  titulo: "Búsqueda por título",
};

function Chip({ resultado, children }: { resultado: ResultadoCampo; children: React.ReactNode }) {
  const { clase, Icono } = ESTILO_CAMPO[resultado];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", clase)}>
      <Icono className="size-3" aria-hidden />
      {children}
    </span>
  );
}

function Vacio() {
  return <span className="text-muted-foreground">—</span>;
}

interface Props {
  resultado: ResultadoReferencia;
  enCurso: boolean;
  onRepetir: (id: string) => void;
}

export function ReferenceDetail({ resultado: r, enCurso, onRepetir }: Props) {
  const [copiado, setCopiado] = useState<"si" | "error" | null>(null);
  const identificados = (Object.keys(ETIQUETA_CAMPO) as CampoId[])
    .map((c) => ({ campo: c, valor: r.comparacion.find((x) => x.campo === c)?.original }))
    .filter((x) => x.valor);
  const hayRegistro = r.consultas.some((c) => c.registro);
  const coinciden = r.comparacion.filter((c) => c.resultado === "coincide");
  const discrepan = r.comparacion.filter((c) => c.resultado === "discrepa");
  const sinComprobar = r.comparacion.filter(
    (c) => c.original && (c.resultado === "no_disponible" || c.resultado === "no_comparado"),
  );
  const localizadas = r.consultas.filter((c) => c.estado === "encontrado").length;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(resumenTexto(r));
      setCopiado("si");
    } catch {
      setCopiado("error");
    }
    setTimeout(() => setCopiado(null), 2500);
  }

  const cabecera = "gap-3 py-3 text-sm font-semibold text-primary hover:no-underline";

  return (
    <div className="border-t border-border bg-background px-4 py-5 sm:px-6">
      {/* 1. Explicación breve */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
          <StatusBadge estado={r.estado} className="self-start" />
          <p className="text-sm leading-relaxed text-foreground">{r.explicacion}</p>
        </div>
        {hayRegistro && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Resumen de la comparación por campo">
            {discrepan.map((c) => (
              <li key={c.campo}>
                <Chip resultado="discrepa">
                  {c.etiqueta}
                  <span className="sr-only">: discrepancia</span>
                </Chip>
              </li>
            ))}
            {coinciden.map((c) => (
              <li key={c.campo}>
                <Chip resultado="coincide">
                  {c.etiqueta}
                  <span className="sr-only">: coincide</span>
                </Chip>
              </li>
            ))}
            {sinComprobar.map((c) => (
              <li key={c.campo}>
                <Chip resultado="no_comparado">
                  {c.etiqueta}
                  <span className="sr-only">: no comprobado</span>
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Accordion
        type="multiple"
        defaultValue={discrepan.length ? ["comparacion"] : []}
        className="mt-3 rounded-xl border border-border bg-card px-4"
      >
        {/* 2. Datos originales */}
        <AccordionItem value="originales">
          <AccordionTrigger className={cabecera}>
            <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              Datos originales introducidos
              <span className="text-xs font-normal text-muted-foreground">
                {identificados.length} {identificados.length === 1 ? "campo identificado" : "campos identificados"}
                {r.demo && " · ejemplo de demostración"}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <p className="rounded-lg bg-secondary p-3 leading-relaxed break-words">{r.original}</p>
            {identificados.length > 0 && (
              <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {identificados.map((x) => (
                  <div key={x.campo} className="flex gap-2">
                    <dt className="w-20 shrink-0 text-muted-foreground">{ETIQUETA_CAMPO[x.campo]}</dt>
                    <dd className="min-w-0 break-words">{x.valor}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Campos identificados automáticamente. La referencia original no se modifica.
            </p>
          </AccordionContent>
        </AccordionItem>

        {/* 3. Comparación */}
        <AccordionItem value="comparacion">
          <AccordionTrigger className={cabecera}>
            <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              Comparación con los datos recuperados
              <span className="text-xs font-normal text-muted-foreground">
                {hayRegistro
                  ? `${coinciden.length} ${coinciden.length === 1 ? "coincide" : "coinciden"} · ${discrepan.length} ${discrepan.length === 1 ? "discrepancia" : "discrepancias"}`
                  : "sin registro con el que comparar"}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            {hayRegistro ? (
              <>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="bg-secondary text-xs text-primary">
                      <tr>
                        <th scope="col" className="px-3 py-2 font-semibold">Campo</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Dato introducido</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Crossref</th>
                        <th scope="col" className="px-3 py-2 font-semibold">PubMed</th>
                        <th scope="col" className="px-3 py-2 font-semibold">Resultado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.comparacion.map((c) => (
                        <tr
                          key={c.campo}
                          className={cn(
                            "border-t border-border align-top",
                            c.resultado === "discrepa" && "bg-coral-soft/60",
                            c.resultado === "coincide" && "bg-teal-soft/40",
                          )}
                        >
                          <th scope="row" className="px-3 py-2 font-medium text-primary">{c.etiqueta}</th>
                          <td className="px-3 py-2 break-words">{c.original ?? <Vacio />}</td>
                          <td className="px-3 py-2 break-words">{c.valores.crossref ?? <Vacio />}</td>
                          <td className="px-3 py-2 break-words">{c.valores.pubmed ?? <Vacio />}</td>
                          <td className="px-3 py-2">
                            <Chip resultado={c.resultado}>{ETIQUETA_RESULTADO_CAMPO[c.resultado]}</Chip>
                            {c.resultado === "discrepa" && (
                              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-foreground">{c.explicacion}</p>
                            )}
                            {c.sugerencia && (
                              <p className="mt-1 max-w-xs text-xs leading-relaxed text-foreground">
                                <span className="font-semibold">Sugerencia:</span> {c.sugerencia}
                              </p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {discrepan.some((c) => c.sugerencia) && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Las sugerencias son orientativas: contrasta el dato con la fuente antes de corregir.
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">
                No se ha localizado ningún registro, por lo que no hay datos recuperados que comparar.
              </p>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* 4. Fuentes */}
        <AccordionItem value="fuentes" className="border-b-0">
          <AccordionTrigger className={cabecera}>
            <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
              Fuentes consultadas y enlaces
              <span className="text-xs font-normal text-muted-foreground">
                {localizadas} de {r.consultas.length} con registro localizado
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid gap-3 md:grid-cols-2">
              {r.consultas.map((c) => (
                <div key={c.fuente} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-primary">{NOMBRE_FUENTE[c.fuente]}</p>
                    <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", ESTADO_CONSULTA[c.estado].clase)}>
                      {ESTADO_CONSULTA[c.estado].texto}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {c.registro && c.metodo && !c.obraDistinta && !c.identificadorNoLocalizado
                      ? METODO[c.metodo]
                      : c.mensaje}
                  </p>
                  {c.registro && (
                    <>
                      <p className="mt-2 leading-relaxed break-words">
                        {c.registro.titulo ?? "Registro sin título disponible"}
                        {c.registro.tituloTraducido && (
                          <span className="text-muted-foreground"> (título traducido por PubMed; no se compara)</span>
                        )}
                      </p>
                      {c.registro.url ? (
                        <a
                          href={c.registro.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 font-medium text-teal-strong underline underline-offset-4 hover:text-primary"
                        >
                          {c.registro.etiquetaUrl ?? "Abrir el registro"}
                          <ExternalLink className="size-3.5" aria-hidden />
                          <span className="sr-only">(se abre en una pestaña nueva)</span>
                        </a>
                      ) : (
                        <p className="mt-2 text-xs text-muted-foreground">
                          No hay un enlace disponible para este registro.
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={copiar}>
          {copiado === "si" ? <Check aria-hidden /> : <Copy aria-hidden />}
          Copiar resumen
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={enCurso} onClick={() => onRepetir(r.id)}>
          <RotateCw aria-hidden /> Repetir comprobación
        </Button>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {copiado === "si" && "Resumen copiado."}
          {copiado === "error" && "El navegador no ha permitido copiar el resumen."}
        </span>
      </div>
    </div>
  );
}
