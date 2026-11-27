# Project Specification: CCS 2027 — Companheiro Digital (UPL)

## 1. Project Context & Value Proposition
- **Event:** 9.ª Conferência Campus Sustentável 2027 (CCS 2027), promoted by **Universidade Politécnica de Lisboa (UPL)** in collaboration with **Rede Campus Sustentável (RCS)** and **Eco-Politécnico de Lisboa / EcoCampus**.
- **Problem Solved:** UPL schools and conference venues are dispersed across Lisbon (Benfica, Chelas, Parque das Nações, etc.), making on-the-ground navigation difficult for visiting attendees, while sustainability initiatives and posters often lose visibility after the event ends.
- **Product Format:** A lightweight, mobile-first **Web Companion & Living Archive** with 5 distinct navigable pages.
- **Language:** ALL visible website copy, navigation, buttons, map popups, alt text, and labels MUST be written in **European Portuguese (PT-PT)** (e.g., "Início", "Ecrã", "Autocarro", "Telemóvel", "Registo", "Percurso"). Zero Lorem Ipsum or generic English placeholders.

## 2. Tech Stack & Build Rules
- **Core Stack:** Vite + Tailwind CSS v4 (`@tailwindcss/vite`) + Vanilla JavaScript (ES Modules). No React, Vue, or external CSS frameworks.
- **Multi-Page Vite Setup (MANDATORY):** Configure `vite.config.js` with `build.rollupOptions.input` listing all 5 HTML entry points (`index.html`, `mapa.html`, `programa.html`, `projetos.html`, `guia.html`) so `npm run build` exports all pages cleanly.
- **Data Architecture:** Store structured conference data (campuses/POIs, schedule sessions, EcoCampus projects) in `src/data/*.js` ES modules. Persist user state ("Meu Percurso" saved sessions and Mobility Checklist) in `localStorage`.
- **Icons:** Lucide Icons (inline SVG or `lucide` package) for crisp, consistent 1.5px/2px stroke icons.
- **Map Library:** Leaflet.js (installed via npm or CDN) using **CartoDB Positron** light tiles (`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`) — zero API keys required.

## 3. Visual Identity & Design System
- **Aesthetic Reference:** Inspired by **Web Summit** (bold geometric hierarchy, oversized tight headlines, high-contrast dark/light section rhythm, crisp 1px borders, pill filter chips, energetic modern tech-conference feel) adapted to an institutional sustainability context (UPL / EcoCampus). Inspect screenshots in `/references` before styling.
- **Typography:**
  - Single font family: **Inter** (loaded from Google Fonts: weights 400, 500, 600, 700, 800).
  - Display headings: Bold/ExtraBold (700–800), tight tracking (`-0.03em`), line-height `1.05`–`1.15`, fluid sizing via CSS `clamp()` (e.g., Hero H1 `clamp(2.25rem, 6vw, 4.75rem)`, Section H2 `clamp(1.75rem, 3.5vw, 3rem)`).
  - Body text: Regular (400), base `16px`, relaxed line-height `1.6`.
  - Eyebrow labels / tags: Uppercase, `0.75rem`, SemiBold (600), wide tracking (`0.08em`).
- **Color Palette (define as `@theme` tokens in `src/style.css`):**
  - `--color-obsidian: #06070E` — Dark hero/header/footer backgrounds, primary body text on light sections.
  - `--color-forest: #29524A` — Sustainability brand anchor, secondary CTAs, active category tags, map markers.
  - `--color-mint: #ACF39D` — Primary CTA buttons, active focus accents, bold data highlights on dark backgrounds.
  - `--color-blush: #F3E8EE` — Primary light section canvas background.
  - `--color-lavender: #E9E6FF` — Secondary card surfaces, filter containers, highlight boxes.
  - `--color-crimson: #931F1D` — Strictly reserved (max 5% usage) for warnings, high-CO2 indicators, live alerts, and destructive "remove" actions.
- **Strict WCAG AA Contrast Rules:**
  - NEVER render `#ACF39D` (Mint) text on light surfaces (`#F3E8EE`, `#E9E6FF`, `#FFFFFF`). Use `#06070E` text on `#ACF39D` buttons.
  - NEVER render `#931F1D` (Crimson) text on `#06070E` (Obsidian). Pair `#931F1D` only with `#FFFFFF`, `#F3E8EE`, or `#E9E6FF`.

## 4. Information Architecture (5 Required Pages)
Shared sticky top navigation bar and compact institutional footer across all 5 pages (injected via a shared JS module or consistent semantic HTML so active page state is clearly marked with `aria-current="page"`).

1. **`index.html` — Início (Hub & Value Proposition)**
   - **Dark Obsidian Hero (`#06070E`):** Bold Web Summit–style display title ("Campus Sustentável 2027 — Lisboa"), event dates/location badge (UPL · Lisboa · 2027), concise value proposition explaining the digital companion, two CTAs: primary `#ACF39D` button (*"Explorar Mapa do Campus"* → `mapa.html`) and secondary outline button (*"Ver Programa"* → `programa.html`).
   - **Quick-Access Role Cards (`#F3E8EE` section with `#E9E6FF` cards):** 3 clear user journeys (*Orientar-me nos Polos UPL*, *Planear o Meu Percurso*, *Explorar Projetos EcoCampus*).
   - **Impact Strip (`#29524A` Deep Forest band):** Real context indicators referencing UPL's sustainability commitment (Eco-Politécnico de Lisboa, Rede Campus Sustentável, UI GreenMetric, EcoCampus).
   - **Featured Preview:** Highlighted sessions + preview of EcoCampus initiatives linking to the full pages.

