# Testing and Quality Checking Checklist

All checks below were executed against the completed static site served locally via Python HTTP server (`http://127.0.0.1:8123/`) at desktop (`1280x800`) and mobile (`375x812`) viewports.

## 1. Functional and Visual Verification Log

| Test ID | Area / Page | Test Performed | Expected Result | Actual Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | All 4 Pages (`1280x800`) | Load `index.html`, `destinations.html`, `plan-visit.html`, and `about.html`; inspect network requests and browser console. | All pages return HTTP 200 with 0 console errors and 0 failed resource loads. | All 4 pages and assets returned HTTP 200; 0 console errors and 0 failed network requests observed. | Pass |
| T-02 | Images (`index.html`, `destinations.html`) | Verify every `<img>` loads with non-zero rendered dimensions and proper aspect ratio. | All visible images render cleanly without broken links or distortion. | 5/5 images on `index.html` and 6/6 card images (plus dialog image on open) on `destinations.html` loaded with HTTP 200 and expected 16:9 bounding boxes. | Pass |
| T-03 | Responsive Desktop Layout (`1280x800`) | Check navigation bar mode and horizontal scroll width across all 4 pages. | Header displays inline (`.site-header.is-wide`), and `scrollWidth <= clientWidth` (no horizontal overflow). | All 4 pages rendered `.site-header.is-wide`; `html`/`body` width measured `1265 px` (`x: 0`, 15 px vertical scrollbar) with zero horizontal shift after horizontal wheel checks. | Pass |
| T-04 | Responsive Mobile Layout (`375x812`) | Check navigation collapse, menu popover toggle, and page width across all 4 pages. | Header drops `.is-wide`, shows `Menu` button, opens 4-link popover, and prevents horizontal overflow. | All 4 pages measured `360 px` width (`x: 0`, zero overflow); clicking `Menu` on `index.html` set `aria-expanded="true"` and opened all 4 navigation links (`282 x 46.38 px`). | Pass |
| T-05 | Destinations Filtering (`destinations.html`) | Click `Nature` filter, switch to `All Sites`, search `"ankober"`, search `"zzzzzz"`, then click `Reset All Filters`. | Counts and visible cards update dynamically; empty state shows at 0 results and resets to 6/6. | `Nature` showed 3 of 6 cards; `"ankober"` showed 2 of 6 cards; `"zzzzzz"` displayed `#no-results`; reset button restored `"Showing 6 of 6 destinations."` | Pass |
| T-06 | Field-Notes Modal (`destinations.html`) | Click `Read field notes` on Ankober card, inspect modal contents, and click `Close`. | Native `<dialog>` opens with image, distance, access route, and closes cleanly on submit. | Dialog opened (`<dialog open>`) with Ankober photo (`575 x 323.44 px`), details, and `plan-visit.html` link; `Close` dismissed the modal. | Pass |
| T-07 | Seasonal Tabs (`plan-visit.html`) | Click `Kiremt Rainy Season (Jun to Sep)` tab after initial Dry Season load. | Selected tab receives `aria-selected="true"`, Kiremt panel displays, Dry panel hides. | Clicking Kiremt tab switched `aria-selected="true"` and revealed Kiremt panel while hiding Dry Season panel. | Pass |
| T-08 | Trip Cost Estimator & Route Loader (`plan-visit.html`) | Click `Load` on `Menz Guassa Reserve` in Route Matrix, click `#traveler-inc` (`2 -> 4`), select `Overnight trip` and `Private car or 4x4 charter` choice cards. | Route action loads `menz-guassa` across estimator and inquiry select; stepper and choice cards update ETB total and dark summary card bar. | Loaded `menz-guassa` cleanly on a single line (`523.84 x 50.77 px`); incremented travelers `2 -> 4`; updated total to `14,550 ETB` (`3,638 ETB/person`) and `#budget-bar` (`31 / 14 / 25 / 30`). | Pass |
| T-09 | Inquiry Form Validation (`plan-visit.html`) | Submit `#inquiry-form` empty, then submit valid sample visitor details. | Empty submit displays error banner and sets `aria-invalid="true"`; valid submit resets errors and prints confirmation reference. | Empty submit showed error status and per-field errors; valid submit printed `Inquiry Prepared (NS-9536)` and cleared invalid flags. | Pass |
| T-10 | Parallax Scroll Depth (`index.html`, `1280x800` & `375x812`) | Scroll down `~350 px` through `.parallax-hero` and `.parallax-band`; check mobile vertical clearance above `.stats-list--dock`. | Background and foreground layers move at distinct speeds without edge gaps or text overlap. | At `~350 px` scroll, `.parallax-hero__bg` shifted `+73.28 px` and `.parallax-hero__content` shifted `-20.26 px` relative to `.parallax-hero`; mobile `.parallax-hero__meta` maintained a `36 px` vertical gap above `.stats-list--dock`. | Pass |

---

## 2. Issues Identified and Corrected During Development

1. **CSS Grid Overriding `[hidden]` on Filtered Cards (`css/styles.css`):**
   - *Cause:* `.card` uses `display: grid`, which in CSS specificity overrides the browser's default user-agent `[hidden] { display: none; }` rule when JavaScript sets `card.hidden = true`.
   - *Correction:* Added an explicit `[hidden] { display: none !important; }` rule in `css/styles.css` so filtered destination cards and hidden status containers reliably hide across all browsers.

2. **Post-Submit Error Cleanup on Inquiry Fields (`js/planner.js`):**
   - *Cause:* When `novalidate` is active and a user submits an empty form, `.user-invalid-fallback` highlights untouched invalid fields; if only `:user-invalid` were checked on subsequent `input` events, the fallback error class could linger until blur.
   - *Correction:* Added a `submittedFlagged` `WeakSet` so fields flagged during a failed submit check `!el.validity.valid` on input and immediately clear `user-invalid-fallback` and `aria-invalid="true"` once corrected.

3. **Static Inline Style Removal (`index.html`, `destinations.html`, `js/planner.js`, `css/styles.css`):**
   - *Cause:* Initial form group spacing on the filter bar, dialog header spacing, confirmation paragraph spacing, and section spacing used inline `style` attributes.
   - *Correction:* Moved all spacing rules into external classes inside `css/styles.css` (`.filter-controls .field`, `.dialog-header`, `.dialog-actions`, `.section--compact-top`, and `.status-box p`).

4. **Hero Framing, Mobile Menu Opacity & Initial Viewport Reveal (`css/styles.css`, `js/navigation.js`):**
   - *Cause:* Translucent `.site-menu` allowed faint underlying text bleed-through on mobile; dark background behind `.hero-figure` left a 1px dark edge along the rounded top image; and `0.92 * viewportHeight` threshold initially kept stat cards hidden near the fold edge on desktop.
   - *Correction:* Set `.site-menu` to opaque `var(--color-bg-surface)`, removed `.hero-figure` dark fallback background in favor of a soft light rim border, and set initial reveal threshold to `rect.top < viewportHeight` so top-fold stat cards render immediately.

5. **Mobile Table `<caption>` Width & Estimator Destination Wrapping (`css/styles.css`, `plan-visit.html`):**
   - *Cause:* Inside `.table-wrapper--responsive` at `@container (width < 600px)`, `caption` was omitted from `display: block`, causing narrow wrapping; placing `#calc-site` side-by-side with `#calc-travelers` wrapped long destination names.
   - *Correction:* Added `caption` to the `@container (width < 600px)` block display rule (`326 px` full width on `375 px` mobile) and placed `#calc-site` full-width above the traveler stepper row.
