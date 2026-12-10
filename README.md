<p align="center">
  <img src="docs/logo.svg" width="72" alt="Emerald logo">
</p>

<h1 align="center">Emerald · Viz Folders</h1>

<p align="center">
  <b>See a whole folder as a tree. Click a folder to look inside, click a file to read it.</b><br>
  Works with Google Drive, Dropbox, OneDrive, your own cloud (Nextcloud, ownCloud, Seafile, Synology… via WebDAV) or a folder on your computer.<br>No install, no server, no account of its own.
</p>

<p align="center">
  <a href="https://dotstefano.github.io/Emerald/"><b>Open the app →</b></a>
  &nbsp;·&nbsp; <a href="CHANGELOG.md">Changelog</a>
  &nbsp;·&nbsp; <img alt="version" src="https://img.shields.io/badge/version-1.2.0-064E3B">
  <img alt="static site" src="https://img.shields.io/badge/static-GitHub%20Pages-059669">
  <img alt="license" src="https://img.shields.io/badge/license-GPL--3.0-34D399">
</p>

<p align="center">
  <img src="docs/screenshot-light.png" width="49%" alt="Emerald, light theme">
  <img src="docs/screenshot-dark.png" width="49%" alt="Emerald, dark theme">
</p>

## Why

A research project lives in dozens of nested folders: data, scripts, drafts, reviews, slides. File managers show one level at a time. Emerald draws the whole structure at once, lets you read R Markdown, notebooks, PDFs and BibTeX files in place, and lets you mark where each part stands (draft, in review, submitted…).

Everything runs in your browser. Files travel from Google, or from your disk, straight to the page; nothing passes through another server.

## Highlights

- **Tree diagram**: vertical or left to right, with a minimap, zoom, keyboard navigation and PNG/SVG export
- **Built-in readers**: PDF, images, Markdown, R Markdown / Quarto, R scripts, Sweave, Jupyter, BibTeX, Excel / CSV, Google Docs
- **Organize**: tags, groups, colors, emoji, favorites, deadlines, statuses and a status board
- **Tabs**: several folders open at once, one per tab, each with its own zoom, filter and open file
- **Themes**: light, dark, or a coloured canvas with white folders (black & white, green, navy, slate, sand, lavender)
- **Canvas**: sticky notes that can be attached to folders, custom canvas color
- **Find**: filter by name, `#tag` or `@status`; global search with Ctrl/⌘ K
- **Clouds**: Google Drive, Dropbox, OneDrive and any WebDAV server: edit, create, upload, move, rename and delete
- **Google Drive extras**: version history, trash with restore, "what's new" since your last visit (also on OneDrive)

## Quick start

1. Open <https://dotstefano.github.io/Emerald/>.
2. Click **Connect a cloud**, choose Google Drive, Dropbox, OneDrive or your own cloud, and pick a folder. Or click **Local folder** to open one from your computer.
3. Click a folder card to see what is inside. Click a file to read it. Double-click a card to expand it in the tree.
4. Press **Ctrl K** (⌘K on Mac) to search everything.

