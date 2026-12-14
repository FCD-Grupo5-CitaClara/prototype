import { normalizar, similitud } from "./text";
import {
  ETIQUETA_CAMPO,
  NOMBRE_FUENTE,
  type CampoId,
  type ComparacionCampo,
  type ConsultaFuente,
  type DatosReferencia,
  type Estado,
  type FuenteId,
  type RegistroFuente,
  type ResultadoCampo,
} from "./types";

const CAMPOS: CampoId[] = [
  "titulo",
  "autores",
  "anio",
  "revista",
  "volumen",
  "numero",
  "paginas",
  "doi",
  "pmid",
];

const VACIAS = new Set([
  "of", "the", "and", "de", "la", "el", "y", "in", "for", "del", "los", "las", "e", "et", "der", "und",
]);

function tokensRevista(s: string): string[] {
  return normalizar(s.replace(/\([^)]*\)/g, " "))
    .split(" ")
    .filter((t) => t && !VACIAS.has(t));
}

/** Compara nombres de revista admitiendo abreviaturas (N Engl J Med = New England Journal of Medicine). */
export function revistaEquivalente(a: string, b: string): boolean {
  const x = tokensRevista(a);
  const y = tokensRevista(b);
  if (!x.length || x.length !== y.length) return false;
  return x.every((t, i) => {
    const u = y[i] ?? "";
    return t.startsWith(u) || u.startsWith(t);
  });
}

function partesPaginas(p: string): { ini: string; fin?: string } {
  const partes = p.toLowerCase().replace(/\s/g, "").split(/[-–—]/);
  const ini = partes[0] ?? "";
  let fin = partes[1];
  if (fin && /^\d+$/.test(ini) && /^\d+$/.test(fin) && fin.length < ini.length) {
    fin = ini.slice(0, ini.length - fin.length) + fin;
  }
  return fin ? { ini, fin } : { ini };
}

export function paginasEquivalentes(a: string, b: string): boolean {
  const x = partesPaginas(a);
  const y = partesPaginas(b);
  return x.ini === y.ini && (!x.fin || !y.fin || x.fin === y.fin);
}

function simple(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/^0+(?=\d)/, "");
}

function contieneFrase(textoNorm: string, frase: string): boolean {
  const f = normalizar(frase);
  return f.length >= 3 && ` ${textoNorm} `.includes(` ${f} `);
}

/** Apellidos indicados por el usuario que no aparecen entre los autores del registro. */
export function autoresAusentes(usuario: string[], reg: RegistroFuente): string[] {
  const regNorm = reg.apellidos.map(normalizar).filter(Boolean);
  return usuario.filter((u) => {
    const nu = normalizar(u);
    if (!nu) return false;
    return !regNorm.some((nf) => ` ${nu} `.includes(` ${nf} `) || ` ${nf} `.includes(` ${nu} `));
  });
}

/** ¿El registro corresponde razonablemente a la misma obra que la referencia introducida? */
export function esMismaObra(d: DatosReferencia, textoNorm: string, reg: RegistroFuente): boolean {
  if (!reg.titulo) return false;
  const nt = normalizar(reg.titulo);
  const contenido = nt.length >= 15 && textoNorm.includes(nt);
  if (contenido) return true;
  return d.titulo ? similitud(d.titulo, reg.titulo) >= 0.8 : false;
}

