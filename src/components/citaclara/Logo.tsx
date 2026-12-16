import logo from "@/assets/citaclara-logo.png";
import { cn } from "@/lib/utils";

/** Logotipo de CitaClara: se muestra tal cual, sin recortar ni deformar. */
export function LogoImagen({ className }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="Logotipo de CitaClara"
      width={118}
      height={119}
      className={cn("aspect-[118/119] shrink-0 object-contain", className)}
    />
  );
}

export function Logo() {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <LogoImagen className="h-11 w-auto sm:h-12" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="font-serif text-xl font-semibold tracking-tight text-primary">
          Cita<span className="text-teal-strong">Clara</span>
        </span>
        <span className="hidden truncate text-xs text-muted-foreground xl:block">
          Comprobación de referencias bibliográficas
        </span>
      </span>
    </span>
  );
}
