# Remix of CitaClara Bibliográfica

Quiero crear desde cero una aplicación web funcional, moderna y profesional llamada **CitaClara**, diseñada como herramienta de apoyo para bibliotecas hospitalarias y profesionales encargados de revisar bibliografías de artículos científicos, informes y documentos de investigación.

No quiero una simple página visual ni una maqueta estática. Quiero un prototipo interactivo, intuitivo y lo más funcional posible, que permita introducir referencias bibliográficas, contrastarlas con fuentes académicas y mostrar de forma clara los posibles errores o discrepancias encontrados.

Toda la aplicación debe estar en español.

# 1. IDENTIDAD Y OBJETIVO DEL PROYECTO

**Nombre:** CitaClara.

**Subtítulo:** Herramienta de comprobación de referencias bibliográficas para bibliotecas hospitalarias.

**Frase principal:** «La confianza en la investigación empieza por verificar las fuentes».

**Público objetivo:**

- Personal de bibliotecas hospitalarias.
- Profesionales de documentación científica.
- Personal investigador.
- Profesionales que revisan artículos científicos, informes y publicaciones académicas.

**Necesidad que resuelve:**

La elaboración de documentos científicos con herramientas de inteligencia artificial puede dar lugar a referencias bibliográficas inventadas, datos incorrectos, DOI erróneos o citas cuyos metadatos no coinciden con la publicación original.

CitaClara pretende ayudar a detectar estos problemas mediante la comprobación de referencias en bases de datos académicas fiables, facilitando la revisión y reduciendo el trabajo manual de contraste.

**Objetivo principal:**

Comprobar la existencia y la coherencia de los datos bibliográficos de las referencias introducidas, identificando posibles discrepancias y facilitando su revisión.

IMPORTANTE: La aplicación debe distinguir siempre entre comprobar que una referencia existe y comprobar que el contenido científico de un documento está respaldado por esa referencia. Son cosas diferentes.

# 2. DISEÑO VISUAL E IDENTIDAD GRÁFICA

Quiero una estética profesional, elegante, limpia y relacionada con la investigación científica y el entorno sanitario.

Debe transmitir:

- Confianza.
- Rigor.
- Claridad.
- Profesionalidad.
- Seguridad.
- Facilidad de uso.

**Paleta de colores:**

- Azul petróleo: #123047. Color principal.
- Turquesa: #20A69A. Para acciones positivas y elementos destacados.
- Blanco roto: #F7FAF9. Fondo general.
- Azul grisáceo: #E8F0F3. Fondos secundarios y tarjetas.
- Coral suave: #E78B78. Para avisos y discrepancias.
- Gris oscuro: para textos principales.

Evitar colores excesivamente llamativos, degradados exagerados, sombras fuertes o una apariencia demasiado tecnológica.

**Logotipo:**

Crear un logotipo sencillo y reconocible que combine visualmente:

- Un documento o una hoja.
- Una marca de verificación.
- Algún detalle sutil relacionado con la salud o la investigación científica.

El nombre CitaClara debe aparecer claramente junto al logotipo.

**Tipografía:**
Utilizar una tipografía moderna, legible y profesional.

**Diseño general:**

- Interfaz limpia y ordenada.
- Buena separación entre secciones.
- Tarjetas con bordes suaves.
- Iconos sencillos y coherentes.
- Botones claramente identificables.
- Jerarquía visual bien definida.
- Diseño adaptable a ordenador, tablet y móvil.

Evitar una interfaz recargada. La información debe poder entenderse rápidamente, incluso por usuarios que no tengan conocimientos técnicos.

# 3. ESTRUCTURA PRINCIPAL DE LA APLICACIÓN

La aplicación debe tener una única pantalla principal de trabajo, organizada en secciones claramente diferenciadas.

## A. CABECERA

Incluir:

- Logotipo de CitaClara.
- Nombre de la herramienta.
- Subtítulo descriptivo.
- Una breve explicación del objetivo de la aplicación.

