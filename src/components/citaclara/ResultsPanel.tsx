import { useMemo, useState } from "react";
import {
  ChevronDown,
  Download,
  FlaskConical,
  RotateCw,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  fuentesMostradas,
  generarCsv,
  tituloMostrado,
} from "@/lib/citaclara/export";
import { normalizar } from "@/lib/citaclara/text";
import {
  ETIQUETA_ESTADO,
  NOMBRE_FUENTE,
  type ConsultaFuente,
  type Estado,
  type ResultadoReferencia,
} from "@/lib/citaclara/types";
import { ReferenceDetail } from "./ReferenceDetail";
import { ESTILO_ESTADO, StatusBadge } from "./StatusBadge";

type Filtro = "todas" | Estado;

const CHIP_FUENTE: Record<
  ConsultaFuente["estado"],
  { texto: string; clase: string }
> = {
  encontrado: { texto: "localizado", clase: "text-teal-strong" },
  sin_resultados: { texto: "sin coincidencia", clase: "text-neutral-strong" },
  error: { texto: "error técnico", clase: "text-coral-strong" },
};

interface Props {
  resultados: ResultadoReferencia[];
  enCurso: boolean;
  onRepetirTodo: () => void;
  onRepetirUna: (id: string) => void;
  onLimpiar: () => void;
}

