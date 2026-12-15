/**
 * Destinations directory controller.
 * Provides live keyword search, category and trip-duration filtering,
 * and an accessible native <dialog> field-notes inspector.
 */
(function () {
  "use strict";

  const SITE_DETAILS = {
    "ankober-palace": {
      category: "Heritage",
      title: "Ankober Historic Ridge & Palace",
      image: "images/ankober-palace.jpg",
      alt: "Fieldstone and timber buildings on the Ankober hilltop ridge beside a paved footpath",
      distance: "42 km east of Debre Birhan | Elevation ~2,950 m",
      route: "Regular minibuses depart Debre Birhan bus station toward Aliyu Amba / Ankober via Gorebela.",
      notes: "Allow half to a full day. Morning hours usually offer clear views east toward the Rift Valley before afternoon clouds rise along the ridge."
    },
    "menz-guassa": {
      category: "Nature",
      title: "Menz Guassa Community Conservation Area",
      image: "images/menz-guassa.jpg",
      alt: "Golden Guassa tussock grass moorland with giant lobelia plants on the Menz Guassa plateau",
      distance: "135 km north of Debre Birhan | Elevation 3,200 m to 3,600 m",
      route: "Take a morning bus from Debre Birhan toward Mehal Meda and coordinate entry at the community conservation office.",
      notes: "Bring thermal layers, rain protection, and sturdy walking shoes. Entry permits and local community guides are arranged at the gate."
    },
    "debre-birhan-church": {
      category: "Heritage",
      title: "Debre Birhan Selassie Historic Church",
      image: "images/debre-birhan-church.jpg",
      alt: "Circular stone Ethiopian Orthodox church surrounded by dry-stone wall and olive trees in Debre Birhan",
      distance: "Central Debre Birhan | Elevation ~2,840 m",
      route: "Accessible on foot or by short town Bajaj ride from the main highway and university campus.",
      notes: "Wear modest clothing, remove shoes where posted before entering church interiors, and ask permission prior to photography."
    },
    "wof-washa": {
      category: "Nature",
      title: "Wof Washa Natural Forest",
      image: "images/wof-washa-forest.jpg",
      alt: "Moss-covered ancient juniper trees along an earthen footpath in Wof Washa Natural Forest",
      distance: "38 km east of Debre Birhan | Elevation 2,400 m to 3,300 m",
      route: "Reached along the Debre Birhan–Ankober corridor near Keyet and Mescha trailheads.",
      notes: "Forest paths are steep and damp after rain. Travel with a local guide familiar with trail junctions and bird habitats."
    },
    "wool-weaving": {
      category: "Culture & Craft",
      title: "Debre Birhan Wool Weaving Workshops",
      image: "images/debre-birhan-weaving.jpg",
      alt: "Handloom weaver working beside stacked striped sheep-wool blankets in Debre Birhan",
      distance: "Debre Birhan town | Elevation ~2,840 m",
      route: "Short Bajaj ride or walk along town artisan quarters and traditional textile markets.",
      notes: "Visitors can observe natural sheep-wool sorting, hand-spinning, and wooden loom weaving, particularly active during Saturday market hours."
    },
    "gemassa-gedel": {
      category: "Nature",
      title: "Gemassa Gedel Escarpment Overlook",
      image: "images/gemassa-gedel.jpg",
      alt: "Basalt cliff edge at Gemassa Gedel overlooking terraced canyon valleys in North Shewa",
      distance: "22 km north of Debre Birhan | Elevation ~3,100 m",
      route: "Accessible via local transport north of Debre Birhan followed by a short walk along open grassland.",
      notes: "Keep a safe distance from sheer cliff edges, especially in strong highland wind or fog, and carry drinking water."
    }
  };

  const form = document.getElementById("destination-filter-form");
  const searchInput = document.getElementById("site-search");
  const accessSelect = document.getElementById("access-filter");
  const categoryButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll("#destinations-grid .card"));
  const summaryEl = document.getElementById("results-summary");
  const noResultsEl = document.getElementById("no-results");
  const resetBtn = document.getElementById("reset-filters-btn");

  const dialog = document.getElementById("site-detail-dialog");
  const dialogCategory = document.getElementById("dialog-category");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogImage = document.getElementById("dialog-image");
  const dialogDistance = document.getElementById("dialog-distance");
  const dialogRoute = document.getElementById("dialog-route");
  const dialogNotes = document.getElementById("dialog-notes");
  const dialogPlanLink = document.getElementById("dialog-plan-link");

  if (!form || !searchInput || !accessSelect || !cards.length) {
    return;
  }

  let activeCategory = "all";

  /**
   * Filter cards by current search query, category button, and trip duration.
   */
  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const access = accessSelect.value;
    let visibleCount = 0;

    cards.forEach((card) => {
      const cardCategory = card.dataset.category || "";
      const cardAccess = card.dataset.access || "";
      const textBlob = `${card.textContent} ${card.dataset.keywords || ""}`.toLowerCase();

      const matchesCategory = activeCategory === "all" || cardCategory === activeCategory;
      const matchesAccess = access === "all" || cardAccess === access;
      const matchesQuery = query === "" || textBlob.includes(query);

      const isVisible = matchesCategory && matchesAccess && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    summaryEl.textContent = `Showing ${visibleCount} of ${cards.length} destinations.`;
    noResultsEl.hidden = visibleCount > 0;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
  });

  searchInput.addEventListener("input", applyFilters);
  accessSelect.addEventListener("change", applyFilters);

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";
      categoryButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn === button));
      });
      applyFilters();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      accessSelect.value = "all";
      activeCategory = "all";
      categoryButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.category === "all"));
      });
      applyFilters();
      searchInput.focus();
    });
  }

  // Native <dialog> inspector for detailed visitor field notes
  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll(".detail-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const siteKey = trigger.dataset.site;
        const info = SITE_DETAILS[siteKey];
        if (!info) return;

        dialogCategory.textContent = info.category;
        dialogTitle.textContent = info.title;
        dialogImage.src = info.image;
        dialogImage.alt = info.alt;
        dialogDistance.textContent = info.distance;
        dialogRoute.textContent = info.route;
        dialogNotes.textContent = info.notes;
        dialogPlanLink.href = `plan-visit.html?site=${encodeURIComponent(siteKey)}#budget-calculator`;

        dialog.showModal();
      });
    });
  }

  applyFilters();
})();