Incorporar un menú sencillo con estas opciones:

- Inicio.
- Comprobar referencias.
- Cómo funciona.

No crear apartados innecesarios que compliquen la navegación.

## B. PRESENTACIÓN Y EXPLICACIÓN

Mostrar un mensaje principal:

«Comprueba tus referencias bibliográficas y detecta posibles errores antes de publicar».

Debajo, incluir una explicación breve:

«CitaClara contrasta los datos bibliográficos con fuentes académicas como Crossref y PubMed para ayudarte a identificar referencias coincidentes, discrepancias y referencias que necesitan una revisión adicional».

Añadir una nota informativa:

«La comprobación bibliográfica no garantiza que el contenido científico de una cita respalde una afirmación concreta».

# 4. INTRODUCCIÓN DE REFERENCIAS

Esta debe ser una de las partes más importantes de la aplicación.

Crear una zona de entrada de referencias con un diseño claro y funcional.

Debe permitir:

**Opción 1. Introducir referencias manualmente**

Un cuadro de texto amplio donde el usuario pueda pegar una o varias referencias bibliográficas.

Debe admitir referencias en formatos habituales, por ejemplo:

- Vancouver.
- APA.
- Referencias con DOI.
- Referencias con PMID.
- Referencias bibliográficas en texto libre.

Permitir introducir varias referencias a la vez, preferiblemente una por línea o separadas por saltos de línea.

**Opción 2. Cargar un documento**

Incluir un botón para seleccionar un archivo.

Permitir seleccionar documentos PDF y DOCX, siempre que sea técnicamente viable.

Si se implementa esta funcionalidad:

- Extraer el texto del documento.
- Intentar identificar la sección de bibliografía.
- Extraer las referencias detectadas.
- Mostrar las referencias extraídas antes de iniciar la comprobación.
- Permitir al usuario corregir o eliminar referencias antes de continuar.

Si no se consigue extraer correctamente la bibliografía, mostrar un mensaje explicativo y permitir introducir las referencias manualmente.

No simular que se ha leído un documento si realmente no se ha podido procesar.

**Botones principales:**

- «Comprobar referencias».
- «Cargar ejemplo».
- «Limpiar».

El botón «Comprobar referencias» debe iniciar realmente el proceso de validación.

# 5. CONEXIÓN CON FUENTES ACADÉMICAS

La herramienta debe utilizar, siempre que sea técnicamente posible, fuentes académicas reales.

Incorporar estas dos fuentes principales:

**Crossref**

- Buscar referencias por DOI cuando esté disponible.
- Buscar por título cuando no exista DOI.
- Recuperar los metadatos bibliográficos disponibles.
- Consultar el registro original para contrastar la información.

**PubMed**

- Buscar referencias por PMID cuando esté disponible.
- Buscar por título y otros datos bibliográficos.
- Recuperar los metadatos disponibles de la publicación.
- Mostrar el enlace al registro encontrado.

Utilizar las API públicas correspondientes:

- Crossref REST API.
- NCBI E-utilities para PubMed.

No inventar resultados ni presentar datos ficticios como si procedieran de estas fuentes.

Cuando una consulta no pueda realizarse por un problema de conexión, límite de peticiones o error de la API, mostrarlo claramente.

Si una fuente no ofrece información suficiente, indicarlo.

**Importante:**

Crossref y PubMed no contienen necesariamente todas las publicaciones científicas. Por tanto, que una referencia no aparezca en estas fuentes no significa que sea falsa o inventada.

No realizar afirmaciones de certeza que los datos disponibles no permitan justificar.

# 6. COMPARACIÓN DE METADATOS

Una vez realizada la búsqueda, comparar los datos originales introducidos por el usuario con los datos recuperados de las fuentes académicas.

Comprobar, cuando estén disponibles:

- Título del artículo.
- Autores.
- Año de publicación.
- Nombre de la revista.
- Volumen.
- Número.
- Páginas.
- DOI.
- PMID.

