# 888wiki

**A Markdown-first knowledge workspace you can run in your own Cloudflare account.** Start with plain Markdown, capture voice, files, and web pages into it, then use Block, Canvas, or Whiteboard when the work calls for another shape.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/tbdavid2019/888wiki)

[Live site](https://wiki.david888.com) · [API](https://wiki.david888.com/api) · [Agent Skill](https://wiki.david888.com/.well-known/agent-skills/david888-wiki-publisher/SKILL.md)

## Automated deployment

Every push to `main` and every manual `workflow_dispatch` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow installs dependencies, runs `npm test` (including the production editor bundle builds), deploys the `cloud-notepad` Worker, and checks `/api/health` plus `/js/suite-bridge.mjs` over HTTPS. It reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from GitHub Actions secrets, creates the production Wrangler config only on the runner, and preserves existing Cloudflare runtime variables with `keep_vars`; the local `wrangler.owner.toml` remains ignored and must never be committed.

## Passkeys, My Space, and Share Circles

With D1 configured, create a Passkey account to turn My Space (`/_space`) into a zero-typing personal knowledge workspace across Markdown, Block, Canvas, and Whiteboard. Notes you create, edit, bookmark, or read while signed in are automatically indexed and **auto-tagged** (`metadata.autoTags`) deterministically on save without typing, linked with **Related Notes** associations (shown both on every Space card and inside the 1-click bookmark modal with 1-click topic circle creation), and refreshable in bulk via **`POST /api/space/ai-organize`** (deterministic rule pass; read-only verification for `share_only` items, CAS-guarded writes for `edit` items, never sending note content to external LLMs). Switch between List and **Topic Clusters** views, filter 0ms by auto-tags or activity (`All`, `Created`, `Edited`, `Bookmarked`, `Viewed`, `Annotated`) with `modulepreload` and facet counts, pin notes across devices, search (including `#tag`), sort (`Pinned · Recent`, `Newest`, `Oldest`, `Title A–Z / Z–A`, `Editable First`, `By Format`), copy share links, sync across tabs, or jump straight into editing owned notes and unprotected open-Wiki shares (`/share/:shareId/edit`). Upon registering or signing in, `/_space` prompts you to review and import locally cached published notes (restoring `edit` access when browser author cookies match) and browser guest share history; unpublished browser drafts stay local until you publish & sync them from the Local Drafts tab. Account sign-in does not grant edit access or bypass note passwords or Seal. Annotations can be signed with your nickname or posted anonymously.

Bookmarks are private by default. Explicitly add eligible public notes to a Share Circle; circles start off, can be disabled immediately, and their public links can be rotated. Add a second Passkey while you still have access: there is no email or phone recovery. Passkeys are bound to the site's domain, and admin FIDO credentials are separate from user accounts.

Space marks deleted or replaced notes unavailable and lets you remove stale entries, including annotation-only entries. A View Lock alone prevents a bookmark from being upgraded to edit access without edit proof; protected bookmarks remain masked. Share Circles exclude all Seal modes, even after a time lock or dead man's switch has elapsed.

Accounts, Space, and Circles require D1 and disable gracefully in intentional pure KV mode. Operators must initialize the correct bindings, set `SCN_SECRET`, and follow the [installation guide](docs/INSTALLATION.md) for the mandatory one-way legacy cutover, pinned D1 fail-closed settings, optional paired Turnstile keys, and secret hygiene.

During `SCN_MAINTENANCE_MODE=1`, note and share reads, exports, annotations, Space and Circle access, and MCP note tools return maintenance errors; static assets and `/api/health` remain available. Legacy `MD5(path)` `/share/<hash>` URLs remain backwards-compatible by default (set `SCN_ALLOW_LEGACY_MD5_SHARE="0"` to disable them) while remaining excluded from public Share Circles and newly minted share links. Required or pinned note registries also protect KV deletion if D1 is unavailable. For `db:init --env` and legacy migration with `--env`, configure vars and KV, R2, and D1 bindings explicitly in that named environment; root values are not inherited.

## Capture voice, files, or web pages in one menu

The **+ New** menu moves content from wherever it starts into a note:

- **Live recording:** Save a local recording and player in IndexedDB, transcribe it when online, then upload it to the 888box attachment service when you publish or sync.
- **Import audio (Transcript):** Get a faithful transcript with timestamps.
- **Import audio (Smart format):** Turn speech into organized sections with AI.
- **Import file:** Convert Markdown, Office documents, PDFs, spreadsheets, and more into a note. Supported document conversion runs in the browser; drag and drop also offers attachment upload when you want to keep the original file. Images support pure local PaddleOCR.js Web Worker recognition (toggleable **Auto-OCR on Image Import** and **Enhanced `PP-OCRv6 small` (~30 MB) vs lightweight `PP-OCRv6 tiny`** in the Tools Palette, loaded on demand with serial mutex queuing).
- **Import website:** Extract supported public pages into Markdown; insert or replace content in the current note, or create the note from an empty editor.

The same import choices can create Markdown notes or convert content into editable Block documents.

## For AI agents & LLMs

Install or update the official **David888 Wiki** agent skill (covering Markdown, Block, JSON Canvas 1.0, Excalidraw whiteboards, Share Vault modes, and `/mcp`) across Claude Code, Codex, Antigravity, Gemini, Cursor, and OpenCode.

## 888 Productivity Suite Integration (888 套件跨站聯動)

`888wiki` ships with `static/js/suite-bridge.mjs` and [`docs/888-SUITE-HUB-SKILL.md`](docs/888-SUITE-HUB-SKILL.md) to connect your `david888.com` tools with zero credential exposure:

- **Knowledge Funnel (`888keep` → `888wiki`)**: Promote quick notes or checklists from `888keep` into `888wiki` drafts via client-side `#888handoff=` URL fragments (immediately scrubbed via `history.replaceState`).
- **Ops Runbooks (`888CloudSSH` ↔ `888wiki`)**: Send shell code blocks from `888wiki` previews directly to `888CloudSSH` command snippets (`#888snippet=`), or publish terminal selections/ops reports back to `888wiki`.
- **Inline Utilities (`888tools` ↔ `888wiki`)**: Launch the built-in **888tools Side Drawer** from the `⊞ 888` App Switcher to transform selected text and insert results back into the editor over strict-origin `postMessage`.

> **Tip:** Since wiki syntax and MCP tools evolve frequently, run the `update` command before starting an AI workflow so your agent always holds the newest capabilities:

```bash
# Install or update globally to the latest live SKILL.md (recommended before every use)
npx --yes 888wiki-skill update --global -y

# Or install via Vercel Agent Skills CLI from GitHub
npx --yes skills add tbdavid2019/888wiki -g -y
```

## Choose the right workspace for the idea

| Mode | Best for | What you get |
| --- | --- | --- |
| **Markdown** | Articles, research, and technical notes | Live preview, Google Docs-style floating AI collaborator (`Cmd/Ctrl + J` with outline/meeting/checklist chips and inline preview), math, ultra-fast Pele/Mermaid diagrams (sub-millisecond rendering with theme-aware PNG/SVG export), citations, imports, search and replace, and flexible layouts. |
| **Block** | Structured pages and mixed media | Rich editable blocks with native Light/Dark mode, `--preview-max-width` columns, 20-theme palette styling, Google Docs-style floating AI collaborator (`Cmd/Ctrl + J` or `/ai` with outline/meeting/checklist quick chips and inline preview), slash commands, floating formatting toolbar, drag-to-reorder, editable embeds, and direct exports. |
| **Canvas** | Maps, plans, and connected ideas | Eight kinds of thought cards, labeled relationships, media cards, floating AI diagram collaborator (`Cmd/Ctrl + J` for mind maps, flowcharts, sticky notes, card expansion, and in-place translation), atomic undo/redo, and `.canvas` / PNG / SVG export. |
| **Whiteboard** | Sketches and visual explanations | Excalidraw drawing tools, floating AI sketch collaborator (`Cmd/Ctrl + J` for flowcharts, architecture diagrams, mind maps, sticky boards, and style/stroke-preserving in-place text translation), read-only sharing, and PNG / SVG export. |

## Seal: publish on a schedule, or let a rule decide

Seal separates content passwords from release timing. Set a scheduled unlock (with automatic browser timezone detection, selectable IANA timezone dropdown, and local-time visitor countdown display), burn a public share after a chosen number of views, release it after a missed check-in, or expire a link on a deadline (displaying the author preview banner only when Seal or an expiration timer is active). Ten presets cover single-view credential sharing (including the One-Time Password preset; 1-hour expiry), Shared Secrets (1-day expiry), Crypto Inheritance, Emergency Backup, Whistleblower disclosures, Product Launches, Birthday Gifts, Legal Holds, Scavenger Hunts, and Course Content. The One-Time Password preset controls a share; it does not generate or verify OTP codes. Presets never change the note body, and burning a share leaves the author's original note intact.

**Collaborative Edit & Vault/LLM Isolation:** Standard open wiki shares (no `pw`/`vpw`, no Seal or expiration) are collaborative by default: humans get a bottom-left **Edit** button on `/share/:shareId` (or an edit-password prompt via `pw`), with `My Space` and `Recent Share Links` consolidated into the rightmost Passkey dropdown; AI agents and scripts can resolve `note_path` / `editUrl` via `GET /share/:shareId` (`Accept: text/markdown`) or `GET /api/shares/:shareId`, and write or append content directly via `POST /api/shares/:shareId` or MCP (`read_note` / `write_note` / `append_note` accepting `share_id`, `share_url`, or `/share/<shareId>`). Anonymous open-Wiki share edits cannot set passwords, unshare notes, modify Vault modes, or mint 30-day author cookies (`cn_author_*`). By contrast, password-protected (`pw`/`vpw`), Seal, and expiring shares never expose the editor `path` or **Edit** button to unauthenticated visitors. Author cookies (`cn_author_*`) are minted only upon initial creation/edit-authorized save (never on anonymous `GET` or `/api/shares/:shareId`), and for highly sensitive 6-character short share links, pairing Seal with a view password (`vpw`) is recommended. See [Share & Seal isolation details](docs/USAGE.md#share-edit--seal-isolation).

## Your writing and publishing workspace

- **Find and replace.** Use larger navigation and replace controls in the Markdown search bar.
- **Media embeds.** Insert YouTube, X, CodePen, and Spotify from the media controls on the right of the Markdown toolbar.
- **AI writing & assistance:** Format and rewrite drafts in a unified AI Edit panel with Markdown previews and follow-up questions, or translate drafts from the toolbar; answer reader questions with Ask AI; transcribe recordings with a 3-tier resilient gateway (Tier 1 `llm.glsoft.ai` with `group/talk` in Fast priority mode, Tier 2 Groq `openai/gpt-oss-120b`, and Tier 3 Workers AI) equipped with anti-thundering herd circuit breakers, jittered backoffs, and single-flight request coalescing.
- **Publish and present:** Share public or password-protected notes via clean **6-character alphanumeric short links (`/share/xxxxxx`)**—while remaining backwards-compatible with existing 22-character and legacy MD5 share links—with a slim **top article metadata bar** (`#share-meta-bar`) above the reading canvas displaying D1 unique device view counts (read-only for authors without inflating counts), localized last-updated timestamps, and a subtle author-view badge without crowding the bottom bar, where open wiki notes keep a direct bottom-left **Edit** button on `/share/:shareId` to jump back to the editor (and password-protected notes prompt for the edit password `pw` before jumping to `/${path}`), in a responsive reader featuring clickable left/right horizontal scroll arrows and mouse-wheel scrolling on overflowing bottom bars and toolbars, a **single-layer IDE bottom bar** in edit mode (`[ + New ▾ ]`, `[ 📄 Draft / 🌐 Live ▾ ]`, 1-click **`[ Share URL / Copy URL ]`** to publish or background-sync and copy the public link mid-edit without interrupting typing, inline cursor status, flat segmented view toggles, a standalone unified **`[ 🎨 Theme ▾ ]`** popover combining Light/Dark/Auto UI polarity, separate **CJK Font** (2 bundled local fonts coexisting side-by-side: default `888wiki Gothic TW` derived from `JetGothic-TW` v0.60 via `WikiGothicTW.woff2` under SIL OFL 1.1 alongside restored `GenJyuu Gothic CJK` via `GenJyuuGothic-Medium.woff2`) and **English Font** pickers (12 live preview fonts: bundled `JetBrains Mono` default alongside `Maple Mono` & `Luciole Mono` plus 9 on-demand Google Fonts CDN choices: `Fira Code`, `Google Sans Code`, `Geist Mono`, `Source Code Pro`, `Intel One Mono`, `Lilex`, `Atkinson Hyperlegible Mono`, `Atkinson Hyperlegible`, and `Anonymous Pro`), preview widths, and all 20 typography themes with `🌙` dark-theme badges and automatic dark editor sync, Copy/Export menus including **editable 16:9 `.pptx` PowerPoint export** and image-ready print/PDF output that excludes WebTalk overlays, a focused **`Cmd/Ctrl + Shift + P` Tools Palette** for writing stats, citations, math copy format, **print-ready document & slide templates** (`One-Pager`, `Whitepaper`, `Resume/CV`, `Meeting Minutes`, `Slides`), and docs/PWA, plus a compact icon-only **`[ 文A ]`** language switch), alongside an elegant Hierarchical Milestone Dots outline navigation and slide-out TOC drawer (`?toc=1` sync), privacy-preserving InsightFlare analytics, D1 history restore, inline annotations, Book mode, and **Presentation Mode** with live slide transition switching (`fade`/`slide`/`convex`/`zoom`/`none`), **12-second seamless Canvas Motion Loop backdrops** (`aurora`/`mesh`/`orbits`, respecting `prefers-reduced-motion` on auto-play while allowing manual toggle override, and also powering the `wiki.david888.com` homepage loading/landing stage), and `.pptx`/PDF/PNG slide export.
- **Work offline & Smart Sync:** Keep browser drafts in IndexedDB, monitor live sync status with the single button (`[ ☁️🟢 Live ▾ ]` when live vs `[ ☁️⚪ Publish ▾ ]` in draft, eliminating bulky text and layout shifts), with dynamic labels ("Publish & Sync to Cloud" in draft vs "Sync to Cloud Now" when live), toggle idle autosave (with immediate cloud sync right after image upload/insertion, verified tab-switch sync, and automatic Turnstile prompt-and-retry on expired clearance), and sync pending changes or inspect and restore D1 cloud history on demand (accessible from both the Save & Sync menu and the publication status version count).
- **Bot protection & billing guard:** Cloudflare Turnstile integration shields note saves, uploads, publishing, and AI operations against bot abuse and billing spikes. Features a dedicated interactive security verification modal (`#turnstile-modal`) with automatic action retry upon completion, non-intrusive autosave status hints, comprehensive **graceful degradation (fail-open fallback)** to prevent blocking saves during upstream outages or ad-blocker script blocks, alongside IP-bound clearance session cookies, strict FIDO2/Passkey attestation & sign-count verification, SSRF/XSS/SVG-sandbox hardening, and full exemptions for REST/MCP automation APIs.
- **Keep control of the stack:** One-click deploy the Worker, KV/D1 note storage, and R2 image storage to your Cloudflare account (with native `/img/*` R2 serving fallback when `SCN_R2_DOMAIN` is unset). Pasted or dropped images let you choose **Upload image**, **Run local OCR**, or **Recognize table**, with a **"Remember my choice"** `localStorage` preference (manageable anytime from `Cmd/Ctrl + Shift + P`). Core notes and images stay in your account; published audio and large-file attachments use the external 888box service.

## A Markdown workspace with room to shape the page

Markdown is the starting point: write portable plain text, preview it live, and use math, diagrams (powered by Obsidian's high-performance Pele engine with sub-millisecond rendering, CSS theme adaptation, and native Mermaid fallback), citations, footnotes, alerts, and extended Markdown syntax. Enjoy clean, standardized Lucide and Tabler vector iconography with pixel-perfect vertical and horizontal centering across all toolbars, menus, and modals. The entire editor shell (App Shell, toolbars, status bar, footer, and modals) is designed around the `2md.aiurl.tw` flagship color system (Saffron Warm Cream `#fff9e8` with terracotta accents for light mode, and Saffron Midnight `#131b24` with golden amber accents for dark mode, fully compliant with WCAG AA/AAA contrast standards). Editor toolbars feature Fitts's Law-optimized visual controls, a compact cloud save capsule, restrained active states, and square-corner controls. Receive inspiration from bilingual editor tips and Tagore's Stray Birds poetry upon opening a new note. Choose from 20 colorful light and dark themes (fully recalibrated with CSS cascade testing to WCAG 2.1 AA standards across prose, headings, inline code, blockquotes, tables, and GitHub Alerts, with `:where()` base table/alert isolation, `overflow-x: auto` scrollable tables, `16px` baseline readability, and Traditional Chinese CJK font fallbacks, including a crisp Win95 document window for Retro), fonts, preview widths, and split layouts. Dynamic diagram and chart theming matches both Mermaid and ECharts seamlessly to dark or light reading environments. The same Markdown can become a book or slide presentation.

Open **AI Edit** from the toolbar or from a text selection. The panel shows whether the edit targets the selection or the whole note. Click **Format Markdown** for formatting that preserves the original wording, or enter multiline instructions for a rewrite. Pick a suggested answer or type a reply when AI asks for clarification, then review the Markdown preview. Ask for a revision or click **Apply changes** to update the note.

Choose **Embed content** beside **Upload attachment** on the right of the toolbar and paste a supported content URL. The editor inserts a Markdown link, which opens an inline player or post in the preview and on published share pages. Each embed also links to the original site.

Open **Find and Replace** with the toolbar magnifier. Press Enter for the next match, Shift+Enter for the previous match, or use the arrow buttons. The double-arrow button opens the replace fields.

- **Full IME (CJK input method) composition protection:** Across search boxes, inline forms, modals, AI collaborator docks, Command Palette, My Space filters, offline workspace, admin console, and Canvas v2 nodes/edges, keybindings (`Enter`, `Escape`, arrow keys, and `Cmd/Ctrl` shortcuts) and live filtering automatically guard against `isComposing`, `keyCode === 229`, `compositionstart`/`compositionend`, and Safari's post-`compositionend` `Enter`/`Escape` dispatch window so candidate selection never triggers accidental submits, replacements, jumps, or modal closures.

## Built for agents and automation

Connect compatible agents and LLM clients through the native `/mcp` endpoint, browser WebMCP tools, the REST API and OpenAPI description, `/llms.txt`, or the published [Agent Skill](https://wiki.david888.com/.well-known/agent-skills/david888-wiki-publisher/SKILL.md) (keep local copies fresh anytime with `npx --yes 888wiki-skill update --global -y`). These interfaces let agents read, create, and publish Markdown, Block, Canvas, and Excalidraw wiki content using documented formats and permissions.

## Get started

- [Deploy and configure 888wiki](docs/INSTALLATION.md) · [繁體中文安裝指南](docs/INSTALLATION.zh-TW.md)
- [How to capture, write, publish, and use Seal](docs/USAGE.md) · [繁體中文使用指南](docs/USAGE.zh-TW.md)
- [Complete feature guide](docs/FEATURES.md) · [繁體中文功能詳情](docs/FEATURES.zh-TW.md)
- [繁體中文專案首頁](README.zh-TW.md) · [Changelog](CHANGELOG.md)

The installation guide lists required secrets, every optional parameter, and the defaults included in the deployment configuration.

## Project

- [Source code](https://github.com/tbdavid2019/888wiki)
- [Report an issue](https://github.com/tbdavid2019/888wiki/issues)
- License: AGPL-3.0
