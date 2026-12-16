import { useEffect, useState, type FormEvent } from "react";
import {
  CircleCheck,
  Download,
  MessageSquarePlus,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CLAVE = "citaclara:sugerencias:v1";

const TIPOS = [
  { valor: "sugerencia", texto: "Sugerencia de mejora" },
  { valor: "problema", texto: "Problema o error detectado" },
  { valor: "experiencia", texto: "Experiencia de uso" },
  { valor: "funcionalidad", texto: "Nueva funcionalidad" },
  { valor: "otro", texto: "Otro" },
] as const;

type Tipo = (typeof TIPOS)[number]["valor"];

interface Sugerencia {
  id: string;
  tipo: Tipo;
  mensaje: string;
  valoracion: number | null;
  fecha: string;
}

function leerGuardadas(): Sugerencia[] {
  if (typeof window === "undefined") return [];
  try {
    const bruto = window.localStorage.getItem(CLAVE);
    const datos: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(datos) ? (datos as Sugerencia[]) : [];
  } catch {
    return [];
  }
}

function escribirGuardadas(lista: Sugerencia[]) {
  window.localStorage.setItem(CLAVE, JSON.stringify(lista));
}

export function SuggestionForm() {
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [mensaje, setMensaje] = useState("");
  const [valoracion, setValoracion] = useState(0);
  const [errores, setErrores] = useState<{
    tipo?: string;
    mensaje?: string;
    guardado?: string;
  }>({});
  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [guardadas, setGuardadas] = useState<Sugerencia[]>([]);

  useEffect(() => {
    setGuardadas(leerGuardadas());
  }, []);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nuevosErrores: typeof errores = {};
    if (!tipo) nuevosErrores.tipo = "Selecciona un tipo de comentario.";
    if (mensaje.trim().length < 5)
      nuevosErrores.mensaje =
        "Escribe tu sugerencia, experiencia o problema detectado.";
    setErrores(nuevosErrores);
    setConfirmacion(null);
    if (Object.keys(nuevosErrores).length > 0) return;

    const nueva: Sugerencia = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tipo: tipo as Tipo,
      mensaje: mensaje.trim(),
      valoracion: valoracion > 0 ? valoracion : null,
      fecha: new Date().toISOString(),
    };

    try {
      const lista = [...leerGuardadas(), nueva];
      escribirGuardadas(lista);
      setGuardadas(lista);
      setConfirmacion(
        "Tu sugerencia se ha guardado en este navegador. No se envía a ningún servidor.",
      );
      setTipo("");
      setMensaje("");
      setValoracion(0);
    } catch {
      setErrores({
        guardado:
          "No se ha podido guardar la sugerencia en este navegador (almacenamiento lleno o bloqueado).",
      });
    }
  }

  function descargar() {
    const blob = new Blob([JSON.stringify(guardadas, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `citaclara-sugerencias-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function borrar() {
    if (
      !window.confirm(
        "¿Borrar todas las sugerencias guardadas en este navegador?",
      )
    )
      return;
    window.localStorage.removeItem(CLAVE);
    setGuardadas([]);
    setConfirmacion(null);
  }

  return (
    <section
      aria-labelledby="titulo-sugerencias"
      className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
    >
      <h2 id="titulo-sugerencias" className="text-xl font-semibold sm:text-2xl">
        Tu opinión nos ayuda a mejorar CitaClara
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Estamos trabajando para mejorar CitaClara y adaptarla a las necesidades
        de los profesionales de las bibliotecas hospitalarias. Cuéntanos tu
        experiencia, comparte tus sugerencias o indícanos si has encontrado
        algún problema.
      </p>

      <form className="mt-6 grid gap-5" onSubmit={enviar} noValidate>
        <div className="grid gap-2">
          <Label htmlFor="tipo-comentario">Tipo de comentario</Label>
          <select
            id="tipo-comentario"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as Tipo | "")}
            aria-invalid={!!errores.tipo}
            aria-describedby={errores.tipo ? "error-tipo" : undefined}
            className="h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring sm:max-w-sm"
          >
            <option value="">Selecciona una opción</option>
            {TIPOS.map((t) => (
              <option key={t.valor} value={t.valor}>
                {t.texto}
              </option>
            ))}
          </select>
          {errores.tipo && (
            <p id="error-tipo" className="text-sm text-coral-strong">
              {errores.tipo}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="mensaje-sugerencia">Cuéntanos tu experiencia</Label>
          <Textarea
            id="mensaje-sugerencia"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            rows={5}
            aria-invalid={!!errores.mensaje}
            aria-describedby={errores.mensaje ? "error-mensaje" : undefined}
            placeholder="Escribe aquí tu sugerencia, experiencia o problema detectado..."
            className="min-h-32 resize-y bg-background"
          />
          {errores.mensaje && (
            <p id="error-mensaje" className="text-sm text-coral-strong">
              {errores.mensaje}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <span className="text-sm font-medium">
            Valoración de la herramienta (opcional)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Valoración de 1 a 5 estrellas"
              className="flex gap-1"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
                  aria-pressed={valoracion === n}
                  onClick={() => setValoracion(valoracion === n ? 0 : n)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:text-teal-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Star
                    className={
                      n <= valoracion
                        ? "size-6 fill-teal text-teal-strong"
                        : "size-6"
                    }
                    aria-hidden
                  />
                </button>
              ))}
            </div>
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {valoracion > 0 ? `${valoracion} de 5` : "Sin valoración"}
            </span>
          </div>
        </div>

        {errores.guardado && (
          <p className="rounded-lg border border-coral/50 bg-coral-soft p-3 text-sm text-coral-strong">
            {errores.guardado}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">
            <MessageSquarePlus aria-hidden /> Enviar sugerencia
          </Button>
          <span className="text-xs text-muted-foreground">
            Anónima: no se piden datos personales.
          </span>
        </div>
      </form>

      {confirmacion && (
        <p className="mt-5 flex items-start gap-2 rounded-lg border border-teal/40 bg-teal-soft p-3 text-sm text-teal-strong">
          <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          {confirmacion}
        </p>
      )}

      {guardadas.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
          <p className="min-w-0 flex-1">
            {guardadas.length}{" "}
            {guardadas.length === 1
              ? "sugerencia guardada"
              : "sugerencias guardadas"}{" "}
            en este navegador.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={descargar}>
            <Download aria-hidden /> Descargar copia
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={borrar}>
            <Trash2 aria-hidden /> Borrar
          </Button>
        </div>
      )}
    </section>
  );
}
