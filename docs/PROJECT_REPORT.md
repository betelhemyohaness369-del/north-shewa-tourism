# Project Report: North Shewa Visitor and Heritage Guide

**Course:** Internet and Web Programming I  
**Institution:** Debre Birhan University, College of Computing, Department of Information System  
**Instructor:** Abay. S  
**Group Size:** 5 (Member 1 to Member 5)

---

## 1. Project Identification

- **Project Title:** North Shewa Visitor and Heritage Guide
- **Project Folder:** `north-shewa-tourism`
- **Group Members (Replace Placeholders Before Final Submission):**
  - Member 1 (Site Shell, CSS Architecture, Navigation & Home Page)
  - Member 2 (Destinations Directory, Live Search/Filter & Field-Notes Dialog)
  - Member 3 (Visit Planner, Seasonal Tabs, Route Table, ETB Budget Calculator & Form Validation)
  - Member 4 (About & Documentation Page, Media Optimization & Source Citations)
  - Member 5 (Testing, Quality Verification, Git Workflow & Project Report)

---

## 2. Brief Description and Problem Statement

### Problem Statement
Visitors, university students, and researchers traveling around Debre Birhan and the wider North Shewa Zone frequently rely on word-of-mouth directions because regional visitor information is fragmented. Basic planning questions—such as distances from Debre Birhan town, altitude differences, seasonal mud or chill conditions, public minibus routes, and expected Ethiopian Birr (ETB) trip costs—are difficult to check in one consistent, mobile-accessible reference.

### Purpose and Intended Users
The website provides a fast, offline-capable four-page tourism information portal tailored to:
1. **University students and academic groups** organizing field visits or weekend excursions near Debre Birhan.
2. **Domestic and regional visitors** comparing heritage sites, natural reserves, and artisan weaving workshops.
3. **Budget-conscious travelers** estimating shared transport, guide, meal, and lodging costs in ETB before traveling.

---

## 3. Website Structure and Key Features

The site consists of four connected HTML5 pages sharing a consistent header, navigation bar, stylesheet, and footer:

1. **`index.html` (Home Overview):** Presents a full-bleed layered parallax hero over the Ankober escarpment, an overlapping frosted quick-facts dock (`Debre Birhan`, `130 km`, `2,600–3,600 m`, `Oct–May`), three featured destination cards, and a mid-page Wof Washa forest parallax planning band.
2. **`destinations.html` (Destinations Directory):** Lists six regional destinations (`Ankober Historic Ridge & Palace`, `Menz Guassa Community Conservation Area`, `Debre Birhan Selassie Historic Church`, `Wof Washa Natural Forest`, `Debre Birhan Wool Weaving Workshops`, and `Gemassa Gedel Escarpment Overlook`) with live keyword search, category toggles, trip-duration filtering, empty-state reset, and a modal field-notes dialog linking directly into the trip cost calculator.
3. **`plan-visit.html` (Visit Planner & Inquiry):** Features a Menz Guassa parallax sub-hero with quick-jump navigation pills, a reading scroll-progress bar, a structured seasonal advice tab panel (`Dry Season`, `Kiremt Rainy Season`, `Market & Cultural Days`), a responsive route matrix with one-click estimator loading, a modernized ETB Trip Budget Estimator (branded select, traveler stepper, choice cards, and dark-pine financial breakdown card), and a paired-grid validated Guided Visit Inquiry Form.
4. **`about.html` (About & Documentation):** Documents the problem statement, user scope, division of work across Members 1–5, technical stack summary, accessibility standards, and media/source citations.

---

## 4. How HTML, CSS, and JavaScript Are Used

### 4.1 Semantic HTML5 (`index.html`, `destinations.html`, `plan-visit.html`, `about.html`)
- **Document Landmarks:** Every page follows `<!DOCTYPE html>` with `<html lang="en">`, a keyboard skip link (`Skip to main content`), `<header>`, `<nav aria-label="Primary">`, `<main>`, `<section>`, `<article>`, and `<footer>`.
- **Headings, Media, and Data:** Each page uses one `<h1>` (`id="main-content"`), sequential `<h2>`/`<h3>` levels, `<figure>`/`<figcaption>`, explicit `width` and `height` attributes on all `<img>` tags (with `fetchpriority="high"` on the hero image and `loading="lazy"` on below-the-fold cards), `<search>` around directory controls, native `<dialog>` for field notes, and semantic `<table>` elements with `<caption>`, `<thead>`, and `<th scope="col|row">`.
- **Accessible Form Markup:** Every control on `plan-visit.html` and `destinations.html` pairs an explicit `<label for="...">` with matching `id` and `name` attributes, places format hints above inputs via `aria-describedby`, and groups radio/checkbox choices inside `<fieldset>` and `<legend>`.

