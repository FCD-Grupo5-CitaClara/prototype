import {
  ClipboardList,
  Database,
  ListChecks,
  ScanSearch,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Estado } from "@/lib/citaclara/types";
import { StatusBadge } from "./StatusBadge";

const PASOS = [
  {
    Icono: ClipboardList,
    titulo: "Introduce tus referencias",
    texto:
      "Pega una bibliografía o carga un documento compatible (PDF o DOCX).",
  },
  {
    Icono: Database,
    titulo: "Consulta las fuentes",
    texto: "CitaClara busca coincidencias en Crossref y PubMed.",
  },
  {
    Icono: ListChecks,
    titulo: "Compara los metadatos",
    texto:
      "Identificamos coincidencias y posibles discrepancias entre los datos introducidos y los registros encontrados.",
    estados: true,
  },
  {
    Icono: ScanSearch,
    titulo: "Revisa los resultados",
    texto:
      "Consulta los detalles, comprueba las fuentes originales y decide si es necesario corregir alguna referencia.",
  },
];

const ESTADOS: Estado[] = ["coincidente", "discrepancia", "pendiente"];

export function HowItWorks() {
  return (
    <div className="space-y-8">
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PASOS.map((p, i) => (
          <li
            key={p.titulo}
            className="relative rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-xl bg-teal-soft text-teal-strong">
                <p.Icono className="size-6" aria-hidden />
              </span>
              <span
                className="font-serif text-4xl font-semibold text-border"
                aria-hidden
              >
                {i + 1}
              </span>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-teal-strong">
              Paso {i + 1}
            </p>
            <h2 className="mt-1 text-lg font-semibold">{p.titulo}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {p.texto}
            </p>
            {p.estados && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {ESTADOS.map((e) => (
                  <li key={e}>
                    <StatusBadge estado={e} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>

      <Accordion
        type="multiple"
        className="rounded-2xl border border-border bg-card px-5 shadow-soft"
      >
        <AccordionItem value="limites">
          <AccordionTrigger className="text-base text-primary">
            <span className="flex items-center gap-2.5">
              <TriangleAlert className="size-4 text-coral-strong" aria-hidden />{" "}
              Limitaciones
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-foreground">
              <li>
                Comprobar que una referencia existe no es comprobar que respalda
                una afirmación.
              </li>
              <li>
                Crossref y PubMed no recogen todas las publicaciones: no
                localizar una referencia no significa que sea falsa.
              </li>
              <li>
                Los campos se identifican automáticamente; en formatos poco
                habituales pueden quedar incompletos.
              </li>
              <li>
                Si una fuente no responde, se indica como problema técnico, no
                como búsqueda sin resultados.
              </li>
            </ul>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="privacidad" className="border-b-0">
          <AccordionTrigger className="text-base text-primary">
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 text-teal-strong" aria-hidden />{" "}
              Privacidad
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-foreground">
              <li>
                No se guardan referencias ni documentos: se borran al cerrar o
                recargar la página.
              </li>
              <li>
                El texto de cada referencia se envía como consulta a Crossref y
                PubMed. Los documentos cargados se leen en tu navegador y no se
                envían.
              </li>
              <li>
                No introduzcas datos de pacientes ni información clínica
                identificable.
              </li>
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <p className="rounded-2xl border-l-4 border-teal bg-secondary p-5 text-sm leading-relaxed text-foreground sm:text-base">
        CitaClara facilita la comprobación bibliográfica, pero la revisión y
        validación final de las referencias corresponde al profesional
        responsable.
      </p>
    </div>
  );
}