export function compararCampo(
  campo: CampoId,
  d: DatosReferencia,
  textoNorm: string,
  reg: RegistroFuente,
): ResultadoCampo {
  switch (campo) {
    case "titulo": {
      if (!reg.titulo) return "no_disponible";
      if (reg.tituloTraducido) return "no_comparado";
      const nt = normalizar(reg.titulo);
      const contenido = nt.length >= 15 && textoNorm.includes(nt);
      if (d.titulo) return contenido || similitud(d.titulo, reg.titulo) >= 0.9 ? "coincide" : "discrepa";
      return contenido ? "coincide" : "no_indicado";
    }
    case "autores": {
      if (!d.autores?.length) return "no_indicado";
      if (!reg.apellidos.length) return "no_disponible";
      return autoresAusentes(d.autores, reg).length ? "discrepa" : "coincide";
    }
    case "anio": {
      if (!d.anio) return "no_indicado";
      if (!reg.anios.length) return "no_disponible";
      return reg.anios.includes(d.anio) ? "coincide" : "discrepa";
    }
    case "revista": {
      const nombres = [reg.revista, reg.revistaAbreviada].filter((x): x is string => !!x);
      if (!nombres.length) return "no_disponible";
      const enTexto = nombres.some((n) => contieneFrase(textoNorm, n));
      if (d.revista) {
        const rev = d.revista;
        return nombres.some((n) => revistaEquivalente(rev, n)) || enTexto ? "coincide" : "discrepa";
      }
      return enTexto ? "coincide" : "no_indicado";
    }
    case "volumen":
    case "numero": {
      const u = d[campo];
      const r = reg[campo];
      if (!u) return "no_indicado";
      if (!r) return "no_disponible";
      return simple(u) === simple(r) ? "coincide" : "discrepa";
    }
    case "paginas": {
      if (!d.paginas) return "no_indicado";
      if (!reg.paginas) return "no_disponible";
      return paginasEquivalentes(d.paginas, reg.paginas) ? "coincide" : "discrepa";
    }
    case "doi": {
      if (!d.doi) return "no_indicado";
      if (!reg.doi) return "no_disponible";
      return d.doi.toLowerCase() === reg.doi.toLowerCase() ? "coincide" : "discrepa";
    }
    case "pmid": {
      if (!d.pmid) return "no_indicado";
      if (!reg.pmid) return "no_disponible";
      return d.pmid === reg.pmid ? "coincide" : "discrepa";
    }
  }
}

/** Elige, entre los resultados de una búsqueda por título, el registro con coincidencia suficiente. */
export function elegirCandidato(
  d: DatosReferencia,
  textoNorm: string,
  candidatos: RegistroFuente[],
): RegistroFuente | undefined {
  let mejor: RegistroFuente | undefined;
  let mejorPuntos = -1;
  for (const c of candidatos) {
    if (!esMismaObra(d, textoNorm, c)) continue;
    const apoyo = (["anio", "autores", "revista"] as const).map((k) => compararCampo(k, d, textoNorm, c));
    const comparables = apoyo.filter((r) => r === "coincide" || r === "discrepa").length;
    const aciertos = apoyo.filter((r) => r === "coincide").length;
    // Mismo título pero ningún otro dato coincide: no es coincidencia suficiente.
    if (comparables > 0 && aciertos === 0) continue;
    const extra = (["volumen", "paginas", "doi"] as const).filter(
      (k) => compararCampo(k, d, textoNorm, c) === "coincide",
    ).length;
    const sim = d.titulo && c.titulo ? similitud(d.titulo, c.titulo) : 0.9;
    const puntos = sim * 10 + aciertos * 2 + extra;
    if (puntos > mejorPuntos) {
      mejor = c;
      mejorPuntos = puntos;
    }
  }
  return mejor;
}

function valorOriginal(d: DatosReferencia, campo: CampoId): string | undefined {
  if (campo === "autores") return d.autores?.length ? d.autores.join(", ") : undefined;
  return d[campo];
}

function valorRegistro(r: RegistroFuente, campo: CampoId): string | undefined {
  switch (campo) {
    case "autores":
      if (!r.autores.length) return undefined;
      return r.autores.length > 6
        ? `${r.autores.slice(0, 6).join(", ")}… (${r.autores.length} autores)`
        : r.autores.join(", ");
    case "anio":
      return r.anios.length ? r.anios.join(" / ") : undefined;
    case "revista":
      return r.revista && r.revistaAbreviada && r.revista !== r.revistaAbreviada
        ? `${r.revista} (${r.revistaAbreviada})`
        : (r.revista ?? r.revistaAbreviada);
    default:
      return r[campo];
  }
}