Mostrar los resultados de manera visual y comprensible.

La comparación debe permitir identificar:

- Datos que coinciden.
- Datos que presentan discrepancias.
- Datos que no se han podido comprobar.
- Campos que no están disponibles en la fuente consultada.

Cuando exista una discrepancia, mostrar claramente:

1. El dato introducido por el usuario.
2. El dato recuperado de la fuente.
3. Una explicación breve de la diferencia.

Resaltar visualmente los campos discrepantes, pero sin exagerar el uso de colores de alerta.

No modificar automáticamente las referencias originales.

Si se propone una corrección, mostrarla como sugerencia y permitir que el usuario la revise.

# 7. CLASIFICACIÓN DE RESULTADOS

Utilizar únicamente estos tres estados principales:

**1. DATOS COINCIDENTES**

Se utiliza cuando se ha localizado un registro bibliográfico y los campos que se han podido comparar coinciden.

Mostrar un indicador positivo en color turquesa o verde suave.

Explicación:

«Los datos bibliográficos comprobados coinciden con el registro localizado en la fuente consultada».

No utilizar la palabra «Verificada», porque la coincidencia de metadatos no demuestra que la referencia respalde científicamente una afirmación.

**2. DISCREPANCIAS**

Se utiliza cuando se ha localizado un registro, pero uno o varios datos bibliográficos no coinciden.

Mostrar un indicador de aviso en color coral suave.

Explicación:

«Se ha localizado un registro bibliográfico, pero algunos de los datos introducidos no coinciden con la información disponible en la fuente consultada».

Mostrar los campos concretos que presentan diferencias.

**3. PENDIENTE DE REVISIÓN**

Se utiliza cuando no se ha podido localizar una coincidencia suficiente en las fuentes consultadas o no se dispone de información suficiente para comprobar la referencia.

Mostrar un indicador neutro, sin transmitir que la referencia es necesariamente falsa.

Explicación:

«No se ha encontrado una coincidencia suficiente en las fuentes consultadas. Esto no significa que la referencia sea falsa o inexistente; se recomienda realizar una revisión manual».

También utilizar este estado cuando las consultas no hayan podido completarse por problemas técnicos, indicando expresamente el motivo.

**MUY IMPORTANTE:**
No utilizar etiquetas como «Referencia falsa», «Referencia inventada» o «Referencia inexistente» cuando simplemente no se encuentre un resultado en Crossref o PubMed.

No establecer prioridades automáticas de riesgo alto, medio o bajo. No existe todavía un criterio suficientemente definido para justificar esa clasificación.

# 8. PANEL DE RESULTADOS

Después de comprobar las referencias, mostrar un panel de resultados con un resumen general.

Incluir cuatro indicadores:

- Total de referencias analizadas.
- Datos coincidentes.
- Discrepancias.
- Pendientes de revisión.

Los contadores deben actualizarse automáticamente según los resultados reales de la comprobación.

Debajo, mostrar una tabla con las siguientes columnas:

| Referencia | Título | Estado | Fuente consultada | Acción |
| ---------- | ------ | ------ | ----------------- | ------ |

La tabla debe ser clara, ordenada y fácil de leer.

En la columna «Acción» incluir un botón «Ver detalles».

Al pulsarlo, abrir una sección desplegable o una ventana de detalle donde se pueda consultar toda la información de la referencia.

# 9. FILTROS INTERACTIVOS

Incluir filtros para consultar los resultados según su estado:

- Todas.
- Datos coincidentes.
- Discrepancias.
- Pendientes de revisión.

Los filtros deben ser realmente funcionales.

Al seleccionar uno:

- Mostrar únicamente las referencias correspondientes.
- Actualizar la tabla.
- Mantener los contadores generales correctos.
- Permitir volver fácilmente a la vista completa.

Incluir también un buscador para localizar una referencia por título, autor o DOI, si es posible.

