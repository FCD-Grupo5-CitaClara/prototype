import { elegirCandidato, esMismaObra } from "./compare";
import { limpiarHtml, normalizar } from "./text";
import type { ConsultaFuente, DatosReferencia, RegistroFuente } from "./types";

class ErrorConsulta extends Error {}

const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function pedir(url: string, fuente: string, reintentos = 0): Promise<unknown | null> {
  const ctrl = new AbortController();
  const temporizador = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (res.status === 404) return null;
    if (res.status === 429) {
      if (reintentos > 0) {
        await esperar(1500);
        return pedir(url, fuente, reintentos - 1);
      }
      throw new ErrorConsulta(
        `${fuente} ha alcanzado el límite de peticiones permitido; inténtelo de nuevo en unos minutos`,
      );
    }
    if (!res.ok) throw new ErrorConsulta(`${fuente} respondió con un error (código ${res.status})`);
    return (await res.json()) as unknown;
  } catch (e) {
    if (e instanceof ErrorConsulta) throw e;
    if (ctrl.signal.aborted) throw new ErrorConsulta(`${fuente} no respondió a tiempo`);
    throw new ErrorConsulta(
      `no se pudo conectar con ${fuente} (problema de conexión o límite de peticiones)`,
    );
  } finally {
    clearTimeout(temporizador);
  }
}

function mensajeError(e: unknown): string {
  const m = e instanceof Error ? e.message : "error desconocido";
  return `No se pudo completar la consulta: ${m}.`;
}

function obraDistinta(d: DatosReferencia, textoNorm: string, reg: RegistroFuente): boolean {
  return !!d.titulo && !!reg.titulo && !reg.tituloTraducido && !esMismaObra(d, textoNorm, reg);
}

function consultaTexto(d: DatosReferencia, textoLimpio: string): string {
  return d.titulo
    ? [d.titulo, d.autores?.[0], d.anio].filter(Boolean).join(" ")
    : textoLimpio;
}

/* ---------------------------------- Crossref ---------------------------------- */

interface CrFecha {
  "date-parts"?: (number | null)[][];
}
interface CrObra {
  title?: string[];
  author?: { family?: string; given?: string; name?: string }[];
  issued?: CrFecha;
  published?: CrFecha;
  "published-print"?: CrFecha;
  "published-online"?: CrFecha;
  "container-title"?: string[];
  "short-container-title"?: string[];
  volume?: string;
  issue?: string;
  page?: string;
  "article-number"?: string;
  DOI?: string;
}

function urlDoi(doi: string): string {
  // Conserva las barras del DOI y codifica el resto de caracteres especiales.
  return `https://doi.org/${doi
    .split("/")
    .map((parte) => encodeURIComponent(parte))
    .join("/")}`;
}

function mapCrossref(m: CrObra): RegistroFuente {
  const anios = new Set<string>();
  for (const f of [m.issued, m["published-print"], m["published-online"], m.published]) {
    const a = f?.["date-parts"]?.[0]?.[0];
    if (a) anios.add(String(a));
  }
  const autores = (m.author ?? [])
    .map((a) => (a.family ? `${a.family}${a.given ? " " + a.given : ""}` : (a.name ?? "")))
    .filter(Boolean);
  const apellidos = (m.author ?? []).map((a) => a.family ?? a.name ?? "").filter(Boolean);
  const doi = m.DOI?.toLowerCase();
  const titulo = m.title?.[0] ? limpiarHtml(m.title[0]) : undefined;
  const revista = m["container-title"]?.[0] ? limpiarHtml(m["container-title"][0]) : undefined;
  const abreviada = m["short-container-title"]?.[0]
    ? limpiarHtml(m["short-container-title"][0])
    : undefined;
  return {
    titulo,
    autores,
    apellidos,
    anios: [...anios],
    revista,
    revistaAbreviada: abreviada,
    volumen: m.volume,
    numero: m.issue,
    paginas: m.page ?? m["article-number"],
    doi,
    ...(doi
      ? { url: urlDoi(doi), etiquetaUrl: "Abrir el registro mediante su DOI" }
      : {}),
  };
}

