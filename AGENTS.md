# AGENTS.md

## CitaClara architecture

- Reference checking runs in the browser: `src/lib/citaclara/sources.ts` calls the public Crossref REST API and NCBI E-utilities directly (both allow CORS). Why: no user text or document is stored or proxied through our server.
- Keep parsing, comparison and classification as pure functions in `src/lib/citaclara/` (`parse.ts`, `compare.ts`), with UI in `src/components/citaclara/`. Why: the status rules are unit-tested in `citaclara.test.ts` without network access.
- PDF/DOCX readers (`pdfjs-dist`, `mammoth`) are loaded only through dynamic `import()` inside `documento.ts`. Why: they are browser-only and must never be evaluated during SSR.
- NCBI requests go through the serialized queue in `sources.ts`. Why: the keyless limit is 3 requests per second.
- The checker state lives in `CheckerProvider` (mounted in `src/routes/__root.tsx`) so results survive navigation between Inicio, Comprobador and Cómo funciona.
- The app is prerendered as static pages (`prerender` in `vite.config.ts`) and published on GitHub Pages by `.github/workflows/deploy.yml`. Assets and the router use the repository base path from `BASE_PATH`.
