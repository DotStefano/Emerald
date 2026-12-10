# Changelog

The version number is shown in the app header, on the welcome screen and at the bottom of the **⋯** menu. It lives in `js/core.js` (`APP_VERSION`).

Emerald follows [semantic versioning](https://semver.org): **major** for changes that break saved data or links, **minor** for new features, **patch** for fixes.

## 1.2.0 — 2026-12-10

**Themes**
- New themes with a coloured canvas and white folders: **Black & white** (no colour at all), **Green & white**, **Navy & white**, **Slate & white**, **Sand & white** and **Lavender & white**, besides Automatic, Light and Dark.
- **⋯** menu → **Theme** opens a picker with a preview of each.
- Text, lines and group labels on the canvas adapt to its colour, also for a canvas colour chosen per folder.

**Tabs**
- Several folders open at once, one per tab: **+** in the tab bar or **⋯** menu → **New tab**.
- Opening a folder while the current tab shows one opens it in a new tab; a folder already open somewhere just switches to that tab.
- Each tab keeps its own folder, cloud, customization, open branches, filter, zoom and open file.
- Cloud tabs come back after a reload; Alt 1…9 jumps to a tab, Alt W closes it.

## 1.1.0 — 2026-12-10

**Connect other clouds**
- New **Connect a cloud** window: Google Drive, Dropbox, OneDrive, or your own cloud over WebDAV (Nextcloud, ownCloud, Seafile, Synology or any WebDAV server).
- Dropbox and OneDrive sign in with OAuth and PKCE, in a popup (or a full-page redirect if popups are blocked); no secret in the code.
- WebDAV connects with an address, user name and app password; the password stays only in the open tab.
- Folder picker to browse to any folder in Dropbox, OneDrive or WebDAV.
- Viewing, filtering, notes and customization work the same on every cloud; so do edit, create, upload, move, rename and delete.
- Version history and trash stay Google Drive only; what's new works on Google Drive and OneDrive.
- The header button is now **Cloud**, and the **⋯** menu has **Connect a cloud** and **Switch folder**.

Dropbox and OneDrive need their app keys in `js/cloud.js` (see the README).

## 1.0.0 — 2026-12-10

First tagged release.

**Interface**
- The whole interface is in English.
- New look: Geist and Geist Mono fonts, emerald-tinted neutrals, a deep emerald accent.
- Stronger contrast between the canvas and the folder cards, in both light and dark themes.
- New logo: the E is drawn as a horizontal tree, with a root node on the left.
- Version number shown in the header, the welcome screen and the **⋯** menu.

**Diagram**
- Vertical or left-to-right tree, minimap, sticky notes attached to folders, canvas color.
- Filter by name, `#tag` or `@status`; groups, favorites, deadlines, manual order.
- Status board, keyboard navigation, PNG and SVG export, direct links.

**Files**
- Viewers for PDF, images, Markdown, R Markdown / Quarto, R scripts, Sweave, BibTeX, Jupyter notebooks, knitr / Quarto HTML, Excel / CSV and Google Docs / Sheets / Slides.
- Quick look on hover, global search (Ctrl/⌘ K), recent files, **View output** for compiled documents.

**Google Drive**
- Instant load from a local cache, then refresh.
- Edit, create, upload (also by drag and drop), rename, move and trash; version history and trash with restore.
- **What's new**: files other people changed since your last visit.

Saved data from earlier builds (`.emerald.json`, statuses, recent files) keeps working.
