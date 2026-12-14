import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { comprobarReferencia } from "@/lib/citaclara/comprobar";
import { esEjemplo, TEXTO_EJEMPLO } from "@/lib/citaclara/ejemplos";
import { separarReferencias } from "@/lib/citaclara/parse";
import type { Estado, ResultadoReferencia } from "@/lib/citaclara/types";
import type { EstadoDocumento } from "./ReferenceInput";

export const LIMITE_REFERENCIAS = 50;

export interface Aviso {
  tipo: "ok" | "info" | "error";
  texto: string;
}

type Pestana = "texto" | "documento";
type Extraida = { id: string; texto: string };

interface Comprobador {
  texto: string;
  setTexto: (t: string) => void;
  pestana: Pestana;
  setPestana: (p: Pestana) => void;
  extraidas: Extraida[];
  setExtraidas: (e: Extraida[]) => void;
  documento: EstadoDocumento;
  resultados: ResultadoReferencia[];
  progreso: { actual: number; total: number } | null;
  aviso: Aviso | null;
  enCurso: boolean;
  referencias: string[];
  demoCargada: boolean;
  comprobar: () => void;
  repetirTodo: () => void;
  repetirUna: (id: string) => void;
  cargarArchivo: (f: File) => void;
  cargarEjemplo: () => void;
  limpiarTodo: () => void;
  limpiarResultados: () => void;
  cancelar: () => void;
}

const Contexto = createContext<Comprobador | null>(null);

export function useComprobador(): Comprobador {
  const c = useContext(Contexto);
  if (!c) throw new Error("useComprobador debe usarse dentro de CheckerProvider");
  return c;
}

/** Estado del comprobador, compartido entre pestañas para no perder los resultados al navegar. */
export function CheckerProvider({ children }: { children: ReactNode }) {
  const [texto, setTexto] = useState("");
  const [pestana, setPestana] = useState<Pestana>("texto");
  const [extraidas, setExtraidas] = useState<Extraida[]>([]);
  const [documento, setDocumento] = useState<EstadoDocumento>({ tipo: "inactivo" });
  const [resultados, setResultados] = useState<ResultadoReferencia[]>([]);
  const [progreso, setProgreso] = useState<{ actual: number; total: number } | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ultima, setUltima] = useState<string[]>([]);
  const cancelado = useRef(false);

  const enCurso = progreso !== null;
  const referencias = useMemo(
    () =>
      pestana === "documento"
        ? extraidas.map((e) => e.texto.trim()).filter(Boolean)
        : separarReferencias(texto),
    [pestana, extraidas, texto],
  );
  const demoCargada = pestana === "texto" && referencias.length > 0 && referencias.every(esEjemplo);

  async function ejecutar(lista: string[]) {
    if (!lista.length || enCurso) return;
    cancelado.current = false;
    setUltima(lista);
    setAviso(null);
    setResultados([]);
    const acumulado: ResultadoReferencia[] = [];
    for (let i = 0; i < lista.length; i++) {
      if (cancelado.current) break;
      setProgreso({ actual: i + 1, total: lista.length });
      const ref = lista[i] ?? "";
      acumulado.push(await comprobarReferencia(ref, i + 1, esEjemplo(ref)));
      setResultados([...acumulado]);
    }
    setProgreso(null);
    const n = (e: Estado) => acumulado.filter((r) => r.estado === e).length;
    const resumen = `${acumulado.length} ${acumulado.length === 1 ? "referencia analizada" : "referencias analizadas"}: ${n("coincidente")} con datos coincidentes, ${n("discrepancia")} con discrepancias y ${n("pendiente")} pendientes de revisión.`;
    const conError = acumulado.filter((r) => r.errorTecnico).length;
    if (cancelado.current) {
      setAviso({ tipo: "info", texto: `Comprobación cancelada. ${resumen}` });
    } else if (conError) {
      setAviso({
        tipo: "error",
        texto: `Comprobación finalizada con incidencias: en ${conError} ${conError === 1 ? "referencia" : "referencias"} alguna consulta no pudo completarse por un problema técnico. ${resumen}`,
      });
    } else {
      setAviso({ tipo: "ok", texto: `Comprobación finalizada. ${resumen}` });
    }
  }

  async function repetirUna(id: string) {
    const previa = resultados.find((r) => r.id === id);
    if (!previa || enCurso) return;
    setProgreso({ actual: 1, total: 1 });
    const nueva = await comprobarReferencia(previa.original, previa.indice, previa.demo);
    setResultados((rs) => rs.map((r) => (r.id === id ? { ...nueva, id } : r)));
    setProgreso(null);
    setAviso({ tipo: "ok", texto: `Se ha repetido la comprobación de la referencia n.º ${previa.indice}.` });
  }

  async function cargarArchivo(archivo: File) {
    setExtraidas([]);
    setDocumento({ tipo: "leyendo", nombre: archivo.name });
    try {
      const { extraerReferenciasDeDocumento } = await import("@/lib/citaclara/documento");
      const res = await extraerReferenciasDeDocumento(archivo);
      if (res.ok) {
        setExtraidas(res.referencias.map((t, i) => ({ id: `${Date.now()}-${i}`, texto: t })));
        setDocumento({
          tipo: "ok",
          nombre: archivo.name,
          mensaje: `Se han detectado ${res.referencias.length} ${res.referencias.length === 1 ? "referencia" : "referencias"} en la bibliografía del documento.`,
        });
      } else {
        setDocumento({ tipo: "error", nombre: archivo.name, mensaje: res.motivo });
      }
    } catch {
      setDocumento({
        tipo: "error",
        nombre: archivo.name,
        mensaje: "No se ha podido procesar el documento en este navegador.",
      });
    }
  }

  const valor: Comprobador = {
    texto,
    setTexto,
    pestana,
    setPestana,
    extraidas,
    setExtraidas,
    documento,
    resultados,
    progreso,
    aviso,
    enCurso,
    referencias,
    demoCargada,
    comprobar: () => void ejecutar(referencias),
    repetirTodo: () => void ejecutar(ultima),
    repetirUna: (id) => void repetirUna(id),
    cargarArchivo: (f) => void cargarArchivo(f),
    cargarEjemplo: () => {
      setPestana("texto");
      setTexto(TEXTO_EJEMPLO);
    },
    limpiarTodo: () => {
      setTexto("");
      setExtraidas([]);
      setDocumento({ tipo: "inactivo" });
      setResultados([]);
      setAviso(null);
      setUltima([]);
    },
    limpiarResultados: () => {
      setResultados([]);
      setAviso(null);
    },
    cancelar: () => {
      cancelado.current = true;
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
