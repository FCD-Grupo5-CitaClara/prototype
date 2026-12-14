/** Referencias de demostración. Los resultados se obtienen consultando realmente las fuentes. */
export const EJEMPLOS: { texto: string; nota: string }[] = [
  {
    texto:
      "Page MJ, McKenzie JE, Bossuyt PM, Boutron I, Hoffmann TC, Mulrow CD, et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ. 2021;372:n71. doi:10.1136/bmj.n71",
    nota: "Referencia real, introducida sin alteraciones.",
  },
  {
    texto:
      "Moher D, Liberati A, Tetzlaff J, Altman DG. Preferred reporting items for systematic reviews and meta-analyses: the PRISMA statement. PLoS Med. 2011;6(7):e1000097. doi:10.1371/journal.pmed.1000097",
    nota: "Referencia real en la que se ha alterado el año a propósito para la demostración.",
  },
  {
    texto:
      "Ejemplo A, Demostración B. Referencia ficticia creada por CitaClara para mostrar el estado pendiente de revisión en una biblioteca hospitalaria imaginaria. Rev Ficticia Demostr. 2023;12(3):45-52.",
    nota: "Referencia ficticia creada para la demostración; no corresponde a ninguna publicación.",
  },
];

export const TEXTO_EJEMPLO = EJEMPLOS.map((e) => e.texto).join("\n");

export function esEjemplo(texto: string): boolean {
  return EJEMPLOS.some((e) => e.texto === texto.trim());
}