export function comparar(
  d: DatosReferencia,
  textoNorm: string,
  consultas: ConsultaFuente[],
): ComparacionCampo[] {
  const encontradas = consultas.filter((c) => c.estado === "encontrado" && c.registro);
  return CAMPOS.map((campo) => {
    const original = valorOriginal(d, campo);
    const valores: Partial<Record<FuenteId, string>> = {};
    const porFuente: Partial<Record<FuenteId, ResultadoCampo>> = {};
    const notas: string[] = [];
    let sugerible = true;

    for (const c of encontradas) {
      const reg = c.registro;
      if (!reg) continue;
      const v = valorRegistro(reg, campo);
      if (v) valores[c.fuente] = v;
      if (c.obraDistinta) {
        if (campo === "titulo") {
          porFuente[c.fuente] = "discrepa";
          notas.push(
            `El título introducido no coincide con el del registro al que conduce el ${c.metodo === "pmid" ? "PMID" : "DOI"} indicado.`,
          );
          sugerible = false;
        } else if (campo === c.metodo) {
          porFuente[c.fuente] = "discrepa";
          notas.push(
            `El ${ETIQUETA_CAMPO[campo]} introducido corresponde a un registro con un título distinto. Conviene revisar si el identificador o el título son correctos.`,
          );
          sugerible = false;
        } else {
          porFuente[c.fuente] = "no_comparado";
        }
      } else {
        porFuente[c.fuente] = compararCampo(campo, d, textoNorm, reg);
      }
    }

    // Identificador introducido que la fuente no reconoce, cuando la obra sí se ha localizado.
    if (campo === "pmid" && d.pmid && encontradas.length > 0) {
      const pm = consultas.find((c) => c.fuente === "pubmed");
      if (pm?.identificadorNoLocalizado && porFuente.pubmed !== "coincide") {
        porFuente.pubmed = "discrepa";
        if (!pm.registro) {
          notas.push("PubMed no devuelve ningún registro para el PMID introducido.");
          sugerible = false;
        }
      }
    }

    const vals = Object.values(porFuente);
    const fuentesCon = (r: ResultadoCampo) =>
      (Object.keys(porFuente) as FuenteId[]).filter((f) => porFuente[f] === r);
    let resultado: ResultadoCampo;
    if (vals.includes("coincide")) resultado = "coincide";
    else if (vals.includes("discrepa")) resultado = "discrepa";
    else if (!original) resultado = "no_indicado";
    else if (vals.includes("no_disponible")) resultado = "no_disponible";
    else resultado = "no_comparado";

    let explicacion = "";
    let sugerencia: string | undefined;
    if (resultado === "coincide") {
      explicacion = `Coincide con ${fuentesCon("coincide").map((f) => NOMBRE_FUENTE[f]).join(" y ")}.`;
      for (const f of fuentesCon("discrepa")) {
        if (valores[f]) explicacion += ` ${NOMBRE_FUENTE[f]} indica «${valores[f]}».`;
      }
    } else if (resultado === "discrepa") {
      if (notas.length) {
        explicacion = [...new Set(notas)].join(" ");
      } else if (campo === "autores" && d.autores) {
        const partes = fuentesCon("discrepa").map((f) => {
          const reg = encontradas.find((c) => c.fuente === f)?.registro;
          const faltan = reg ? autoresAusentes(d.autores ?? [], reg) : [];
          return `No figuran entre los autores del registro de ${NOMBRE_FUENTE[f]}: ${faltan.join(", ")}.`;
        });
        explicacion = partes.join(" ");
      } else {
        const porValor = new Map<string, FuenteId[]>();
        for (const f of fuentesCon("discrepa")) {
          const v = valores[f] ?? "sin dato";
          porValor.set(v, [...(porValor.get(v) ?? []), f]);
        }
        explicacion = [...porValor]
          .map(
            ([v, fs]) =>
              `El dato introducido («${original ?? ""}») no coincide con el de ${fs.map((f) => NOMBRE_FUENTE[f]).join(" y ")} («${v}»).`,
          )
          .join(" ");
      }
      const f = fuentesCon("discrepa")[0];
      if (sugerible && f && valores[f]) {
        sugerencia = `Según ${NOMBRE_FUENTE[f]}: ${valores[f]}`;
      }
    } else if (resultado === "no_indicado") {
      explicacion = "No se ha identificado este dato en la referencia introducida.";
    } else if (resultado === "no_disponible") {
      explicacion = "Las fuentes consultadas no ofrecen este dato en el registro localizado.";
    } else {
      explicacion = encontradas.length
        ? "No se ha podido comparar este dato."
        : "No se ha localizado ningún registro con el que comparar.";
    }

    return {
      campo,
      etiqueta: ETIQUETA_CAMPO[campo],
      original,
      valores,
      porFuente,
      resultado,
      explicacion,
      sugerencia,
    };
  });
}