2. **`mapa.html` — Mapa Interativo dos Polos UPL (Core UI Piece)**
   - Interactive Leaflet map centered on Lisbon covering real UPL poles (e.g., Campus de Benfica — ESCS / ESELx / ESTM-related hub, ISEL em Chelas, ESTeSL no Parque das Nações, Serviços da Presidência / Benfica) plus nearby sustainable POIs (auditórios principais, estações de Metro/Comboio, docas GIRA, pontos de água/bebedouros, cantinas com opção vegetariana).
   - **Category Filter Bar:** Pill buttons (*Todos*, *Auditórios & Escolas*, *Mobilidade & Metro/GIRA*, *Água & Alimentação*).
   - **Synchronized Split View:** Clicking a card in the list smoothly flies the map to that pin and opens its details; clicking a pin highlights its card and shows a link to sessions happening at that location (`programa.html`).

3. **`programa.html` — Programa & Meu Percurso**
   - Two-day realistic conference schedule modeled on CCS structure: *Dia 1: Estratégia, Governação e Práticas* and *Dia 2: Campus, Território e Inovação*.
   - Filter by Day, Thematic Axis (*Economia Circular*, *Energia e Água*, *Mobilidade*, *Alimentação*, *Ensino e Curricula*), and a toggle button **"Ver Apenas o Meu Percurso"** with a live counter badge.
   - Each session card has a **"Guardar no Percurso"** toggle persisted in `localStorage` (switches cleanly to a crimson-accented *"Remover"* state on hover when saved).

4. **`projetos.html` — Projetos EcoCampus & Pósteres**
   - Living showcase of Eco-Politécnico de Lisboa and Rede Campus Sustentável initiatives (realistic editorial entries covering energy efficiency, waste reduction, urban biodiversity, sustainable mobility, and circular food systems).
   - Live keyword search input + thematic axis filter chips.
   - Clicking any project card opens an accessible detail modal (supports `Esc` key and close button) showing objectives, impact metrics, UPL school/partner, and ODS (Objetivos de Desenvolvimento Sustentável) tags.

5. **`guia.html` — Guia de Mobilidade & Evento Sustentável**
   - Practical low-impact transit guide to UPL Lisbon poles (Metro, Carris, Comboio, GIRA).
   - **Interactive CO₂ Travel Estimator (Vanilla JS):** User picks origin distance (km) and transport mode (*Carro a combustão*, *Metro / Comboio*, *Autocarro*, *Bicicleta / A pé*). Outputs estimated round-trip CO₂ emissions with clear visual comparison (uses `#931F1D` warning bar for car vs `#29524A` / `#ACF39D` for low-carbon modes).
   - **Interactive Participant Checklist (`localStorage`):** Sustainable attendance checklist (garrafa reutilizável, bilhete digital, transporte público, etc.) with live completion progress bar.

## 5. Mobile-First Responsiveness Rules (STRICT)
- Build **mobile-first** and test at three exact viewports: **Mobile (`375px`)**, **Tablet (`768px`)**, and **Desktop (`1280px` and up)**. Zero horizontal scrollbars (`overflow-x`) at any width.
- **Grid Collapse Rules:**
  - Role/Feature cards & Project cards: `1` column on mobile (`375px`), `2` columns on tablet (`768px`), `3` columns on desktop (`1280px+`).
  - Schedule cards: `1` column on mobile/tablet, `2` columns on desktop (or clean single-column timeline with right-aligned metadata on desktop).
  - Impact metrics strip: `2x2` grid on mobile, `4` columns on desktop.
- **Fluid Typography:** Every H1, H2, and Hero stat MUST use CSS `clamp()` so headlines scale smoothly without awkward word breaks or overflow on `375px`.
- **Navigation Behavior:**
  - Desktop (`>= 768px`): Horizontal sticky top bar (`#06070E` with subtle bottom border), logo left, 5 page links center, primary `#ACF39D` CTA button right.
  - Mobile (`< 768px`): Collapses into a **full-screen slide-out menu drawer** (`#06070E`) triggered by an accessible hamburger button (`aria-expanded`, `aria-controls`). Every interactive link, filter chip, and button MUST have a minimum tap target of **`44px x 44px`**.
- **Map Responsiveness (`mapa.html`):**
  - Desktop (`>= 1024px`): Split layout — scrollable filterable location list on the left (`38%` width), interactive Leaflet map on the right (`62%` width), locked to `70vh` height.
  - Mobile/Tablet (`< 1024px`): Stack the map on top (`55vh` height) with location cards stacked below.
  - **Scroll-Hijack Prevention:** Disable Leaflet `scrollWheelZoom` by default and enable it only when the user clicks/taps the map (or interacts with a clear *"Ativar zoom no mapa"* overlay/behavior) so vertical page scrolling on mobile and desktop is never trapped.

## 6. Accessibility & Engineering Discipline
- Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`) on every page.
- Visible **"Saltar para o conteúdo principal"** skip link on keyboard focus.
- Clear `:focus-visible` outlines (`2px solid #ACF39D` on dark, `2px solid #29524A` on light).
- All filter buttons, icon-only buttons, and modal triggers have proper `aria-label` / `aria-pressed` states.
- Keep edits surgical: never break existing pages or shared navigation when adding a new feature.