import { CircleAlert, CircleCheck, CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ETIQUETA_ESTADO, type Estado } from "@/lib/citaclara/types";

export const ESTILO_ESTADO: Record<Estado, { clase: string; barra: string; Icono: typeof CircleCheck }> = {
  coincidente: {
    clase: "border-teal/40 bg-teal-soft text-teal-strong",
    barra: "bg-teal",
    Icono: CircleCheck,
  },
  discrepancia: {
    clase: "border-coral/50 bg-coral-soft text-coral-strong",
    barra: "bg-coral",
    Icono: CircleAlert,
  },
  pendiente: {
    clase: "border-border bg-neutral-soft text-neutral-strong",
    barra: "bg-muted-foreground/50",
    Icono: CircleHelp,
  },
};

export function StatusBadge({ estado, className }: { estado: Estado; className?: string }) {
  const { clase, Icono } = ESTILO_ESTADO[estado];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium",
        clase,
        className,
      )}
    >
      <Icono className="size-3.5" aria-hidden />
      {ETIQUETA_ESTADO[estado]}
    </span>
  );
}