# 10. DETALLE INDIVIDUAL DE CADA REFERENCIA

Al seleccionar «Ver detalles», mostrar una ficha completa de la referencia.

Debe incluir:

**A. Datos originales**

Mostrar los datos introducidos por el usuario.

**B. Datos recuperados**

Mostrar los datos encontrados en Crossref o PubMed.

**C. Comparación**

Identificar los campos coincidentes y discrepantes.

**D. Fuentes consultadas**

Indicar claramente:

- Nombre de la fuente.
- Resultado de la búsqueda.
- Datos recuperados.
- Enlace directo al registro original, cuando exista.

**E. Explicación del resultado**

Incluir un mensaje sencillo que permita entender por qué la referencia ha recibido ese estado.

Por ejemplo:

«Se ha encontrado un registro con el mismo título y DOI, pero el año de publicación introducido no coincide con el registro localizado».

O:

«No se ha localizado una coincidencia suficiente en Crossref ni en PubMed. Se recomienda revisar manualmente la referencia».

# 11. EJEMPLOS DE DEMOSTRACIÓN

Incluir una funcionalidad llamada «Cargar ejemplo».

Su objetivo es que cualquier persona pueda probar la aplicación sin tener que preparar previamente una bibliografía.

Preparar un conjunto de referencias de demostración que permita visualizar los tres posibles estados:

- Una referencia cuyos metadatos coincidan.
- Una referencia con alguna discrepancia.
- Una referencia que no pueda localizarse.

Los ejemplos deben estar claramente identificados como demostrativos.

No presentar referencias inventadas como publicaciones reales ni atribuir a Crossref o PubMed resultados que no se hayan consultado.

Si se utilizan resultados simulados para enseñar el funcionamiento, indicar claramente que son datos de demostración.

La aplicación debe permitir borrar los ejemplos y realizar una comprobación nueva.

# 12. FUNCIONALIDADES ADICIONALES

Incluir, si es técnicamente viable:

- Botón para repetir una comprobación.
- Botón para limpiar los resultados.
- Posibilidad de introducir nuevas referencias sin recargar toda la página.
- Exportación de resultados a CSV.
- Opción para copiar el resumen de una referencia.
- Mensajes de carga mientras se consultan las fuentes.
- Mensajes de error comprensibles.
- Confirmación cuando una comprobación haya terminado.

Si se incluye exportación, los datos exportados deben corresponder exactamente con los resultados mostrados.

# 13. FIABILIDAD, TRANSPARENCIA Y LIMITACIONES

Este apartado es especialmente importante porque CitaClara se plantea como herramienta de apoyo para bibliotecas hospitalarias.

La aplicación debe respetar los siguientes principios:

1. No inventar referencias bibliográficas.
2. No inventar DOI, PMID, títulos, autores ni resultados de búsqueda.
3. No presentar datos simulados como resultados reales.
4. Indicar qué fuentes se han consultado.
5. Diferenciar claramente entre una búsqueda sin resultados y un error técnico.
6. No afirmar que una referencia es falsa únicamente porque no aparezca en las bases de datos consultadas.
7. No afirmar que una referencia respalda científicamente una afirmación por el mero hecho de que sus metadatos coincidan.
8. No modificar automáticamente las referencias originales.
9. Explicar las limitaciones de las fuentes utilizadas.
10. Facilitar la revisión humana cuando exista incertidumbre.

La herramienta debe presentarse como un sistema de apoyo a la revisión bibliográfica, no como un sustituto del criterio profesional.

**Privacidad:**

No solicitar datos personales de pacientes ni información clínica identificable.

No almacenar documentos o bibliografías de forma permanente sin necesidad y sin informar al usuario.

# 14. APARTADO «CÓMO FUNCIONA»

Incluir una sección sencilla que explique el proceso en cuatro pasos:

**Paso 1. Introduce tus referencias**

Pega una bibliografía o carga un documento compatible.