> On the public copy, Google Drive only works for accounts added as test users (see [Privacy](#privacy)), and Dropbox and OneDrive only once their app keys are set (see [Connect other clouds](#connect-other-clouds)). Your own cloud and a local folder work for anyone.

<p align="center"><img src="docs/screenshot-welcome.png" width="70%" alt="Welcome screen"></p>

## Features

<details open>
<summary><b>View</b>: readers for research files</summary>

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
</details>

<details>
<summary><b>Write</b>: change files in Google Drive</summary>

- Edit notes and scripts; save with Ctrl/⌘+S
- Create folders and files of any type (`.md`, `.R`, `.csv`…)
- Move files and folders by dragging them onto another folder
- Upload files
- Rename
- Move to trash. Nothing is ever deleted for good: trashed items can be restored from Drive for 30 days.

Docs, Sheets and Slides are edited in Google Drive.
</details>

<details>
<summary><b>Organize</b>: tags, groups, notes and more</summary>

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
</details>

**Instant load**: Emerald keeps a copy of the folder structure in the browser (names and metadata only, not file contents). When you open the app the diagram appears at once, with an amber dot and "cached HH:MM"; **Refresh** fetches the changes from Drive.

Customization is saved in `.emerald.json` inside the Drive root folder, so it looks the same on any computer. With a local folder it is saved in the browser.

A local folder can be viewed and customized, but not modified.

## Keyboard shortcuts

| Key | Action |
|---|---|
| Ctrl/⌘ K or `/` | Search folders, files, tags and notes |
| ↑ ↓ ← → | Move between folders in the diagram |
| Enter | Open the selected folder's popover |
| Space | Expand or collapse the selected folder |
| Esc | Close the popover or panel; clear the filter |
| Alt 1…9 | Go to tab 1…9 |
| Alt W | Close the current tab |
| Ctrl/⌘ S | Save the file being edited |
| Ctrl/⌘ + wheel | Zoom a PDF |
| ← → in an image | Previous or next image in the folder |

## Usage reference

<details>
<summary>Every action, and how to do it</summary>

| Action | How |
|---|---|
| Connect a cloud | **Connect a cloud** on the welcome screen, **Cloud** in the header, or **⋯** menu → **Connect a cloud**. Google Drive opens the *Doctorado* folder if it finds exactly one with that name, otherwise lets you search; the other clouds let you browse to a folder. The last cloud and folder are remembered in that browser. |
| Switch folder | Double-click the folder name at the top right, or **⋯** menu → **Switch folder** |
| Open a folder on your computer | **Local folder**, or the laptop icon at the top right |
| Switch Drive folder | Double-click the folder name at the top right |
| Reload from Drive | **Refresh** |
| Theme | **⋯** menu → Appearance → **Theme**: Automatic, Light, Dark, Black & white, Green & white, Navy & white, Slate & white, Sand & white or Lavender & white, with a preview of each. Remembered in that browser. A canvas colour chosen for a folder still wins. |
| Several folders | **+** in the tab bar, or **⋯** menu → **New tab**. Opening a folder when the current tab already shows one opens it in a new tab. Each tab keeps its own zoom, open branches, filter and open file. Cloud tabs are remembered in that browser; local folders have to be picked again after a reload. Middle-click or × closes a tab. |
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
| Favorites | Star in the popover. The **★** button under the file-list button (top left of the canvas) lists them all, with a count; click one to go to it. They also appear in **Search** when the box is empty |
| Attach a note to a folder | Chain button in the note's top strip, then click the folder. A dashed line is drawn and the note appears in the folder's popover. The same button lets you go to the folder, change it or detach. |
| Sticky note | Double-click empty canvas, or the note button at the bottom right |
| Canvas color | Palette button at the bottom right |
| Reorder or move | Drag a row: onto another row to reorder, onto a folder to move |
| View a file full width | Expand button next to the panel's X |
| File actions | Panel buttons: **Edit**, rename, trash, **Drive** (open in Google Drive) |
| Download | ⤓ button in a folder's popover (the whole folder as a ZIP, subfolders included), on each row of the popover (on hover) and in the file panel. Google Docs, Sheets and Slides download as Word, Excel and PowerPoint. Files that cannot be added are listed in `_not-included.txt` inside the ZIP |
| Upload progress | While files upload, a box at the bottom shows a spinner, which file is going up and a progress bar |
| Copy a path | Copy button next to the folder name at the top left (it follows the selected folder), in a folder's popover, on each row of the popover (on hover) and in the file panel. Copies `Doctorado/04_Datos/file.csv` |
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
</details>

## Privacy

- The repository contains only code. Your files stay in your cloud or on your disk, with the same permissions as always.
- Emerald has no server: the browser talks straight to Google, Dropbox, Microsoft or your WebDAV server.
- Sign-in tokens and WebDAV app passwords are kept only in the open tab (session storage) and are gone when you close it. The WebDAV address and user name are remembered in that browser; the password is not.
- The Google app is in **Testing** mode: only accounts added as test users can connect their Drive.
- Google's access grant is kept in the tab until you close it, or for one hour at most. On a shared computer, close the tab when you are done.
- Google may show the warning "Google hasn't verified this app". Click **Continue**: the app is yours.

## Run your own copy

`js/drive.js` already holds this project's Google client ID. To host Emerald under your own account:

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
git clone https://github.com/DotStefano/Emerald.git
cd Emerald
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` by double-clicking (`file://`) does not work: Google blocks sign-in from local files.

## Connect other clouds

Dropbox and OneDrive need an app registered once by whoever hosts Emerald (free). Both use sign-in with PKCE, so no secret goes in the code. WebDAV needs nothing in the code, but the server must allow Emerald's address.

In every case the **redirect URI** is the exact address of the app, for example `https://dotstefano.github.io/Emerald/` (and `http://localhost:8000/` for testing).

<details>
<summary><b>Dropbox</b></summary>

1. At <https://www.dropbox.com/developers/apps>, **Create app** → *Scoped access* → *Full Dropbox*.
2. **Permissions** tab: tick `files.metadata.read`, `files.metadata.write`, `files.content.read`, `files.content.write`, then **Submit**.
3. **Settings** tab: add the redirect URI under *OAuth 2 → Redirect URIs*, and set *Allow public clients (Implicit Grant & PKCE)* to **Allow**.
4. Copy the **App key** into `DROPBOX_APP_KEY` at the top of `js/cloud.js`.

While the app is in *Development* status, only a limited number of Dropbox users can link it; that is enough for personal use.
</details>

<details>
<summary><b>OneDrive</b> (personal, work or school)</summary>

1. At <https://portal.azure.com>, open **Microsoft Entra ID → App registrations → New registration**.
2. *Supported account types*: **Accounts in any organizational directory and personal Microsoft accounts**.
3. *Redirect URI*: platform **Single-page application (SPA)**, and the app's address.
4. Under **API permissions**, add Microsoft Graph *delegated* permissions `Files.ReadWrite`, `User.Read` and `offline_access`.
5. Copy the **Application (client) ID** into `ONEDRIVE_CLIENT_ID` at the top of `js/cloud.js`.

A work or school account may need its IT department to approve the app the first time.
</details>

<details>
<summary><b>Your own cloud (WebDAV)</b>: Nextcloud, ownCloud, Seafile, Synology…</summary>

Choose **Your own cloud (WebDAV)**, then give the WebDAV address, your user name and an **app password**:

| Server | WebDAV address |
|---|---|
| Nextcloud | `https://<server>/remote.php/dav/files/<user>/` (Files → Settings → WebDAV) |
| ownCloud | `https://<server>/remote.php/webdav/` |
| Seafile | `https://<server>/seafdav/` (the administrator must enable SeafDAV) |
| Synology | `https://<nas>:5006/` (enable *WebDAV Server* in the Package Center) |

Browsers only let a page talk to another server if that server says so (**CORS**), and most servers don't by default. If connecting fails with a CORS message, the server's administrator has to add, for the WebDAV path:

- `Access-Control-Allow-Origin: https://<your-user>.github.io`
- `Access-Control-Allow-Methods: GET, PUT, DELETE, OPTIONS, PROPFIND, MKCOL, MOVE`
- `Access-Control-Allow-Headers: Authorization, Content-Type, Depth, Destination, Overwrite, If-None-Match`
- and answer `OPTIONS` requests without asking for a password.

Deleting on WebDAV goes to the trash bin on Nextcloud and ownCloud; on other servers it may be permanent, and Emerald says so before deleting.
</details>

What each cloud supports:

| | Google Drive | Dropbox | OneDrive | WebDAV |
|---|:-:|:-:|:-:|:-:|
| View, filter, search, notes, customization | ✓ | ✓ | ✓ | ✓ |
| Edit, create, upload, move, rename, delete | ✓ | ✓ | ✓ | ✓ |
| Version history and trash in Emerald | ✓ | | | |
| What's new (changes by other people) | ✓ | | ✓ | |
| Google Docs, Sheets and Slides as text | ✓ | | | |

## How it is built

Plain HTML, CSS and JavaScript, with no build step. Libraries load from CDNs: d3 (diagram), marked (Markdown), highlight.js (code), PapaParse and SheetJS (CSV and Excel), pdf.js (PDF), Google Identity Services and the Drive REST API v3, the Dropbox HTTP API, Microsoft Graph, and plain WebDAV. Fonts: Geist and Geist Mono.

```
index.html          the page: header, canvas and panels
css/emerald.css     all styles (light and dark palettes at the top)
js/core.js          version, helpers, icons, folder loading, opening files
js/viewers.js       R chunks, code themes, PDF and images
js/diagram.js       the diagram and folder customization
js/canvas.js        popover, notes, quick look, deadlines, search, minimap
js/drive.js         cloud loading and writing, Google Drive, local cache
js/cloud.js         Dropbox, OneDrive and WebDAV; the “Connect a cloud” window
js/tabs.js          tabs: one folder per tab
js/features.js      layouts, export, links, recent, status, BibTeX, notebooks, history, trash
js/extras.js        Sweave, view output, what's new, board, keyboard, ⋯ menu
js/init.js          startup (loads last)
docs/               logo and screenshots for this README
```

The scripts load in that order and share global variables. When you change a file, bump its `?v=` number in `index.html` so browsers don't keep the old version.

## Versioning

The current version is shown in the header, on the welcome screen and at the bottom of the **⋯** menu. To release a new one:

1. Change `APP_VERSION` at the top of `js/core.js` (and bump `?v=` for that file in `index.html`).
2. Add an entry to [CHANGELOG.md](CHANGELOG.md).
3. Update the version badge at the top of this README.
4. Tag the commit: `git tag v1.1.0 && git push --tags`.

Emerald follows [semantic versioning](https://semver.org): major for changes that break saved data or links, minor for new features, patch for fixes.

## License

Emerald is free software, released under the [GNU General Public License v3.0](LICENSE) or any later version. You can use, study, change and share it. If you distribute a modified version, it must stay under the same license, with its source code available.

The libraries loaded from CDNs keep their own licenses (d3, marked, highlight.js, PapaParse, pdf.js: BSD, MIT or Apache 2.0; SheetJS Community Edition: Apache 2.0). The Geist fonts are under the SIL Open Font License.

---

Made by [Stefano Simonetti Macaya](https://github.com/DotStefano). Copyright © 2026 Stefano Simonetti Macaya.
