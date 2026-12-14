import { useRef } from "react";
import {
  FileText,
  FlaskConical,
  Info,
  Loader2,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EJEMPLOS } from "@/lib/citaclara/ejemplos";

export interface EstadoDocumento {
  tipo: "inactivo" | "leyendo" | "ok" | "error";
  nombre?: string;
  mensaje?: string;
}

interface Props {
  texto: string;
  onTexto: (t: string) => void;
  pestana: "texto" | "documento";
  onPestana: (p: "texto" | "documento") => void;
  extraidas: { id: string; texto: string }[];
  onExtraidas: (e: { id: string; texto: string }[]) => void;
  documento: EstadoDocumento;
  onArchivo: (f: File) => void;
  demoCargada: boolean;
  numReferencias: number;
  limite: number;
  enCurso: boolean;
  progreso: { actual: number; total: number } | null;
  onComprobar: () => void;
  onEjemplo: () => void;
  onLimpiar: () => void;
  onCancelar: () => void;
}

export function ReferenceInput(p: Props) {
  const inputArchivo = useRef<HTMLInputElement>(null);
  const excedido = p.numReferencias > p.limite;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7">
      <Tabs
        value={p.pestana}
        onValueChange={(v) =>
          p.onPestana(v === "documento" ? "documento" : "texto")
        }
      >
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-secondary p-1 sm:inline-flex sm:w-auto">
          <TabsTrigger
            value="texto"
            className="gap-1.5 px-2 py-2 text-xs sm:gap-2 sm:px-4 sm:text-sm"
          >
            <FileText className="size-4 shrink-0" aria-hidden /> Pegar
            referencias
          </TabsTrigger>
          <TabsTrigger
            value="documento"
            className="gap-1.5 px-2 py-2 text-xs sm:gap-2 sm:px-4 sm:text-sm"
          >
            <Upload className="size-4 shrink-0" aria-hidden /> Cargar documento
          </TabsTrigger>
        </TabsList>

        <TabsContent value="texto" className="mt-5">
          <label
            htmlFor="referencias"
            className="text-sm font-medium text-primary"
          >
            Referencias bibliográficas
          </label>
          <p
            id="ayuda-referencias"
            className="mt-1 text-sm text-muted-foreground"
          >
            Una referencia por línea o separadas por una línea en blanco. Se
            admiten Vancouver, APA, DOI, PMID y texto libre.
          </p>
          <Textarea
            id="referencias"
            aria-describedby="ayuda-referencias"
            value={p.texto}
            onChange={(e) => p.onTexto(e.target.value)}
            disabled={p.enCurso}
            rows={7}
            spellCheck={false}
            placeholder={
              "Apellido AB, Apellido CD. Título del artículo. Revista. 2021;12(3):45-52. doi:10.xxxx/xxxxx\nApellido, A. B. (2020). Título del artículo. Revista, 12(3), 45–52."
            }
            className="mt-3 min-h-40 resize-y bg-background text-sm leading-relaxed"
          />
          {p.demoCargada && (
            <div className="mt-3 rounded-lg border border-border bg-secondary p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-primary">
                <FlaskConical className="size-4" aria-hidden /> Ejemplos de
                demostración cargados
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                {EJEMPLOS.map((e) => (
                  <li key={e.texto}>{e.nota}</li>
                ))}
              </ol>
              <p className="mt-2 text-muted-foreground">
                Al comprobarlas se consultan realmente Crossref y PubMed: los
                resultados no están simulados.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="documento" className="mt-5">
          <p className="text-sm text-muted-foreground">
            PDF o DOCX (máx. 20 MB). El texto se lee en tu navegador, se
            localiza la bibliografía y no se envía ni se guarda en ningún
            servidor.
          </p>
          <input
            ref={inputArchivo}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) p.onArchivo(f);
              e.target.value = "";
            }}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={p.enCurso || p.documento.tipo === "leyendo"}
              onClick={() => inputArchivo.current?.click()}
            >
              {p.documento.tipo === "leyendo" ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Upload aria-hidden />
              )}
              Seleccionar archivo
            </Button>
            {p.documento.nombre && (
              <span className="truncate text-sm text-muted-foreground">
                {p.documento.nombre}
              </span>
            )}
          </div>

          <div aria-live="polite">
            {p.documento.tipo === "leyendo" && (
              <p className="mt-4 text-sm text-muted-foreground">
                Leyendo el documento…
              </p>
            )}
            {p.documento.tipo === "error" && (
              <div className="mt-4 rounded-lg border border-coral/50 bg-coral-soft p-4 text-sm text-coral-strong">
                <p className="font-medium">
                  No se ha podido extraer la bibliografía
                </p>
                <p className="mt-1">{p.documento.mensaje}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => p.onPestana("texto")}
                >
                  Introducir las referencias manualmente
                </Button>
              </div>
            )}
            {p.documento.tipo === "ok" && (
              <p className="mt-4 text-sm text-teal-strong">
                {p.documento.mensaje}
              </p>
            )}
          </div>

          {p.extraidas.length > 0 && (
            <div className="mt-5">
              <h3 className="text-base font-semibold">
                Referencias detectadas ({p.extraidas.length})
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Revisa el texto extraído antes de continuar: puedes corregir o
                eliminar cualquier referencia.
              </p>
              <ul className="mt-3 space-y-2">
                {p.extraidas.map((r, i) => (
                  <li key={r.id} className="flex items-start gap-2">
                    <span className="mt-2 w-7 shrink-0 text-right text-sm tabular-nums text-muted-foreground">
                      {i + 1}.
                    </span>
                    <Textarea
                      aria-label={`Referencia detectada ${i + 1}`}
                      value={r.texto}
                      rows={2}
                      disabled={p.enCurso}
                      onChange={(e) =>
                        p.onExtraidas(
                          p.extraidas.map((x) =>
                            x.id === r.id ? { ...x, texto: e.target.value } : x,
                          ),
                        )
                      }
                      className="min-h-16 bg-background text-sm"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={p.enCurso}
                      aria-label={`Eliminar la referencia ${i + 1}`}
                      onClick={() =>
                        p.onExtraidas(p.extraidas.filter((x) => x.id !== r.id))
                      }
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          type="button"
          size="lg"
          disabled={p.enCurso || p.numReferencias === 0 || excedido}
          onClick={p.onComprobar}
        >
          {p.enCurso ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Search aria-hidden />
          )}
          Comprobar referencias
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={p.enCurso}
          onClick={p.onEjemplo}
        >
          <FlaskConical aria-hidden /> Cargar ejemplo
        </Button>
        <Button
          type="button"
          size="lg"
          variant="ghost"
          disabled={p.enCurso}
          onClick={p.onLimpiar}
        >
          <X aria-hidden /> Limpiar
        </Button>
        <p
          className="text-sm text-muted-foreground sm:ml-auto"
          aria-live="polite"
        >
          {p.numReferencias === 0
            ? "Aún no hay referencias que comprobar."
            : `${p.numReferencias} ${p.numReferencias === 1 ? "referencia detectada" : "referencias detectadas"}`}
        </p>
      </div>

      {excedido && (
        <p className="mt-3 flex items-start gap-2 text-sm text-coral-strong">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Para respetar los límites de uso de Crossref y PubMed, cada
          comprobación admite un máximo de {p.limite} referencias. Divide la
          bibliografía en varias tandas.
        </p>
      )}

      {p.progreso && (
        <div
          className="mt-5 rounded-lg border border-border bg-secondary p-4"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Consultando Crossref y PubMed… referencia {
                p.progreso.actual
              } de {p.progreso.total}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={p.onCancelar}
            >
              Cancelar
            </Button>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-teal transition-all duration-300"
              style={{
                width: `${Math.round(((p.progreso.actual - 1) / p.progreso.total) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
