import {
  ETIQUETA_ESTADO,
  NOMBRE_FUENTE,
  type ConsultaFuente,
  type ResultadoReferencia,
} from "./types";

const ETIQUETA_CONSULTA: Record<ConsultaFuente["estado"], string> = {
  encontrado: "Registro localizado",
  sin_resultados: "Sin coincidencia suficiente",
  error: "Consulta no completada (problema técnico)",
};

export function tituloMostrado(r: ResultadoReferencia): string {
  return (
    r.datos.titulo ??
    r.consultas.find((c) => c.registro?.titulo && !c.obraDistinta)?.registro?.titulo ??
    "No identificado"
  );
}

export function fuentesMostradas(r: ResultadoReferencia): string {
  return r.consultas
    .map((c) => `${NOMBRE_FUENTE[c.fuente]}: ${ETIQUETA_CONSULTA[c.estado].toLowerCase()}`)
    .join(" · ");
}

export function resumenTexto(r: ResultadoReferencia): string {
  const lineas = [
    `Referencia ${r.indice}${r.demo ? " (ejemplo de demostración)" : ""}`,
    r.original,
    "",
    `Estado: ${ETIQUETA_ESTADO[r.estado]}`,
    r.explicacion,
    "",
    "Fuentes consultadas:",
    ...r.consultas.map(
      (c) =>
        `- ${NOMBRE_FUENTE[c.fuente]}: ${c.mensaje}${c.registro?.url ? ` ${c.registro.url}` : ""}`,
    ),
  ];
  const dis = r.comparacion.filter((c) => c.resultado === "discrepa");
  if (dis.length) {
    lineas.push("", "Discrepancias:");
    for (const c of dis) {
      lineas.push(`- ${c.etiqueta}: ${c.explicacion}${c.sugerencia ? ` Sugerencia: ${c.sugerencia}.` : ""}`);
    }
  }
  lineas.push(
    "",
    "Comprobación bibliográfica realizada con CitaClara. No garantiza que el contenido científico de la cita respalde una afirmación concreta.",
  );
  return lineas.join("\n");
}

function celda(v: string): string {
  return `"${v.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
}

/** CSV (separado por punto y coma) con exactamente las referencias recibidas. */
export function generarCsv(resultados: ResultadoReferencia[]): string {
  const cab = [
    "N.º",
    "Referencia introducida",
    "Título",
    "Estado",
    "Explicación",
    "Campos con discrepancia",
    "Resultado en Crossref",
    "Enlace Crossref (DOI)",
    "Resultado en PubMed",
    "Enlace PubMed",
    "Ejemplo de demostración",
    "Fecha de comprobación",
  ];
  const filas = resultados.map((r) => {
    const cr = r.consultas.find((c) => c.fuente === "crossref");
    const pm = r.consultas.find((c) => c.fuente === "pubmed");
    return [
      String(r.indice),
      r.original,
      tituloMostrado(r),
      ETIQUETA_ESTADO[r.estado],
      r.explicacion,
      r.comparacion
        .filter((c) => c.resultado === "discrepa")
        .map((c) => c.etiqueta)
        .join(", "),
      cr?.mensaje ?? "",
      cr?.registro?.url ?? "",
      pm?.mensaje ?? "",
      pm?.registro?.url ?? "",
      r.demo ? "Sí" : "No",
      r.fecha,
    ]
      .map(celda)
      .join(";");
  });
  return "\uFEFF" + [cab.map(celda).join(";"), ...filas].join("\r\n");
}
