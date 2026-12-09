# Emerald

Explorador de carpetas en forma de árbol jerárquico. Al hacer clic en una carpeta se abre una viñeta con su contenido, y al hacer clic en un archivo se muestra en un panel lateral.

Tipos de archivo que se pueden ver:
- Markdown, con los enlaces de Obsidian
- Imágenes, PDF, Excel, CSV y código
- Google Docs, Sheets y Slides

Hay dos fuentes de datos:
- **📁 Carpeta local.** Eliges una carpeta del computador. Funciona sin configurar nada, también con la carpeta que sincroniza Google Drive para escritorio.
- **☁️ Google Drive.** Lee tu carpeta de Drive directamente, desde cualquier PC. Requiere configurar Google una vez (ver abajo).

Los archivos se leen en el navegador: van directo de Google, o de tu disco, a tu pantalla, sin pasar por ningún otro servidor. En Google Drive puede **leer y escribir**:
- editar notas y scripts
- crear carpetas y notas
- subir archivos
- renombrar
- mover a la papelera (nunca borra para siempre)

La carpeta local se puede ver, pero no modificar.

---

## 1. Publicar en GitHub Pages

1. Crea un repositorio, por ejemplo `Emerald`, y sube `index.html` y este README.
2. En el repositorio, ve a **Settings › Pages › Source: Deploy from a branch**, elige `main` y `/ (root)`.
3. Unos minutos después la app queda en `https://dotstefano.github.io/Emerald/`.

Con esto ya funciona el modo **Carpeta local**.

## 2. Conectar Google Drive (una sola vez, unos 10 minutos)

1. Entra a <https://console.cloud.google.com> y crea un proyecto, por ejemplo *Visor doctorado*.
2. Ve a **APIs y servicios › Biblioteca**, busca **Google Drive API** y pulsa **Habilitar**.
3. Ve a **Google Auth Platform** (o *Pantalla de consentimiento de OAuth*) y configúrala así:
   - **Branding:** nombre de la app y tu correo.
   - **Público (Audience):** *Externo*. Déjala en modo **Prueba (Testing)** y agrega tu Gmail en *Usuarios de prueba*.
   - **Acceso a datos:** agrega el permiso `https://www.googleapis.com/auth/drive` (ver, editar, crear y mover archivos a la papelera).
4. Ve a **Clientes › Crear cliente**:
   - Tipo: **Aplicación web**.
   - **Orígenes de JavaScript autorizados:** `https://dotstefano.github.io`. Si quieres probarla en tu PC, agrega también `http://localhost:8000`.
   - Copia el **ID de cliente**. Termina en `.apps.googleusercontent.com`.
5. En `index.html`, busca `const CLIENT_ID = '';`, pega el ID entre las comillas y sube el cambio a GitHub.

El ID de cliente no es secreto: puede estar en un repositorio público.

### Sobre el modo «Prueba»

- Solo las cuentas que agregues como usuarios de prueba pueden conectar su Drive. Para uso personal es lo ideal.
- La primera vez Google muestra el aviso «Google no verificó esta app». Pulsa **Continuar**: la app es tuya.
- Si más adelante quieres que cualquier persona conecte su propio Drive, hay que pasar la app a *Producción*. El permiso completo de Drive es «restringido», así que Google exige una verificación con auditoría de seguridad. Para uso personal no hace falta.

## 3. Uso

- **☁️ Google Drive.**
  - La primera vez abre la ventana de Google para dar permiso.
  - Luego abre tu carpeta *Doctorado* (si hay una sola con ese nombre) o te deja buscarla.
  - La carpeta elegida queda guardada en ese navegador.
- **Cambiar de carpeta:** doble clic en el nombre de la carpeta, arriba.
- **🗂️ Diagrama / 🌳 Lista:** cambian entre el árbol visual y la barra lateral clásica.
- **Clic en una carpeta:** abre la viñeta con su contenido. **▾** o doble clic la despliega en el árbol.
- **Clic en un archivo:** lo abre en el panel lateral, con el botón «Abrir en Drive ↗».
- **Escritura (solo Drive):**
  - En la viñeta de una carpeta: **＋ Carpeta**, **＋ Nota** (.md), **⬆ Subir**, **Aa** (renombrar) y **🗑** (papelera).
  - En el panel de un archivo: **✏️ Editar** (Markdown, R, Python, CSV, JSON, LaTeX…; guardas con Ctrl/⌘+S), **Aa** y **🗑**.
  - Lo que va a la papelera se recupera desde Drive durante 30 días.
  - Docs, Sheets y Slides se ven como texto y se editan en Drive.

## Para probarla en tu PC antes de subirla

```bash
cd carpeta-del-visor
python3 -m http.server 8000
# abre http://localhost:8000
```
