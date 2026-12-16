export type Estado = "coincidente" | "discrepancia" | "pendiente";
export type FuenteId = "crossref" | "pubmed";
export type CampoId =
  | "titulo"
  | "autores"
  | "anio"
  | "revista"
  | "volumen"
  | "numero"
  | "paginas"
  | "doi"
  | "pmid";

/** Datos identificados automáticamente en el texto introducido por el usuario. */
export interface DatosReferencia {
  titulo?: string | undefined;
  autores?: string[] | undefined;
  anio?: string | undefined;
  revista?: string | undefined;
  volumen?: string | undefined;
  numero?: string | undefined;
  paginas?: string | undefined;
  doi?: string | undefined;
  pmid?: string | undefined;
}

/** Metadatos recuperados de una fuente académica. */
export interface RegistroFuente {
  titulo?: string | undefined;
  tituloTraducido?: boolean | undefined;
  autores: string[];
  apellidos: string[];
  anios: string[];
  revista?: string | undefined;
  revistaAbreviada?: string | undefined;
  volumen?: string | undefined;
  numero?: string | undefined;
  paginas?: string | undefined;
  doi?: string | undefined;
  pmid?: string | undefined;
  /** Enlace directo al registro. Ausente si la fuente no proporciona un identificador resoluble. */
  url?: string | undefined;
  etiquetaUrl?: string | undefined;
}

export interface ConsultaFuente {
  fuente: FuenteId;
  estado: "encontrado" | "sin_resultados" | "error";
  metodo?: "doi" | "pmid" | "titulo" | undefined;
  registro?: RegistroFuente | undefined;
  /** El identificador conduce a un registro cuyo título no coincide con el introducido. */
  obraDistinta?: boolean | undefined;
  /** El DOI o PMID introducido no figura en la fuente. */
  identificadorNoLocalizado?: boolean | undefined;
  mensaje: string;
}

export type ResultadoCampo =
  | "coincide"
  | "discrepa"
  | "no_indicado"
  | "no_disponible"
  | "no_comparado";

export interface ComparacionCampo {
  campo: CampoId;
  etiqueta: string;
  original?: string | undefined;
  valores: Partial<Record<FuenteId, string>>;
  porFuente: Partial<Record<FuenteId, ResultadoCampo>>;
  resultado: ResultadoCampo;
  explicacion: string;
  sugerencia?: string | undefined;
}

export interface ResultadoReferencia {
  id: string;
  indice: number;
  original: string;
  demo: boolean;
  datos: DatosReferencia;
  consultas: ConsultaFuente[];
  comparacion: ComparacionCampo[];
  estado: Estado;
  explicacion: string;
  errorTecnico: boolean;
  fecha: string;
}

export const NOMBRE_FUENTE: Record<FuenteId, string> = {
  crossref: "Crossref",
  pubmed: "PubMed",
};

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  coincidente: "Datos coincidentes",
  discrepancia: "Discrepancias",
  pendiente: "Pendiente de revisión",
};

export const EXPLICACION_ESTADO: Record<Estado, string> = {
  coincidente:
    "Los datos bibliográficos comprobados coinciden con el registro localizado en la fuente consultada.",
  discrepancia:
    "Se ha localizado un registro bibliográfico, pero algunos de los datos introducidos no coinciden con la información disponible en la fuente consultada.",
  pendiente:
    "No se ha encontrado una coincidencia suficiente en las fuentes consultadas. Esto no significa que la referencia sea falsa o inexistente; se recomienda realizar una revisión manual.",
};

export const ETIQUETA_CAMPO: Record<CampoId, string> = {
  titulo: "Título",
  autores: "Autores",
  anio: "Año",
  revista: "Revista",
  volumen: "Volumen",
  numero: "Número",
  paginas: "Páginas",
  doi: "DOI",
  pmid: "PMID",
};

export const ETIQUETA_RESULTADO_CAMPO: Record<ResultadoCampo, string> = {
  coincide: "Coincide",
  discrepa: "Discrepancia",
  no_indicado: "No indicado en la referencia",
  no_disponible: "No disponible en la fuente",
  no_comparado: "No comprobado",
};