function enFrase(c: ComparacionCampo): string {
  return c.campo === "doi" || c.campo === "pmid" ? c.etiqueta : c.etiqueta.toLowerCase();
}

function lista(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`;
}

export function clasificar(
  consultas: ConsultaFuente[],
  comparacion: ComparacionCampo[],
): { estado: Estado; explicacion: string; errorTecnico: boolean } {
  const encontradas = consultas.filter((c) => c.estado === "encontrado");
  const errores = consultas.filter((c) => c.estado === "error");
  const sinRes = consultas.filter((c) => c.estado === "sin_resultados");
  const notaError = errores.length
    ? ` La consulta a ${lista(errores.map((c) => NOMBRE_FUENTE[c.fuente]))} no pudo completarse por un problema técnico.`
    : "";

  if (!encontradas.length) {
    if (errores.length && !sinRes.length) {
      return {
        estado: "pendiente",
        errorTecnico: true,
        explicacion: `Las consultas a ${lista(errores.map((c) => NOMBRE_FUENTE[c.fuente]))} no han podido completarse por un problema técnico, por lo que no se ha comprobado la referencia. Puede repetir la comprobación más tarde o revisarla manualmente.`,
      };
    }
    if (errores.length) {
      return {
        estado: "pendiente",
        errorTecnico: true,
        explicacion: `No se ha localizado una coincidencia suficiente en ${lista(sinRes.map((c) => NOMBRE_FUENTE[c.fuente]))} y la consulta a ${lista(errores.map((c) => NOMBRE_FUENTE[c.fuente]))} no pudo completarse por un problema técnico. Esto no significa que la referencia sea falsa o inexistente; se recomienda repetir la comprobación o revisarla manualmente.`,
      };
    }
    return {
      estado: "pendiente",
      errorTecnico: false,
      explicacion:
        "No se ha localizado una coincidencia suficiente en Crossref ni en PubMed. Esto no significa que la referencia sea falsa o inexistente; se recomienda revisar manualmente la referencia.",
    };
  }

  const fuentes = lista(encontradas.map((c) => NOMBRE_FUENTE[c.fuente]));
  const discrepan = comparacion.filter((c) => c.resultado === "discrepa");
  const coinciden = comparacion.filter((c) => c.resultado === "coincide");
  const sinComprobar = comparacion.filter(
    (c) => c.original && (c.resultado === "no_disponible" || c.resultado === "no_comparado"),
  );
  const notaSin = sinComprobar.length
    ? ` No se ha podido comprobar: ${lista(sinComprobar.map((c) => enFrase(c)))}.`
    : "";

  if (discrepan.length) {
    return {
      estado: "discrepancia",
      errorTecnico: errores.length > 0,
      explicacion:
        `Se ha localizado un registro en ${fuentes}, pero ${discrepan.length === 1 ? "no coincide el siguiente dato" : "no coinciden los siguientes datos"}: ${lista(discrepan.map((c) => enFrase(c)))}.` +
        (coinciden.length ? ` Coinciden: ${lista(coinciden.map((c) => enFrase(c)))}.` : "") +
        notaSin +
        notaError,
    };
  }
  if (coinciden.length) {
    return {
      estado: "coincidente",
      errorTecnico: errores.length > 0,
      explicacion:
        `Se ha localizado un registro en ${fuentes} y los datos comparados coinciden: ${lista(coinciden.map((c) => enFrase(c)))}.` +
        notaSin +
        notaError,
    };
  }
  return {
    estado: "pendiente",
    errorTecnico: errores.length > 0,
    explicacion:
      `Se ha localizado un registro en ${fuentes}, pero la referencia introducida no contiene datos suficientes para compararlos. Se recomienda una revisión manual.` +
      notaError,
  };
}
