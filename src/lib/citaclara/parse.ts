import type { DatosReferencia } from "./types";

const RE_DOI = /\b10\.\d{4,9}\/[^\s"<>]+/i;
const MAYUS = "A-ZÁÉÍÓÚÜÑÀÈÌÒÙÄÖÇ";

export function extraerDoi(t: string): string | undefined {
  const m = RE_DOI.exec(t);
  if (!m) return undefined;
  let d = m[0];
  for (;;) {
    const c = d.slice(-1);
    const sobraParentesis =
      c === ")" && (d.match(/\)/g)?.length ?? 0) > (d.match(/\(/g)?.length ?? 0);
    if (/[.,;:\]]/.test(c) || sobraParentesis) d = d.slice(0, -1);
    else break;
  }
  return d.toLowerCase();
}

export function extraerPmid(t: string): string | undefined {
  const m =
    /\bPMID:?\s*(\d{1,9})\b/i.exec(t) ??
    /pubmed\.ncbi\.nlm\.nih\.gov\/(\d{1,9})/i.exec(t) ??
    /ncbi\.nlm\.nih\.gov\/pubmed\/(\d{1,9})/i.exec(t);
  return m?.[1];
}

/** Texto de la referencia sin DOI, PMID ni direcciones web. */
export function textoSinIdentificadores(t: string): string {
  return t
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\bdoi:?\s*10\.\S+/gi, " ")
    .replace(new RegExp(RE_DOI.source, "gi"), " ")
    .replace(/\bPMID:?\s*\d+\.?/gi, " ")
    .replace(/\bPMCID:?\s*PMC\d+\.?/gi, " ")
    .replace(/\b(Disponible en|Available (from|at)|Recuperado de|Retrieved from):?\s*$/i, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extraerApellidos(s: string): string[] {
  const iniciales = new RegExp(`^(?:[${MAYUS}]\\.?[\\s-]?){1,4}$`, "u");
  const inicialesFinales = new RegExp(`\\s+(?:[${MAYUS}]\\.?[\\s-]?){1,4}$`, "u");
  return s
    .replace(/\bet al\.?/gi, "")
    .replace(/\.\.\.|…/g, "")
    .split(/[,;&]|\s+and\s+|\s+y\s+/i)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((tok) => tok.replace(inicialesFinales, "").replace(/\.$/, "").trim())
    .filter((tok) => tok.length > 1 && !iniciales.test(tok));
}

function limpiarTitulo(s: string): string {
  return s
    .replace(/^[«"“'‘]+|[»"”'’]+$/g, "")
    .replace(/[.\s]+$/, "")
    .replace(/^[«"“]+|[»"”]+$/g, "")
    .trim();
}

export function analizarReferencia(original: string): DatosReferencia {
  const d: DatosReferencia = {};
  const doi = extraerDoi(original);
  const pmid = extraerPmid(original);
  if (doi) d.doi = doi;
  if (pmid) d.pmid = pmid;

  const t = textoSinIdentificadores(original);
  if (!t) return d;

  // Año
  const mVan = /\b((?:19|20)\d{2})\b[^;.]{0,12};/.exec(t);
  const mPar = /\(((?:19|20)\d{2})[a-z]?(?:,[^)]*)?\)/.exec(t);
  const todos = [...t.matchAll(/\b((?:19|20)\d{2})\b/g)];
  const anio = mVan?.[1] ?? mPar?.[1] ?? todos[todos.length - 1]?.[1];
  if (anio) d.anio = anio;

  // Volumen, número y páginas
  const pag = "[A-Za-z]{0,2}\\d+[A-Za-z]?(?:\\s*[-–—]\\s*[A-Za-z]{0,2}\\d+[A-Za-z]?)?";
  const mV =
    new RegExp(`;\\s*(\\d+[A-Za-z]?)\\s*(?:\\(([^)]{1,20})\\))?\\s*:\\s*(${pag})`).exec(t) ??
    new RegExp(`,\\s*(\\d+)\\s*(?:\\(([^)]{1,20})\\))?\\s*,\\s*(${pag})\\s*\\.?\\s*$`).exec(t) ??
    /;\s*(\d+)\s*(?:\(([^)]{1,20})\))?\s*\.?\s*$/.exec(t) ??
    /,\s*(\d+)\s*\(([^)]{1,20})\)\s*\.?\s*$/.exec(t);
  if (mV) {
    if (mV[1]) d.volumen = mV[1];
    if (mV[2]) d.numero = mV[2].trim();
    if (mV[3]) d.paginas = mV[3].replace(/\s+/g, "").replace(/[–—]/g, "-");
  }

  // Autores, título y revista
  if (mPar && !mVan && mPar.index > 0) {
    // Estilo autor (año). Título. Revista, volumen(número), páginas.
    const autores = extraerApellidos(t.slice(0, mPar.index));
    if (autores.length) d.autores = autores;
    const resto = t.slice(mPar.index + mPar[0].length).replace(/^[.\s]+/, "");
    const m = /^(.+?[.?!])\s+(.*)$/.exec(resto);
    const titulo = limpiarTitulo(m?.[1] ?? resto);
    if (titulo.length >= 8) d.titulo = titulo;
    const despues = m?.[2];
    if (despues) {
      const revista = (despues.split(/,\s*(?=\d)/)[0] ?? "").replace(/[.,\s]+$/, "").trim();
      if (revista.length >= 2 && revista.length <= 120 && /\p{L}/u.test(revista))
        d.revista = revista;
    }
    return d;
  }

  // Estilo Vancouver: Autores. Título. Revista. Año;vol(núm):págs.
  const segs = t.split(/(?<=[.?!])\s+/).filter(Boolean);
  let i = 0;
  let aut = segs[0] ?? "";
  const continuaAutor = new RegExp(`^[${MAYUS}][.,]`, "u");
  while (i + 1 < segs.length && continuaAutor.test(segs[i + 1] ?? "")) {
    i++;
    aut += " " + (segs[i] ?? "");
  }
  const apellidos = extraerApellidos(aut);
  const plausible =
    segs.length > i + 1 &&
    apellidos.length > 0 &&
    !/\d/.test(aut) &&
    aut.split(/[,;&]/).every((p) => p.trim().split(/\s+/).length <= 5);
  const idxTitulo = plausible ? i + 1 : 0;
  if (plausible) d.autores = apellidos;
  const titulo = limpiarTitulo(segs[idxTitulo] ?? "");
  if (titulo.length >= 8) d.titulo = titulo;
  const resto = segs.slice(idxTitulo + 1).join(" ");
  if (resto) {
    const revista = (resto.split(/\b(?:19|20)\d{2}\b|;/)[0] ?? "")
      .replace(/\[[^\]]*\]/g, "")
      .replace(/[.,:\s]+$/, "")
      .trim();
    if (revista.length >= 2 && revista.length <= 120 && /\p{L}/u.test(revista))
      d.revista = revista;
  }
  return d;
}

