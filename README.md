# Emerald · Viz Folders

**App:** <https://dotstefano.github.io/Emerald/>

Emerald muestra una carpeta como un árbol jerárquico. Si haces clic en una carpeta, se abre una viñeta con su contenido; si haces clic en un archivo, se abre en un panel lateral. Puede leer una carpeta de Google Drive o una carpeta del computador.

Es un solo archivo (`index.html`), sin servidor propio: los archivos viajan de Google, o de tu disco, directo al navegador.

## Qué puede hacer

**Ver**
- Markdown, con los enlaces internos de Obsidian (`[[nota]]`)
- **PDF**: miniaturas, búsqueda de texto, zoom (Ctrl/⌘ + rueda), texto seleccionable y salto a página
- **Imágenes**: zoom con la rueda, arrastrar para mover, rotar, tamaño real 1:1, pantalla completa y galería de la carpeta (← →)
- Excel y CSV
- **R Markdown y Quarto** (`.Rmd`, `.qmd`): cabecera con título, autor y fecha; cada chunk en su propio bloque con nombre, opciones (`echo=FALSE`, `eval=FALSE`…), número de líneas, botón de copiar y plegar. El R en línea (`` `r …` ``) se marca aparte.
- **Scripts de R**: se dividen en bloques según las secciones de RStudio (`# Título ----`) o `# %%`
- **Sweave** (`.Rnw`): el LaTeX se muestra como documento (secciones, negritas, listas, `\Sexpr{}`) y cada chunk `<<>>= … @` en su tarjeta de R; un botón cambia a la fuente LaTeX.
- **BibTeX** (`.bib`): tabla de referencias con autores, año, título, revista y enlace al DOI; se busca y se ordena por columna, y clic en la clave copia `\cite{…}`.
- **Notebooks de Jupyter** (`.ipynb`): celdas de texto y de código con sus salidas (texto, tablas, gráficos).
- **HTML de knitr o Quarto**: la página se ve tal cual, aislada de Emerald, con un botón para ver el código.
- Código (R, Python, LaTeX, JSON…) con colores de sintaxis
- **Temas de código**: botón **Tema** en el panel del archivo (GitHub, Atom One, Monokai, Nord, Dracula, Solarized, Tokyo Night…). Se recuerda en ese navegador.
- Google Docs, Sheets y Slides, como texto o tabla

**Escribir** (solo en Google Drive)
- Editar notas y scripts; se guarda con Ctrl/⌘+S
- Crear carpetas y archivos de cualquier tipo (`.md`, `.R`, `.csv`…)
- Mover archivos y carpetas arrastrándolos a otra carpeta
- Subir archivos
- Renombrar
- Mover a la papelera. Nunca borra de forma definitiva: lo eliminado se recupera desde Drive durante 30 días.

**Organizar**
- **Filtro** arriba a la izquierda del diagrama: por nombre o por `#etiqueta`. Muestra solo las carpetas que coinciden y el camino hasta ellas.
- **Tronco**: al abrir una carpeta o un archivo se resalta el camino desde la raíz y el resto se atenúa.
- **Personalizar** (botón de paleta en la viñeta): emoji, color de la rama, etiquetas y grupo.
- **Grupos**: las carpetas hermanas con el mismo grupo se dibujan juntas, dentro de un recuadro con su nombre.
- **Favoritos**: estrella en la viñeta; aparecen en **Buscar** (Ctrl K) con el cuadro vacío.
- **Botones +** al pasar el ratón sobre una tarjeta: el de abajo crea una subcarpeta, el de la derecha una carpeta al mismo nivel.
- **Orden manual**: arrastra las filas de la viñeta para ordenarlas.
- **Vista rápida**: al pasar el ratón sobre un archivo aparece una previsualización: imagen, primera página del PDF, Markdown, código, CSV, Excel o Docs/Sheets de Google. Se activa o desactiva en el menú **⋯** → Apariencia.
- **Notas adhesivas**: doble clic en el lienzo, o el botón de nota abajo a la derecha. Se arrastran por la franja superior, se redimensionan desde la esquina y cambian de color.
- **Color del lienzo**: botón de paleta abajo a la derecha, con rueda de color RGB (también para el color de las notas y de las carpetas).