**Paso 2. Consulta las fuentes**

CitaClara busca coincidencias en Crossref y PubMed.

**Paso 3. Compara los metadatos**

La herramienta identifica coincidencias y posibles discrepancias entre los datos introducidos y los registros encontrados.

**Paso 4. Revisa los resultados**

Consulta los detalles, comprueba las fuentes originales y decide si es necesario corregir alguna referencia.

Añadir una nota final:

«CitaClara facilita la comprobación bibliográfica, pero la revisión y validación final de las referencias corresponde al profesional responsable».

# 15. REQUISITOS TÉCNICOS Y DE FUNCIONAMIENTO

Quiero que construyas una aplicación real, no solamente una representación visual.

Requisitos:

- Todos los botones deben funcionar.
- Los filtros deben ser interactivos.
- Los contadores deben actualizarse correctamente.
- Las referencias deben poder introducirse y procesarse.
- Las consultas a Crossref y PubMed deben realizarse realmente cuando sea posible.
- Los resultados deben mostrarse de acuerdo con los datos recuperados.
- La aplicación debe gestionar errores de conexión.
- Debe existir una distinción clara entre resultados reales y demostrativos.
- La interfaz debe funcionar correctamente en ordenador, tablet y móvil.
- Evitar errores en la navegación.
- Evitar elementos decorativos que parezcan botones pero no hagan nada.

Si alguna funcionalidad no puede implementarse de forma fiable, no simular que está operativa. Es preferible mostrar una limitación clara y ofrecer una alternativa funcional.

# 16. RESULTADO FINAL ESPERADO

Quiero conseguir un prototipo que parezca una herramienta profesional que podría presentarse a una biblioteca hospitalaria como primera versión de un producto digital.

Debe ser visualmente atractivo, intuitivo, coherente con su público objetivo y, sobre todo, demostrar claramente su utilidad.

La experiencia de usuario debe ser sencilla:

1. El usuario entra en CitaClara.
2. Introduce varias referencias bibliográficas.
3. Pulsa «Comprobar referencias».
4. La aplicación consulta las fuentes académicas.
5. Se muestran los resultados generales.
6. El usuario puede filtrar los resultados.
7. Puede abrir cada referencia y consultar las diferencias.
8. Puede acceder a las fuentes originales para realizar una revisión adicional.

**PRIORIDADES DE DESARROLLO:**

Si tienes que priorizar el trabajo, sigue este orden:

1. Que la aplicación funcione correctamente.
2. Que la comprobación bibliográfica sea transparente y fiable.
3. Que la comparación de metadatos sea clara.
4. Que los tres estados estén correctamente implementados.
5. Que los filtros y contadores funcionen.
6. Que el diseño sea profesional y coherente.
7. Que las funcionalidades complementarias estén disponibles.

No sacrifiques la fiabilidad por conseguir una apariencia más espectacular.

Antes de finalizar, revisa el funcionamiento de toda la aplicación y comprueba que no haya botones sin acción, filtros incorrectos, contadores que no coincidan con los resultados o información ficticia presentada como real.

El resultado debe ser una primera versión sólida, funcional y presentable de **CitaClara**, adecuada para demostrar el valor de la herramienta en el contexto de nuestro proyecto académico.

## Desarrollo

Requisitos: Node.js 22+ (o Bun) y acceso a las API públicas de Crossref y NCBI.

```sh
git clone git@github.com:FCD-Grupo5-CitaClara/prototype.git
cd prototype
bun install        # o: npm install
bun run dev        # servidor de desarrollo de Vite
bun run test       # pruebas unitarias con Vitest
bun run build      # compilación y prerenderizado estático
```

## Despliegue

El sitio se publica en GitHub Pages mediante GitHub Actions (`.github/workflows/deploy.yml`) en cada push a `main`. La compilación es estática: todas las rutas se prerenderizan y se suben como artefacto de Pages. El prefijo de ruta del repositorio se toma de `BASE_PATH`.