export async function consultarCrossref(
  d: DatosReferencia,
  textoLimpio: string,
): Promise<ConsultaFuente> {
  const textoNorm = normalizar(textoLimpio);
  try {
    let doiNoLocalizado = false;
    if (d.doi) {
      const j = (await pedir(
        `https://api.crossref.org/works/${encodeURIComponent(d.doi)}`,
        "Crossref",
        1,
      )) as { message?: CrObra } | null;
      if (j?.message) {
        const registro = mapCrossref(j.message);
        const distinta = obraDistinta(d, textoNorm, registro);
        return {
          fuente: "crossref",
          estado: "encontrado",
          metodo: "doi",
          registro,
          obraDistinta: distinta,
          mensaje: distinta
            ? "El DOI introducido existe en Crossref, pero corresponde a un registro con un título distinto del indicado en la referencia."
            : "Registro localizado mediante el DOI introducido.",
        };
      }
      doiNoLocalizado = true;
    }
    const consulta = consultaTexto(d, textoLimpio);
    if (normalizar(consulta).length < 15) {
      return {
        fuente: "crossref",
        estado: "sin_resultados",
        identificadorNoLocalizado: doiNoLocalizado,
        mensaje: doiNoLocalizado
          ? "El DOI introducido no figura en Crossref y la referencia no contiene datos suficientes para buscar por título."
          : "La referencia no contiene datos suficientes para buscar por título.",
      };
    }
    const j = (await pedir(
      `https://api.crossref.org/works?rows=5&query.bibliographic=${encodeURIComponent(consulta.slice(0, 350))}`,
      "Crossref",
      1,
    )) as { message?: { items?: CrObra[] } } | null;
    const candidatos = (j?.message?.items ?? []).map(mapCrossref);
    const registro = elegirCandidato(d, textoNorm, candidatos);
    if (registro) {
      return {
        fuente: "crossref",
        estado: "encontrado",
        metodo: "titulo",
        registro,
        identificadorNoLocalizado: doiNoLocalizado,
        mensaje: doiNoLocalizado
          ? "El DOI introducido no figura en Crossref; se ha localizado un registro mediante búsqueda por título."
          : "Registro localizado mediante búsqueda por título.",
      };
    }
    return {
      fuente: "crossref",
      estado: "sin_resultados",
      identificadorNoLocalizado: doiNoLocalizado,
      mensaje: doiNoLocalizado
        ? "El DOI introducido no figura en Crossref (podría estar registrado en otra agencia) y la búsqueda por título no ha dado una coincidencia suficiente."
        : "La búsqueda por título no ha dado una coincidencia suficiente.",
    };
  } catch (e) {
    return { fuente: "crossref", estado: "error", mensaje: mensajeError(e) };
  }
}

/* ----------------------------------- PubMed ----------------------------------- */

const EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const PARAMS = "db=pubmed&retmode=json&tool=citaclara";

// NCBI admite 3 peticiones por segundo sin clave: se encadenan con una pausa.
let cola: Promise<void> = Promise.resolve();
function turnoNcbi(): Promise<void> {
  const p = cola.then(() => esperar(380));
  cola = p;
  return p;
}

interface PmResumen {
  uid?: string;
  error?: string;
  title?: string;
  authors?: { name?: string }[];
  pubdate?: string;
  epubdate?: string;
  source?: string;
  fulljournalname?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  articleids?: { idtype?: string; value?: string }[];
}

