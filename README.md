# Emerald · Viz Folders

**App:** <https://dotstefano.github.io/Emerald/>

Emerald shows a folder as a hierarchical tree. Click a folder to open a popover with its contents; click a file to open it in a side panel. It reads a Google Drive folder or a folder on your computer.

It is a static site with no server of its own: files travel from Google, or from your disk, straight to the browser.

## What it can do

**View**
- Markdown, with Obsidian internal links (`[[note]]`)
- **PDF**: thumbnails, text search, zoom (Ctrl/⌘ + wheel), selectable text and jump to page
- **Images**: wheel zoom, drag to pan, rotate, 1:1 actual size, full screen and a gallery of the folder (← →)
- Excel and CSV
- **R Markdown and Quarto** (`.Rmd`, `.qmd`): header with title, author and date; each chunk in its own block with its name, options (`echo=FALSE`, `eval=FALSE`…), line count, copy and fold buttons. Inline R (`` `r …` ``) is highlighted.
- **R scripts**: split into blocks by RStudio sections (`# Title ----`) or `# %%`
- **Sweave** (`.Rnw`): the LaTeX is shown as a document (sections, bold, lists, `\Sexpr{}`) and each `<<>>= … @` chunk as an R card; a button switches to the LaTeX source.
- **BibTeX** (`.bib`): reference table with authors, year, title, journal and DOI link; searchable and sortable by column, and clicking a key copies `\cite{…}`.
- **Jupyter notebooks** (`.ipynb`): text and code cells with their outputs (text, tables, plots).
- **knitr or Quarto HTML**: the page is shown as is, sandboxed from Emerald, with a button to see the code.
- Code (R, Python, LaTeX, JSON…) with syntax highlighting
- **Code themes**: **Theme** button in the file panel (GitHub, Atom One, Monokai, Nord, Dracula, Solarized, Tokyo Night…). Remembered in that browser.
- Google Docs, Sheets and Slides, as text or a table

**Write** (Google Drive only)
- Edit notes and scripts; save with Ctrl/⌘+S
- Create folders and files of any type (`.md`, `.R`, `.csv`…)
- Move files and folders by dragging them onto another folder
- Upload files
- Rename
- Move to trash. Nothing is ever deleted for good: trashed items can be restored from Drive for 30 days.

**Organize**
- **Filter** at the top left of the diagram: by name or `#tag`. Shows only the matching folders and the path to them.
- **Trunk**: opening a folder or file highlights the path from the root and dims the rest.
- **Customize** (palette button in the popover): emoji, branch color, tags and group.
- **Groups**: sibling folders in the same group are drawn together, inside a labelled box.
- **Favorites**: star in the popover; they appear in **Search** (Ctrl K) when the box is empty.
- **+ buttons** when hovering over a card: the bottom one creates a subfolder, the right one a folder at the same level.
- **Manual order**: drag rows in the popover to reorder them.
- **Quick look**: hovering over a file shows a preview: image, first PDF page, Markdown, code, CSV, Excel or Google Docs/Sheets. Toggle it in the **⋯** menu → Appearance.
- **Sticky notes**: double-click the canvas, or the note button at the bottom right. Drag them by the top strip, resize from the corner, and change their color.
- **Canvas color**: palette button at the bottom right, with an RGB color wheel (also used for note and folder colors).

**Instant load**: Emerald keeps a copy of the folder structure in the browser (names and metadata only, not file contents). When you open the app the diagram appears at once, with an amber dot and "cached HH:MM"; **Refresh** fetches the changes from Drive.

Customization is saved in `.emerald.json` inside the Drive root folder, so it looks the same on any computer. With a local folder it is saved in the browser.

A local folder can be viewed and customized, but not modified.

## Usage

