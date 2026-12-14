import { describe, expect, it } from "vitest";
import { clasificar, comparar } from "./compare";
import { analizarReferencia, separarReferencias, textoSinIdentificadores } from "./parse";
import { normalizar } from "./text";
import type { ConsultaFuente, RegistroFuente } from "./types";

const REF =
  "Moher D, Liberati A, Tetzlaff J, Altman DG. Preferred reporting items for systematic reviews and meta-analyses: the PRISMA statement. PLoS Med. 2009;6(7):e1000097. doi:10.1371/journal.pmed.1000097";

const registro: RegistroFuente = {
  titulo: "Preferred Reporting Items for Systematic Reviews and Meta-Analyses: The PRISMA Statement",
  autores: ["Moher David", "Liberati Alessandro", "Tetzlaff Jennifer", "Altman Douglas G."],
  apellidos: ["Moher", "Liberati", "Tetzlaff", "Altman"],
  anios: ["2009"],
  revista: "PLoS Medicine",
  revistaAbreviada: "PLoS Med",
  volumen: "6",
  numero: "7",
  paginas: "e1000097",
  doi: "10.1371/journal.pmed.1000097",
  url: "https://doi.org/10.1371/journal.pmed.1000097",
  etiquetaUrl: "",
};

const encontrada: ConsultaFuente = {
  fuente: "crossref",
  estado: "encontrado",
  metodo: "doi",
  registro,
  mensaje: "",
};
const sinResultados = (fuente: "crossref" | "pubmed"): ConsultaFuente => ({
  fuente,
  estado: "sin_resultados",
  mensaje: "",
});
const error = (fuente: "crossref" | "pubmed"): ConsultaFuente => ({ fuente, estado: "error", mensaje: "" });

function evaluar(ref: string, consultas: ConsultaFuente[]) {
  const comparacion = comparar(analizarReferencia(ref), normalizar(textoSinIdentificadores(ref)), consultas);
  return { comparacion, ...clasificar(consultas, comparacion) };
}

describe("lectura de referencias", () => {
  it("identifica los campos de una referencia Vancouver", () => {
    expect(analizarReferencia(REF)).toMatchObject({
      autores: ["Moher", "Liberati", "Tetzlaff", "Altman"],
      anio: "2009",
      revista: "PLoS Med",
      volumen: "6",
      numero: "7",
      paginas: "e1000097",
      doi: "10.1371/journal.pmed.1000097",
    });
  });

  it("identifica el PMID y los campos de una referencia APA", () => {
    const d = analizarReferencia(
      "Moher, D., & Altman, D. G. (2009). The PRISMA statement. PLoS Medicine, 6(7), e1000097. PMID: 19621072",
    );
    expect(d).toMatchObject({ anio: "2009", titulo: "The PRISMA statement", revista: "PLoS Medicine", pmid: "19621072" });
  });

  it("separa una referencia por línea y quita la numeración", () => {
    expect(separarReferencias("1. Primera referencia.\n2. Segunda referencia.\n")).toEqual([
      "Primera referencia.",
      "Segunda referencia.",
    ]);
  });
});

describe("clasificación en tres estados", () => {
  it("datos coincidentes cuando todos los campos comparados coinciden", () => {
    const r = evaluar(REF, [encontrada, sinResultados("pubmed")]);
    expect(r.estado).toBe("coincidente");
    expect(r.comparacion.filter((c) => c.resultado === "discrepa")).toEqual([]);
  });

  it("discrepancias cuando el año no coincide, señalando solo ese campo", () => {
    const r = evaluar(REF.replace("2009;", "2011;"), [encontrada, sinResultados("pubmed")]);
    expect(r.estado).toBe("discrepancia");
    expect(r.comparacion.filter((c) => c.resultado === "discrepa").map((c) => c.campo)).toEqual(["anio"]);
  });

  it("pendiente de revisión cuando no se localiza, sin afirmar que sea falsa", () => {
    const r = evaluar(REF, [sinResultados("crossref"), sinResultados("pubmed")]);
    expect(r.estado).toBe("pendiente");
    expect(r.errorTecnico).toBe(false);
    expect(r.explicacion).toContain("no significa que la referencia sea falsa");
  });

  it("pendiente de revisión por problema técnico, distinto de una búsqueda sin resultados", () => {
    const r = evaluar(REF, [error("crossref"), error("pubmed")]);
    expect(r.estado).toBe("pendiente");
    expect(r.errorTecnico).toBe(true);
    expect(r.explicacion).toContain("problema técnico");
  });

  it("discrepancia cuando el DOI conduce a un registro con otro título", () => {
    const r = evaluar(REF.replace("Preferred reporting items for systematic reviews and meta-analyses: the PRISMA statement", "Un título completamente distinto sobre otra cuestión"), [
      { ...encontrada, obraDistinta: true },
      sinResultados("pubmed"),
    ]);
    expect(r.estado).toBe("discrepancia");
    expect(r.comparacion.filter((c) => c.resultado === "discrepa").map((c) => c.campo)).toEqual(["titulo", "doi"]);
  });
});
