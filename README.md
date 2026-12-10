# Emerald

**App:** <https://dotstefano.github.io/Emerald/>

Emerald muestra una carpeta como un árbol jerárquico. Si haces clic en una carpeta, se abre una viñeta con su contenido; si haces clic en un archivo, se abre en un panel lateral. Puede leer una carpeta de Google Drive o una carpeta del computador.

Es un solo archivo (`index.html`), sin servidor propio: los archivos viajan de Google, o de tu disco, directo al navegador.

## Qué puede hacer

**Ver**
- Markdown, con los enlaces internos de Obsidian (`[[nota]]`)
- **PDF**: miniaturas, búsqueda de texto, zoom (Ctrl/⌘ + rueda), texto seleccionable y salto a página
- **Imágenes**: zoom con la rueda, arrastrar para mover, rotar, tamaño real 1:1, pantalla completa y galería de la carpeta (← →)
- Excel y CSV
- Código (R, Python, LaTeX, JSON…) con colores de sintaxis
- Google Docs, Sheets y Slides, como texto o tabla

**Escribir** (solo en Google Drive)
- Editar notas y scripts; se guarda con Ctrl/⌘+S
- Crear carpetas y notas `.md`
- Subir archivos
- Renombrar
- Mover a la papelera. Nunca borra de forma definitiva: lo eliminado se recupera desde Drive durante 30 días.

La carpeta local se puede ver, pero no modificar.

## Uso

| Acción | Cómo |
|---|---|
| Conectar Drive | **Conectar Google Drive**. Abre la carpeta *Doctorado* si encuentra una sola con ese nombre; si no, te deja buscarla. La carpeta queda guardada en ese navegador. |
| Abrir una carpeta del computador | **Carpeta local**, o el ícono del portátil arriba a la derecha |
| Cambiar de carpeta de Drive | Doble clic en el nombre de la carpeta, arriba a la derecha |
| Recargar desde Drive | **Actualizar** |
| Cambiar de vista | **Diagrama** (árbol visual) o **Lista** (barra lateral) |
| Ver qué hay en una carpeta | Clic en su tarjeta: se abre la viñeta |
| Desplegar una carpeta en el árbol | Doble clic en la tarjeta, o en la flecha de la tarjeta |
| Moverse por el diagrama | Arrastrar con el ratón y usar la rueda; zoom y encuadre abajo a la derecha |
| Acciones de carpeta | Botones de la viñeta: nueva carpeta, nueva nota, subir, renombrar, papelera |
| Ver un archivo a pantalla completa | Botón de ampliar, junto a la X del panel |
| Acciones de archivo | Botones del panel: **Editar**, renombrar, papelera, **Drive** (abrir en Google Drive) |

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