| Action | How |
|---|---|
| Connect Drive | **Connect Google Drive**. Opens the *Doctorado* folder if it finds exactly one with that name; otherwise lets you search for it. The folder is remembered in that browser. |
| Open a folder on your computer | **Local folder**, or the laptop icon at the top right |
| Switch Drive folder | Double-click the folder name at the top right |
| Reload from Drive | **Refresh** |
| Light or dark theme | **⋯** menu → Appearance: **Automatic** (follows the system), **Light** or **Dark**. Remembered in that browser. |
| Search everything | **Search** in the header, Ctrl K (⌘K on Mac) or `/`. Finds folders, files, `#tags` and sticky notes; ↑ ↓ to move, ↵ to open. When empty, it shows upcoming deadlines, recent files and favorites. |
| Deadline | In **Customize**: date and what is due. The card shows a countdown: amber within 14 days, red within 3 days or overdue. |
| File list | List button at the top left of the canvas: opens a floating panel with the file tree; it can be expanded or closed |
| Center | Crosshair button at the bottom right: centers the selected folder |
| Minimap | Bottom left: the whole tree in miniature, with a box marking what you are looking at. Click or drag to move; wheel to zoom. Hide it with the map button. |
| See what is in a folder | Click its card: the popover opens |
| Expand a folder in the tree | Double-click the card, or click its arrow |
| Move around the diagram | Drag with the mouse and use the wheel; zoom and fit at the bottom right |
| Folder actions | Popover buttons: new folder, new file, upload, rename, trash |
| Filter | Type in **Filter folders**; `#tag` searches by tag. Esc clears it. |
| Icon, color, tags, group | Palette button in the popover |
| Favorites | Star in the popover; they appear in **Search** when the box is empty |
| Attach a note to a folder | Chain button in the note's top strip, then click the folder. A dashed line is drawn and the note appears in the folder's popover. The same button lets you go to the folder, change it or detach. |
| Sticky note | Double-click empty canvas, or the note button at the bottom right |
| Canvas color | Palette button at the bottom right |
| Reorder or move | Drag a row: onto another row to reorder, onto a folder to move |
| View a file full width | Expand button next to the panel's X |
| File actions | Panel buttons: **Edit**, rename, trash, **Drive** (open in Google Drive) |
| Direct link | Chain button in the file panel or the folder popover. Copies a link (`…#f=folder/file` or `#d=folder`) that opens Emerald right there |
| Recent | **Search** with an empty box: the last files opened or edited |
| Folder status | In **Customize**: Draft, In review, Submitted, Accepted or Rejected. Shown on the card; to filter, type `@submitted` (or `status:review`) |
| Diagram layout | Header **⋯** menu: vertical tree or left to right. Remembered in this browser |
| Export the diagram | **⋯** menu → **PNG image** or **SVG** (the SVG is editable in Illustrator or Inkscape) |
| Drag to upload | Drop files from the desktop onto a folder card or a popover row |
| Version history | Clock button in the file panel: who changed it and when; earlier versions of uploaded files can be downloaded |
| Trash | **⋯** menu → **Trash**: what you deleted from this folder in Drive, with **Restore** |
| What's new | Green **N new** button in the header, when other people changed files since your last visit. New files get a green dot in the diagram. **Mark all as seen** clears it |
| Status board | **⋯** menu → **Status board**: columns No status / Draft / In review / Submitted / Accepted / Rejected. Drag a folder to change its status; click to go to it |
| View output | For an `.Rmd`, `.qmd`, `.Rnw`, `.tex` or `.ipynb`, if the same folder has an `.html`, `.pdf` or `.docx` with the same name, the **View output** button opens it |
| Keyboard in the diagram | Arrows: move between folders · Enter: open the popover · Space: expand or collapse · Esc: close |
| Expand or collapse all | **⋯** menu → **Expand one more level** / **Collapse all** |

Docs, Sheets and Slides are edited in Google Drive.

## Privacy

- The repository contains only code. Your files stay in your Drive or on your disk, with the same permissions as always.
- The Google app is in **Testing** mode: only accounts added as test users can connect their Drive.
- Google's access grant is kept in the tab until you close it, or for one hour at most. On a shared computer, close the tab when you are done.
- Google may show the warning "Google hasn't verified this app". Click **Continue**: the app is yours.

## Google setup (already done)

`js/drive.js` already holds this project's client ID. To run your own copy:

1. At <https://console.cloud.google.com>, create a project.
2. Go to **APIs & Services › Library** and enable the **Google Drive API**.
3. In **Google Auth Platform**:
   - **Branding:** app name and your email.
   - **Audience:** *External*, in **Testing** mode. Add your Gmail under *Test users*.
4. In **Clients › Create client**:
   - Type: **Web application**.
   - **Authorized JavaScript origins:** `https://<your-user>.github.io` and `http://localhost:8000`.
5. Copy the **Client ID**. Then, in `js/drive.js`, replace the value of `const CLIENT_ID = '…';` with yours.
6. On GitHub, go to **Settings › Pages › Deploy from a branch** and choose `main` and `/ (root)`.

The client ID is not a secret: it can live in a public repository.

Full Drive access (`auth/drive`) is a "restricted" scope. To let anyone use the app it would have to move to *Production*, and Google would require verification with a security audit. For personal use, Testing mode is enough.

## Run locally

```bash
cd emerald-folder
python3 -m http.server 8000
# open http://localhost:8000
```

If you open `index.html` by double-clicking (`file://`), Google blocks sign-in.

## Code structure

```
index.html          the page: header, canvas and panels
css/emerald.css     all styles
js/core.js          helpers, icons, folder loading and opening files
js/viewers.js       R chunks, code themes, PDF and images
js/diagram.js       the diagram and folder customization
js/canvas.js        popover, notes, quick look, deadlines, search, minimap
js/drive.js         reading and writing Google Drive, local cache
js/features.js      layouts, export, links, recent, status, BibTeX, notebooks, history, trash
js/extras.js        Sweave, view output, what's new, board, keyboard, ⋯ menu
js/init.js          startup (loads last)
```

The scripts load in that order and share global variables. When you change a file, bump its `?v=` number in `index.html` so browsers don't keep the old version.

Fonts: Geist and Geist Mono (Google Fonts).
