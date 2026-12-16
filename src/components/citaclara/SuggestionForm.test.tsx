import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { SuggestionForm } from "./SuggestionForm";

const CLAVE = "citaclara:sugerencias:v1";

describe("formulario de sugerencias", () => {
  beforeEach(() => window.localStorage.clear());

  it("no envía un formulario vacío y muestra los errores", () => {
    render(<SuggestionForm />);

    fireEvent.click(screen.getByRole("button", { name: /enviar sugerencia/i }));

    expect(
      screen.getByText("Selecciona un tipo de comentario."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Escribe tu sugerencia, experiencia o problema detectado.",
      ),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(CLAVE)).toBeNull();
  });

  it("guarda la sugerencia en el almacenamiento local del navegador", () => {
    render(<SuggestionForm />);

    fireEvent.change(screen.getByLabelText("Tipo de comentario"), {
      target: { value: "sugerencia" },
    });
    fireEvent.change(screen.getByLabelText("Cuéntanos tu experiencia"), {
      target: { value: "Mejorar los filtros de resultados." },
    });
    fireEvent.click(screen.getByRole("button", { name: "5 estrellas" }));
    fireEvent.click(screen.getByRole("button", { name: /enviar sugerencia/i }));

    const guardadas = JSON.parse(
      window.localStorage.getItem(CLAVE) ?? "[]",
    ) as unknown[];
    expect(guardadas).toHaveLength(1);
    expect(guardadas[0]).toMatchObject({
      tipo: "sugerencia",
      mensaje: "Mejorar los filtros de resultados.",
      valoracion: 5,
    });
    expect(
      screen.getByText(/se ha guardado en este navegador/i),
    ).toBeInTheDocument();
  });
});