export function ResultsPanel({
  resultados,
  enCurso,
  onRepetirTodo,
  onRepetirUna,
  onLimpiar,
}: Props) {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState<string | null>(null);

  const cuenta = useMemo(() => {
    const c: Record<Estado, number> = {
      coincidente: 0,
      discrepancia: 0,
      pendiente: 0,
    };
    for (const r of resultados) c[r.estado] += 1;
    return c;
  }, [resultados]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda);
    const qDoi = busqueda.trim().toLowerCase();
    return resultados.filter((r) => {
      if (filtro !== "todas" && r.estado !== filtro) return false;
      if (!q) return true;
      const pajar = [
        r.original,
        ...r.consultas.flatMap((c) => [
          c.registro?.titulo ?? "",
          ...(c.registro?.autores ?? []),
          c.registro?.doi ?? "",
        ]),
      ].join(" ");
      return (
        normalizar(pajar).includes(q) || pajar.toLowerCase().includes(qDoi)
      );
    });
  }, [resultados, filtro, busqueda]);

  const indicadores: { etiqueta: string; valor: number; barra: string }[] = [
    {
      etiqueta: "Total de referencias analizadas",
      valor: resultados.length,
      barra: "bg-primary",
    },
    {
      etiqueta: ETIQUETA_ESTADO.coincidente,
      valor: cuenta.coincidente,
      barra: ESTILO_ESTADO.coincidente.barra,
    },
    {
      etiqueta: ETIQUETA_ESTADO.discrepancia,
      valor: cuenta.discrepancia,
      barra: ESTILO_ESTADO.discrepancia.barra,
    },
    {
      etiqueta: "Pendientes de revisión",
      valor: cuenta.pendiente,
      barra: ESTILO_ESTADO.pendiente.barra,
    },
  ];

  const filtros: { id: Filtro; texto: string; n: number }[] = [
    { id: "todas", texto: "Todas", n: resultados.length },
    { id: "coincidente", texto: "Datos coincidentes", n: cuenta.coincidente },
    { id: "discrepancia", texto: "Discrepancias", n: cuenta.discrepancia },
    { id: "pendiente", texto: "Pendientes de revisión", n: cuenta.pendiente },
  ];

  function exportar() {
    const blob = new Blob([generarCsv(visibles)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citaclara-resultados-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const hayDemo = resultados.some((r) => r.demo);
  const columnas =
    "md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_9.5rem_8.5rem_7.5rem] md:gap-3";

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {indicadores.map((i) => (
          <div
            key={i.etiqueta}
            className="relative overflow-hidden rounded-xl border border-border bg-card p-3 pl-4 shadow-soft"
          >
            <span
              className={cn("absolute inset-y-0 left-0 w-1.5", i.barra)}
              aria-hidden
            />
            <dt className="text-xs font-medium text-muted-foreground">
              {i.etiqueta}
            </dt>
            <dd className="mt-0.5 font-serif text-2xl font-semibold tabular-nums text-primary">
              {i.valor}
            </dd>
          </div>
        ))}
      </dl>

      {hayDemo && (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-secondary p-3 text-sm text-muted-foreground">
          <FlaskConical
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden
          />
          Hay referencias de demostración (marcadas como «Ejemplo»). Sus
          resultados proceden de consultas reales a Crossref y PubMed realizadas
          ahora.
        </p>
      )}

      <div className="rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-col gap-4 border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filtrar por estado"
              className="flex flex-wrap gap-2"
            >
              {filtros.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filtro === f.id}
                  onClick={() => setFiltro(f.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm",
                    filtro === f.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-secondary",
                  )}
                >
                  {f.texto}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      filtro === f.id
                        ? "bg-primary-foreground/20"
                        : "bg-secondary",
                    )}
                  >
                    {f.n}
                  </span>
                </button>
              ))}
            </div>
            <div className="relative lg:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, autor o DOI"
                aria-label="Buscar en los resultados por título, autor o DOI"
                className="bg-background pl-9"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={enCurso || visibles.length === 0}
              onClick={exportar}
            >
              <Download aria-hidden /> Exportar CSV ({visibles.length})
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={enCurso}
              onClick={onRepetirTodo}
            >
              <RotateCw aria-hidden /> Repetir comprobación
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={enCurso}
              onClick={onLimpiar}
            >
              <Trash2 aria-hidden /> Limpiar resultados
            </Button>
            <p
              className="text-sm text-muted-foreground sm:ml-auto"
              aria-live="polite"
            >
              Mostrando {visibles.length} de {resultados.length}
            </p>
          </div>
        </div>

        <div role="table" aria-label="Resultados de la comprobación">
          <div
            role="row"
            className={cn(
              "hidden border-b border-border bg-secondary px-3 py-2 text-[11px] font-semibold text-primary",
              columnas,
            )}
          >
            <span role="columnheader">Referencia</span>
            <span role="columnheader">Título</span>
            <span role="columnheader">Estado</span>
            <span role="columnheader">Fuente consultada</span>
            <span role="columnheader">Acción</span>
          </div>

          {visibles.length === 0 && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <p>
                Ninguna referencia coincide con el filtro o la búsqueda
                actuales.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setFiltro("todas");
                  setBusqueda("");
                }}
              >
                Ver todas las referencias
              </Button>
            </div>
          )}

          {visibles.map((r) => {
            const desplegado = abierto === r.id;
            return (
              <div
                key={r.id}
                role="rowgroup"
                className="border-b border-border last:border-b-0"
              >
                <div
                  role="row"
                  className={cn(
                    "min-w-0 space-y-2 px-3 py-3 text-[13px] sm:px-4 md:items-start md:space-y-0",
                    columnas,
                  )}
                >
                  <div role="cell" className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold tabular-nums text-primary">
                        N.º {r.indice}
                      </span>
                      {r.demo && (
                        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 font-medium text-primary">
                          Ejemplo
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 line-clamp-2 break-words leading-snug text-muted-foreground">
                      {r.original}
                    </p>
                  </div>
                  <div role="cell" className="min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground md:hidden">
                      Título
                    </p>
                    <p className="line-clamp-2 break-words font-medium leading-snug text-foreground">
                      {tituloMostrado(r)}
                    </p>
                  </div>
                  <div role="cell">
                    <StatusBadge estado={r.estado} />
                    {r.errorTecnico && (
                      <p className="mt-1.5 text-xs text-coral-strong">
                        Consulta incompleta por un problema técnico
                      </p>
                    )}
                  </div>
                  <div role="cell" title={fuentesMostradas(r)}>
                    <p className="text-xs font-semibold text-muted-foreground md:hidden">
                      Fuente consultada
                    </p>
                    <ul className="space-y-0.5 text-xs">
                      {r.consultas.map((c) => (
                        <li key={c.fuente}>
                          <span className="font-medium text-foreground">
                            {NOMBRE_FUENTE[c.fuente]}:
                          </span>{" "}
                          <span className={CHIP_FUENTE[c.estado].clase}>
                            {CHIP_FUENTE[c.estado].texto}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div role="cell">
                    <Button
                      type="button"
                      variant={desplegado ? "secondary" : "outline"}
                      size="sm"
                      aria-expanded={desplegado}
                      aria-controls={`detalle-${r.id}`}
                      onClick={() => setAbierto(desplegado ? null : r.id)}
                    >
                      {desplegado ? "Ocultar detalles" : "Ver detalles"}
                      <ChevronDown
                        className={cn(
                          "transition-transform",
                          desplegado && "rotate-180",
                        )}
                        aria-hidden
                      />
                    </Button>
                  </div>
                </div>
                {desplegado && (
                  <div id={`detalle-${r.id}`}>
                    <ReferenceDetail
                      resultado={r}
                      enCurso={enCurso}
                      onRepetir={onRepetirUna}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