const RE_NUM = /^\s*(?:\[(\d{1,3})\]|\(?(\d{1,3})[.)])\s*(?=\S)/;

function unir(lineas: string[]): string {
  return lineas
    .map((l) => l.trim())
    .filter(Boolean)
    .reduce((acc, l) => (acc ? (acc.endsWith("-") ? acc + l : acc + " " + l) : l), "");
}

/**
 * Divide un texto en referencias individuales.
 * `envuelto` indica que las líneas proceden de un documento maquetado (una
 * referencia puede ocupar varias líneas).
 */
export function separarReferencias(texto: string, envuelto = false): string[] {
  const lineas = texto.replace(/\r/g, "").split("\n");
  let grupos: string[][] = [];

  // 1) Listas numeradas correlativas
  const inicios: number[] = [];
  let esperado: number | null = null;
  lineas.forEach((l, idx) => {
    const m = RE_NUM.exec(l);
    if (!m) return;
    const n = Number(m[1] ?? m[2]);
    if (esperado === null || n === esperado) {
      inicios.push(idx);
      esperado = n + 1;
    }
  });

  if (inicios.length >= 2) {
    const primero = inicios[0] ?? 0;
    const previo = lineas.slice(0, primero);
    if (!envuelto) previo.filter((l) => l.trim()).forEach((l) => grupos.push([l]));
    inicios.forEach((ini, k) => {
      const fin = inicios[k + 1] ?? lineas.length;
      grupos.push(lineas.slice(ini, fin));
    });
  } else if (/\n\s*\n/.test(texto.replace(/\r/g, "").trim())) {
    // 2) Bloques separados por líneas en blanco
    grupos = texto
      .replace(/\r/g, "")
      .split(/\n\s*\n/)
      .map((b) => b.split("\n"));
  } else if (envuelto) {
    // 3) Líneas maquetadas: nueva referencia cuando la anterior termina en punto
    //    y la línea empieza como una autoría.
    const inicioAutor = new RegExp(`^[${MAYUS}][\\p{L}'’-]+,?\\s+[${MAYUS}]`, "u");
    let actual: string[] = [];
    for (const l of lineas) {
      if (!l.trim()) continue;
      const anterior = actual[actual.length - 1]?.trim() ?? "";
      if (actual.length && /[.\d]$/.test(anterior) && inicioAutor.test(l.trim())) {
        grupos.push(actual);
        actual = [];
      }
      actual.push(l);
    }
    if (actual.length) grupos.push(actual);
  } else {
    grupos = lineas.map((l) => [l]);
  }

  return grupos
    .map((g) => unir(g).replace(RE_NUM, "").replace(/^[-•·*]\s+/, "").trim())
    .filter((r) => r.length >= (envuelto ? 15 : 3));
}

const RE_ENCABEZADO =
  /^\s*(?:\d+\.?\s*)?(referencias(?:\s+bibliogr[aá]ficas)?|bibliograf[ií]a|references|bibliography|reference list|literatura citada|works cited)\s*:?\s*$/i;
const RE_FIN =
  /^\s*(?:\d+\.?\s*)?(anexos?|ap[eé]ndices?|appendix|appendices|agradecimientos|acknowledge?ments|material suplementario|supplementary (material|data|information))\b.{0,30}$/i;

/** Devuelve el texto de la sección de bibliografía o null si no se identifica. */
export function localizarBibliografia(texto: string): string | null {
  const lineas = texto.replace(/\r/g, "").split("\n");
  let inicio = -1;
  lineas.forEach((l, i) => {
    if (RE_ENCABEZADO.test(l)) inicio = i;
  });
  if (inicio < 0) return null;
  const resto = lineas.slice(inicio + 1);
  const fin = resto.findIndex((l) => RE_FIN.test(l));
  const seccion = (fin >= 0 ? resto.slice(0, fin) : resto)
    .filter((l) => !/^\s*\d{1,4}\s*$/.test(l))
    .join("\n")
    .trim();
  return seccion || null;
}
