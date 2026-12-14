import { localizarBibliografia, separarReferencias } from "./parse";

export const TAMANO_MAXIMO = 20 * 1024 * 1024;

async function textoPdf(buf: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const lineas: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const pagina = await doc.getPage(p);
    const contenido = await pagina.getTextContent();
    let linea = "";
    for (const item of contenido.items) {
      if (!("str" in item)) continue;
      linea += item.str;
      if (item.hasEOL) {
        lineas.push(linea);
        linea = "";
      }
    }
    if (linea) lineas.push(linea);
  }
  return lineas.join("\n");
}

async function textoDocx(buf: ArrayBuffer): Promise<string> {
  const mod = await import("mammoth/mammoth.browser.js");
  const extraer = mod.extractRawText ?? mod.default?.extractRawText;
  if (!extraer) throw new Error("lector DOCX no disponible");
  return (await extraer({ arrayBuffer: buf })).value;
}

export type ResultadoDocumento =
  | { ok: true; referencias: string[] }
  | { ok: false; motivo: string };

/** Lee un PDF o DOCX en el navegador e intenta extraer su bibliografía. */
export async function extraerReferenciasDeDocumento(archivo: File): Promise<ResultadoDocumento> {
  const nombre = archivo.name.toLowerCase();
  const esPdf = nombre.endsWith(".pdf");
  const esDocx = nombre.endsWith(".docx");
  if (!esPdf && !esDocx) {
    return { ok: false, motivo: "Solo se admiten documentos PDF y DOCX." };
  }
  if (archivo.size > TAMANO_MAXIMO) {
    return { ok: false, motivo: "El documento supera el tamaño máximo admitido (20 MB)." };
  }
  let texto: string;
  try {
    const buf = await archivo.arrayBuffer();
    texto = esPdf ? await textoPdf(buf) : await textoDocx(buf);
  } catch {
    return {
      ok: false,
      motivo:
        "No se ha podido leer el documento. Puede estar dañado, protegido o tener un formato no compatible.",
    };
  }
  if (texto.replace(/\s/g, "").length < 50) {
    return {
      ok: false,
      motivo:
        "El documento no contiene texto que se pueda extraer (por ejemplo, un PDF escaneado como imagen).",
    };
  }
  const seccion = localizarBibliografia(texto);
  if (!seccion) {
    return {
      ok: false,
      motivo:
        "Se ha leído el documento, pero no se ha identificado una sección de bibliografía (encabezados como «Referencias» o «Bibliografía»).",
    };
  }
  const referencias = separarReferencias(seccion, esPdf);
  if (!referencias.length) {
    return {
      ok: false,
      motivo:
        "Se ha localizado la sección de bibliografía, pero no se han podido separar las referencias.",
    };
  }
  return { ok: true, referencias };
}