### 4.2 External CSS3 (`css/styles.css`)
- **Design System and Box Model:** CSS custom properties in `:root` define the warm limestone ground (`#f7f5f0`), crisp white card surfaces, cedar green (`#1c4a37`), terracotta accent (`#9a4725`), pill geometry (`9999px`) on buttons/chips/tabs, soft `1rem`–`1.75rem` radii on cards/modals, layered warm shadows, and `box-sizing: border-box`.
- **Typography and Readability:** Pairs Google Fonts (`Newsreader` serif display and `Plus Jakarta Sans` UI body, with `Georgia` and `Segoe UI` offline fallbacks), fluid `clamp()` sizing, unitless `line-height: 1.65`, `65ch` prose line limits, tabular figures on cost breakdowns, and high-contrast `:focus-visible` outlines.
- **Responsive Layout & Smooth Motion:** Combines a frosted translucent sticky header (`::before` `backdrop-filter`), CSS Grid, `@container` queries on `.feature-card` and `.table-wrapper--responsive`, CSS Scroll-Driven Animations (`scroll(root block)` and `view-timeline`) gated behind `@supports ((animation-timeline: view()) and (animation-range: entry))`, `@supports (appearance: base-select)` branded select styling, choice cards styled via `:has(> :checked)` without layout shift, `@starting-style` + `transition-behavior: allow-discrete` entry/exit animations for popovers and `<dialog>`, smooth card hover image scaling (`overflow: clip`), and `prefers-reduced-motion` safeguards.
- **Post-Interaction Validation Styling:** Styles invalid fields with `:is(:user-invalid, .user-invalid-fallback)` and adjacent `.error-msg` blocks so required fields are never flagged red before user interaction.

### 4.3 Vanilla JavaScript (`js/navigation.js`, `js/parallax.js`, `js/destinations.js`, `js/planner.js`)
1. **Adaptive Navigation & Scroll Reveal (`js/navigation.js`):** Uses a `ResizeObserver` on `.site-header` and `#site-menu` to toggle `.is-wide` vs. mobile `popover="auto"`, toggles `.is-scrolled` header elevation on scroll, and reveals below-the-fold `[data-reveal]` blocks smoothly via `IntersectionObserver`.
2. **Progressive Parallax Fallback (`js/parallax.js`):** Checks `CSS.supports('(animation-timeline: view()) and (animation-range: entry)')` and `prefers-reduced-motion`; browsers supporting native scroll-driven animations run purely on the CSS compositor thread, while fallback browsers drive `.parallax-hero` and `.parallax-band` layer transforms via `IntersectionObserver` + `requestAnimationFrame`.
3. **Destination Filtering & Field Notes Dialog (`js/destinations.js`):** Filters cards in real time by search text, category button (`aria-pressed`), and duration dropdown; updates a polite `aria-live` count; manages the empty-state reset button; and populates/opens the native `<dialog>` (`showModal()`) with a `plan-visit.html?site=...` deep link.
4. **Seasonal Tabs, Trip Cost Calculator & Accessible Form Validation (`js/planner.js`):**
   - Implements WAI-ARIA `tablist`/`tab`/`tabpanel` switching with `ArrowLeft`, `ArrowRight`, `Home`, `End`, and `beforematch` support.
   - Reads URL query parameters (`?site=...`), calculates total and per-person ETB breakdowns across transport mode, travelers, duration, and local guide selection, and updates `#budget-output` plus proportional `#budget-bar` segments.
   - Validates `#inquiry-form` fields (name length, email format, 10-digit Ethiopian phone format, non-past local date, and required destination), links error descriptions dynamically via `aria-describedby` and `aria-invalid`, announces errors after blur through a single polite live region, moves focus to the first invalid control on failed submission, and displays a confirmation reference on valid submission.

---

## 5. Sources and Citations

- **Photography Assets (`images/*.jpg`):** Custom documentary-style regional visuals generated for this academic project using Nano Banana AI image generation and sized/compressed locally with Python Pillow. No third-party stock images, templates, or external CSS/JS libraries were copied.
- **Web Typography:** *Newsreader* and *Plus Jakarta Sans* loaded via Google Fonts (`display=swap`) with system-UI and Georgia offline fallbacks.
- **Regional Reference Information:** Locations, approximate distances from Debre Birhan, elevations, and seasonal climate patterns reflect general geographical knowledge of North Shewa Zone (Debre Birhan, Ankober, Menz Guassa, and Wof Washa).