**Carga instantánea**: Emerald guarda en el navegador una copia de la estructura de carpetas (solo nombres y metadatos, no el contenido de los archivos). Al abrir la app el diagrama aparece al momento, con un punto ámbar y «copia de HH:MM»; **Actualizar** trae los cambios de Drive.

La personalización se guarda en `.emerald.json` dentro de la carpeta raíz de Drive, así que se ve igual en cualquier PC. Con una carpeta local se guarda en el navegador.

La carpeta local se puede ver y personalizar, pero no modificar.

## Uso

| Acción | Cómo |
|---|---|
| Conectar Drive | **Conectar Google Drive**. Abre la carpeta *Doctorado* si encuentra una sola con ese nombre; si no, te deja buscarla. La carpeta queda guardada en ese navegador. |
| Abrir una carpeta del computador | **Carpeta local**, o el ícono del portátil arriba a la derecha |
| Cambiar de carpeta de Drive | Doble clic en el nombre de la carpeta, arriba a la derecha |
| Recargar desde Drive | **Actualizar** |
| Tema claro u oscuro | Menú **⋯** → Apariencia: **Automático** (sigue al sistema), **Claro** u **Oscuro**. Se recuerda en ese navegador. |
| Buscar en todo | **Buscar** en la cabecera, Ctrl K (⌘K en Mac) o `/`. Encuentra carpetas, archivos, `#etiquetas` y notas adhesivas; ↑ ↓ para moverse, ↵ para abrir. Vacía, muestra los próximos plazos y los favoritos. |
| Fecha límite | En **Personalizar**: fecha y qué vence. La tarjeta muestra la cuenta atrás: ámbar a 14 días, roja a 3 días o vencida. |
| Lista de archivos | Botón de lista arriba a la izquierda del lienzo: abre una viñeta flotante con el árbol de archivos; se puede ampliar o cerrar |
| Centrar | Botón de mira abajo a la derecha: centra la carpeta seleccionada |
| Minimapa | Abajo a la izquierda: todo el árbol en pequeño, con un recuadro que marca lo que estás viendo. Clic o arrastrar para moverte; rueda para hacer zoom. Se oculta con el botón de mapa. |
| Ver qué hay en una carpeta | Clic en su tarjeta: se abre la viñeta |
| Desplegar una carpeta en el árbol | Doble clic en la tarjeta, o en la flecha de la tarjeta |
| Moverse por el diagrama | Arrastrar con el ratón y usar la rueda; zoom y encuadre abajo a la derecha |
| Acciones de carpeta | Botones de la viñeta: nueva carpeta, nuevo archivo, subir, renombrar, papelera |
| Filtrar | Escribe en **Filtrar carpetas**; `#etiqueta` busca por etiqueta. Esc lo borra. |
| Ícono, color, etiquetas, grupo | Botón de paleta en la viñeta |
| Favoritos | Estrella en la viñeta; aparecen en **Buscar** con el cuadro vacío |
| Unir una nota a una carpeta | Botón de cadena en la franja superior de la nota, luego clic en la carpeta. Se dibuja una línea discontinua y la nota aparece en la viñeta de la carpeta. El mismo botón permite ir a la carpeta, cambiarla o separarla. |
| Nota adhesiva | Doble clic en el lienzo vacío, o botón de nota abajo a la derecha |
| Color del lienzo | Botón de paleta abajo a la derecha |
| Ordenar o mover | Arrastra una fila: sobre otra fila la reordena, sobre una carpeta la mueve |
| Ver un archivo a pantalla completa | Botón de ampliar, junto a la X del panel |
| Acciones de archivo | Botones del panel: **Editar**, renombrar, papelera, **Drive** (abrir en Google Drive) |
| Enlace directo | Botón de cadena en el panel del archivo o en la viñeta de la carpeta. Copia un enlace (`…#f=carpeta/archivo` o `#d=carpeta`) que abre Emerald justo ahí |
| Recientes | **Buscar** con el cuadro vacío: los últimos archivos abiertos o editados |
| Estado de una carpeta | En **Personalizar**: Borrador, En revisión, Enviado, Aceptado o Rechazado. Se ve en la tarjeta; para filtrar, escribe `@enviado` (o `estado:revision`) |
| Diseño del diagrama | Menú **⋯** de la cabecera: árbol vertical o de izquierda a derecha. Se recuerda en este navegador |
| Exportar el diagrama | Menú **⋯** → **Imagen PNG** o **SVG** (el SVG se edita en Illustrator o Inkscape) |
| Subir arrastrando | Suelta archivos del escritorio sobre una tarjeta de carpeta o una fila de la viñeta |
| Historial de versiones | Botón de reloj en el panel del archivo: quién lo modificó y cuándo; las versiones anteriores de archivos subidos se pueden descargar |
| Papelera | Menú **⋯** → **Papelera**: lo que borraste de esta carpeta en Drive, con **Restaurar** |
| Novedades | Botón verde **N novedades** en la cabecera, si otras personas cambiaron archivos desde tu última visita. Los archivos nuevos llevan un punto verde en el diagrama. **Marcar todo como visto** lo vacía |
| Tablero por estado | Menú **⋯** → **Tablero por estado**: columnas Sin estado / Borrador / En revisión / Enviado / Aceptado / Rechazado. Arrastra una carpeta para cambiar su estado; clic para ir a ella |
| Ver resultado | En un `.Rmd`, `.qmd`, `.Rnw`, `.tex` o `.ipynb`, si en la misma carpeta hay un `.html`, `.pdf` o `.docx` con el mismo nombre, el botón **Ver resultado** lo abre |
| Teclado en el diagrama | Flechas: moverse entre carpetas · Enter: abrir la viñeta · Espacio: desplegar o plegar · Esc: cerrar |
| Desplegar o plegar todo | Menú **⋯** → **Desplegar un nivel más** / **Plegar todo** |