function mapPubmed(r: PmResumen): RegistroFuente {
  const bruto = limpiarHtml(r.title ?? "");
  const traducido = bruto.startsWith("[");
  const titulo = bruto.replace(/^\[|\]\.?$/g, "").replace(/\.$/, "").trim() || undefined;
  const autores = (r.authors ?? []).map((a) => a.name ?? "").filter(Boolean);
  const apellidos = autores.map((n) =>
    n.replace(/\s+[A-Z]{1,4}(?:\s+(?:Jr|Sr|2nd|3rd|4th))?$/, "").trim(),
  );
  const anios = new Set<string>();
  for (const f of [r.pubdate, r.epubdate]) {
    const a = /\b(\d{4})\b/.exec(f ?? "")?.[1];
    if (a) anios.add(a);
  }
  const doi = r.articleids?.find((x) => x.idtype === "doi")?.value?.toLowerCase();
  const pmid = r.uid ?? "";
  return {
    titulo,
    tituloTraducido: traducido,
    autores,
    apellidos,
    anios: [...anios],
    revista: r.fulljournalname || undefined,
    revistaAbreviada: r.source || undefined,
    volumen: r.volume || undefined,
    numero: r.issue || undefined,
    paginas: r.pages || undefined,
    doi,
    pmid,
    ...(pmid
      ? {
          url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`,
          etiquetaUrl: "Abrir el registro en PubMed",
        }
      : {}),
  };
}

async function resumenes(ids: string[]): Promise<RegistroFuente[]> {
  if (!ids.length) return [];
  await turnoNcbi();
  const j = (await pedir(`${EUTILS}/esummary.fcgi?${PARAMS}&id=${ids.join(",")}`, "PubMed", 1)) as {
    result?: Record<string, PmResumen | string[]>;
  } | null;
  const res = j?.result;
  if (!res) return [];
  return ids
    .map((id) => res[id])
    .filter((r): r is PmResumen => !!r && !Array.isArray(r) && !r.error && !!r.uid)
    .map(mapPubmed);
}

async function buscarIds(termino: string, max: number): Promise<string[]> {
  await turnoNcbi();
  const j = (await pedir(
    `${EUTILS}/esearch.fcgi?${PARAMS}&retmax=${max}&term=${encodeURIComponent(termino)}`,
    "PubMed",
    1,
  )) as { esearchresult?: { idlist?: string[] } } | null;
  return j?.esearchresult?.idlist ?? [];
}

export async function consultarPubmed(
  d: DatosReferencia,
  textoLimpio: string,
): Promise<ConsultaFuente> {
  const textoNorm = normalizar(textoLimpio);
  try {
    let pmidNoLocalizado = false;
    if (d.pmid) {
      const [registro] = await resumenes([d.pmid]);
      if (registro) {
        const distinta = obraDistinta(d, textoNorm, registro);
        return {
          fuente: "pubmed",
          estado: "encontrado",
          metodo: "pmid",
          registro,
          obraDistinta: distinta,
          mensaje: distinta
            ? "El PMID introducido existe en PubMed, pero corresponde a un registro con un título distinto del indicado en la referencia."
            : "Registro localizado mediante el PMID introducido.",
        };
      }
      pmidNoLocalizado = true;
    }
    if (d.doi) {
      const ids = await buscarIds(`${d.doi}[AID]`, 1);
      const [registro] = await resumenes(ids.slice(0, 1));
      if (registro && registro.doi === d.doi) {
        const distinta = obraDistinta(d, textoNorm, registro);
        return {
          fuente: "pubmed",
          estado: "encontrado",
          metodo: "doi",
          registro,
          obraDistinta: distinta,
          identificadorNoLocalizado: pmidNoLocalizado,
          mensaje: distinta
            ? "El DOI introducido figura en PubMed, pero corresponde a un registro con un título distinto del indicado en la referencia."
            : "Registro localizado mediante el DOI introducido.",
        };
      }
    }
    const base = d.titulo ?? textoLimpio;
    const limpio = base.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();
    if (normalizar(limpio).length >= 15) {
      let ids = d.titulo ? await buscarIds(`${limpio}[Title]`, 5) : [];
      if (!ids.length) ids = await buscarIds(limpio.slice(0, 300), 5);
      const registro = elegirCandidato(d, textoNorm, await resumenes(ids));
      if (registro) {
        return {
          fuente: "pubmed",
          estado: "encontrado",
          metodo: "titulo",
          registro,
          identificadorNoLocalizado: pmidNoLocalizado,
          mensaje: pmidNoLocalizado
            ? "El PMID introducido no figura en PubMed; se ha localizado un registro mediante búsqueda por título."
            : "Registro localizado mediante búsqueda por título.",
        };
      }
    }
    return {
      fuente: "pubmed",
      estado: "sin_resultados",
      identificadorNoLocalizado: pmidNoLocalizado,
      mensaje: pmidNoLocalizado
        ? "El PMID introducido no figura en PubMed y la búsqueda por otros datos no ha dado una coincidencia suficiente."
        : "La búsqueda no ha dado una coincidencia suficiente. PubMed solo recoge literatura biomédica.",
    };
  } catch (e) {
    return { fuente: "pubmed", estado: "error", mensaje: mensajeError(e) };
  }
}
