import { clasificar, comparar } from "./compare";
import { analizarReferencia, textoSinIdentificadores } from "./parse";
import { consultarCrossref, consultarPubmed } from "./sources";
import { normalizar } from "./text";
import type { ResultadoReferencia } from "./types";

let contador = 0;

/** Comprueba una referencia consultando realmente Crossref y PubMed. */
export async function comprobarReferencia(
  original: string,
  indice: number,
  demo: boolean,
): Promise<ResultadoReferencia> {
  const datos = analizarReferencia(original);
  const textoLimpio = textoSinIdentificadores(original);
  const consultas = await Promise.all([
    consultarCrossref(datos, textoLimpio),
    consultarPubmed(datos, textoLimpio),
  ]);
  const comparacion = comparar(datos, normalizar(textoLimpio), consultas);
  const { estado, explicacion, errorTecnico } = clasificar(consultas, comparacion);
  contador += 1;
  return {
    id: `ref-${Date.now()}-${contador}`,
    indice,
    original,
    demo,
    datos,
    consultas,
    comparacion,
    estado,
    explicacion,
    errorTecnico,
    fecha: new Date().toISOString(),
  };
}