Docs, Sheets y Slides se editan en Google Drive.

## Privacidad

- El repositorio solo contiene el código. Tus archivos siguen en tu Drive o en tu disco, con los mismos permisos de siempre.
- La app de Google está en modo **Prueba**: solo pueden conectar su Drive las cuentas que agregaste como usuarios de prueba.
- El permiso de acceso de Google queda guardado en la pestaña hasta que la cierras, o como máximo durante una hora. En un PC compartido, cierra la pestaña al terminar.
- Google puede mostrar el aviso «Google no verificó esta app». Pulsa **Continuar**: la app es tuya.

## Configuración de Google (ya hecha)

`index.html` ya trae el ID de cliente de este proyecto. Para montar tu propia copia:

1. En <https://console.cloud.google.com>, crea un proyecto.
2. Entra en **APIs y servicios › Biblioteca** y habilita **Google Drive API**.
3. En **Google Auth Platform**:
   - **Branding:** nombre de la app y tu correo.
   - **Audience:** *External*, en modo **Testing**. Agrega tu Gmail en *Test users*.
4. En **Clients › Create client**:
   - Tipo: **Web application**.
   - **Authorized JavaScript origins:** `https://<tu-usuario>.github.io` y `http://localhost:8000`.
5. Copia el **Client ID**. Luego, en `index.html`, reemplaza el valor de `const CLIENT_ID = '…';` por el tuyo.
6. En GitHub, entra en **Settings › Pages › Deploy from a branch** y elige `main` y `/ (root)`.

El ID de cliente no es secreto: puede estar en un repositorio público.

El permiso completo de Drive (`auth/drive`) es «restringido». Para que cualquier persona pueda usar la app, habría que pasarla a *Production*, y Google exigiría una verificación con auditoría de seguridad. Para uso personal, el modo Testing es suficiente.

## Probar en local

```bash
cd carpeta-de-emerald
python3 -m http.server 8000
# abre http://localhost:8000
```

Si abres `index.html` con doble clic (`file://`), Google bloquea el inicio de sesión.

## Estructura del código

```
index.html          la página: cabecera, lienzo y paneles
css/emerald.css     todos los estilos
js/core.js          utilidades, íconos, carga de carpetas y apertura de archivos
js/viewers.js       chunks de R, temas de código, PDF e imágenes
js/diagram.js       el diagrama y la personalización de carpetas
js/canvas.js        viñeta, notas, vista rápida, plazos, búsqueda, minimapa
js/drive.js         lectura y escritura en Google Drive, copia local
js/features.js      diseños, exportar, enlaces, recientes, estados, BibTeX, notebooks, historial, papelera
js/extras.js        Sweave, ver resultado, novedades, tablero, teclado, menú ⋯
js/init.js          arranque (va al final)
```

Los scripts se cargan en ese orden y comparten variables globales. Al cambiar un archivo, sube el número `?v=` en `index.html` para que los navegadores no usen la versión vieja.
