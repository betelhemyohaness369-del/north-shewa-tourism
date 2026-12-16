/**
 * Visit planner controller.
 * Manages accessible seasonal tabs, the Ethiopian Birr (ETB) trip estimator,
 * and post-interaction accessible form validation.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Accessible Seasonal Tabs (Arrow keys, Home/End, hidden="until-found")
     ------------------------------------------------------------------------ */
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) =>
      document.querySelector(`[aria-labelledby="${tab.id}"]`)
    );

    function activateTab(nextTab, moveFocus) {
      tabs.forEach((tab, index) => {
        const isSelected = tab === nextTab;
        tab.setAttribute("aria-selected", String(isSelected));
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");
        const panel = panels[index];
        if (panel) {
          if (isSelected) {
            panel.removeAttribute("hidden");
            panel.setAttribute("tabindex", "0");
          } else {
            panel.setAttribute("hidden", "until-found");
            panel.removeAttribute("tabindex");
          }
        }
      });
      if (moveFocus) {
        nextTab.focus();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab, false));

      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });

      const panel = panels[index];
      if (panel) {
        panel.addEventListener("beforematch", () => activateTab(tab, false));
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Trip Cost Estimator (ETB)
     ------------------------------------------------------------------------ */
  const SITE_RATES = {
    "ankober-palace": {
      label: "Ankober Historic Ridge & Palace",
      publicTransportPerPerson: 200,
      charterPerVehicle: 2200,
      entryPerPerson: 150,
      guideGroupFee: 400
    },
    "menz-guassa": {
      label: "Menz Guassa Community Conservation Area",
      publicTransportPerPerson: 550,
      charterPerVehicle: 4500,
      entryPerPerson: 350,
      guideGroupFee: 650
    },
    "debre-birhan-church": {
      label: "Debre Birhan Selassie Historic Church",
      publicTransportPerPerson: 60,
      charterPerVehicle: 600,
      entryPerPerson: 100,
      guideGroupFee: 250
    },
    "wof-washa": {
      label: "Wof Washa Natural Forest",
      publicTransportPerPerson: 220,
      charterPerVehicle: 2400,
      entryPerPerson: 200,
      guideGroupFee: 500
    },
    "wool-weaving": {
      label: "Debre Birhan Wool Weaving Workshops",
      publicTransportPerPerson: 60,
      charterPerVehicle: 550,
      entryPerPerson: 0,
      guideGroupFee: 200
    },
    "gemassa-gedel": {
      label: "Gemassa Gedel Escarpment Overlook",
      publicTransportPerPerson: 160,
      charterPerVehicle: 1800,
      entryPerPerson: 50,
      guideGroupFee: 350
    }
  };

  const budgetForm = document.getElementById("budget-form");
  const calcSite = document.getElementById("calc-site");
  const calcTravelers = document.getElementById("calc-travelers");
  const travelerDecBtn = document.getElementById("traveler-dec");
  const travelerIncBtn = document.getElementById("traveler-inc");
  const calcGuide = document.getElementById("calc-guide");
  const totalTextEl = document.getElementById("budget-total-text");
  const perPersonEl = document.getElementById("budget-per-person");
  const budgetBarEl = document.getElementById("budget-bar");
  const breakdownListEl = document.getElementById("budget-breakdown-list");

  function formatEtb(amount) {
    return `${Math.round(amount).toLocaleString("en-US")} ETB`;
  }

  function updateBudgetEstimate() {
    if (!budgetForm || !calcSite || !calcTravelers) return;

    const siteData = SITE_RATES[calcSite.value] || SITE_RATES["ankober-palace"];
    const rawTravelers = Number.parseInt(calcTravelers.value, 10);
    const travelers = Number.isNaN(rawTravelers)
      ? 1
      : Math.min(20, Math.max(1, rawTravelers));

    const durationInput = budgetForm.querySelector('input[name="duration"]:checked');
    const duration = durationInput ? durationInput.value : "half";

    const transportInput = budgetForm.querySelector('input[name="transport"]:checked');
    const transportMode = transportInput ? transportInput.value : "public";

    const transportCost =
      transportMode === "charter"
        ? Math.ceil(travelers / 4) * siteData.charterPerVehicle
        : travelers * siteData.publicTransportPerPerson;

    const guideFee = calcGuide && calcGuide.checked ? siteData.guideGroupFee : 0;
    const entryAndGuideCost = travelers * siteData.entryPerPerson + guideFee;

    const dailyMealRate = 450;
    const mealDays = duration === "overnight" ? 2 : duration === "full" ? 1 : 0.7;
    const mealCost = travelers * dailyMealRate * mealDays;

    const lodgingRatePerPerson = 1100;
    const lodgingCost = duration === "overnight" ? travelers * lodgingRatePerPerson : 0;

    const totalCost = transportCost + entryAndGuideCost + mealCost + lodgingCost;
    const perPerson = totalCost / travelers;

    totalTextEl.textContent = `Estimated Total: ${formatEtb(totalCost)}`;
    perPersonEl.textContent = `Approximate share: ${formatEtb(perPerson)} per person (${travelers} ${travelers === 1 ? "traveler" : "travelers"})`;

    if (budgetBarEl && totalCost > 0) {
      budgetBarEl.style.setProperty("--w-transport", String(Math.round((transportCost / totalCost) * 100)));
      budgetBarEl.style.setProperty("--w-entry", String(Math.round((entryAndGuideCost / totalCost) * 100)));
      budgetBarEl.style.setProperty("--w-meals", String(Math.round((mealCost / totalCost) * 100)));
      budgetBarEl.style.setProperty("--w-lodging", String(Math.round((lodgingCost / totalCost) * 100)));
    }

    breakdownListEl.innerHTML = "";
    const lines = [
      `Round-trip transport (${transportMode === "charter" ? "private vehicle" : "public minibus"}): ${formatEtb(transportCost)}`,
      `Site entry & local guide: ${formatEtb(entryAndGuideCost)}`,
      `Meals & refreshments: ${formatEtb(mealCost)}`,
      `Overnight lodging: ${formatEtb(lodgingCost)}`
    ];
    lines.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      breakdownListEl.appendChild(li);
    });
  }

  // Pre-select site if navigated from destinations.html?site=...
  const params = new URLSearchParams(window.location.search);
  const requestedSite = params.get("site");
  if (requestedSite && SITE_RATES[requestedSite] && calcSite) {
    calcSite.value = requestedSite;
    const inquirySite = document.getElementById("inquiry-site");
    if (inquirySite) {
      inquirySite.value = SITE_RATES[requestedSite].label;
    }
  }

  if (budgetForm) {
    budgetForm.addEventListener("submit", (event) => {
      event.preventDefault();
      updateBudgetEstimate();
    });

    budgetForm.addEventListener("change", updateBudgetEstimate);
    budgetForm.addEventListener("input", (event) => {
      if (event.target === calcTravelers) {
        updateBudgetEstimate();
      }
    });

    if (travelerDecBtn && travelerIncBtn && calcTravelers) {
      travelerDecBtn.addEventListener("click", () => {
        const current = Number.parseInt(calcTravelers.value, 10) || 1;
        calcTravelers.value = String(Math.max(1, current - 1));
        updateBudgetEstimate();
      });

      travelerIncBtn.addEventListener("click", () => {
        const current = Number.parseInt(calcTravelers.value, 10) || 1;
        calcTravelers.value = String(Math.min(20, current + 1));
        updateBudgetEstimate();
      });
    }

    updateBudgetEstimate();
  }

  // Allow route matrix table buttons to prefill estimator and inquiry destination
  document.querySelectorAll("[data-select-site]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const siteKey = btn.dataset.selectSite;
      if (!siteKey || !SITE_RATES[siteKey] || !calcSite) return;

      calcSite.value = siteKey;
      updateBudgetEstimate();

      const inquirySite = document.getElementById("inquiry-site");
      if (inquirySite) {
        inquirySite.value = SITE_RATES[siteKey].label;
      }

      const calcSection = document.getElementById("budget-calculator");
      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (calcSection) {
        calcSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
      calcSite.focus();
    });
  });

  /* ------------------------------------------------------------------------
     3. Accessible Inquiry Form Validation & ARIA Synchronization
     ------------------------------------------------------------------------ */
  const inquiryForm = document.getElementById("inquiry-form");
  const visitDateInput = document.getElementById("visit-date");
  const inquiryStatus = document.getElementById("inquiry-status");

  if (!inquiryForm) return;

  // Set local minimum date to today
  function getTodayIsoLocal() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  if (visitDateInput) {
    visitDateInput.min = getTodayIsoLocal();
  }

  // Centralized polite live-region announcer for post-interaction validation
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.className = "visually-hidden";
  document.body.append(announcer);

  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const submittedFlagged = new WeakSet();
  const fallbackDirty = new WeakMap();
  const supportsUserInvalid =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("selector(:user-invalid)");

  function linkError(el, shown) {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) {
      el.setAttribute("aria-describedby", ids.join(" "));
    } else {
      el.removeAttribute("aria-describedby");
    }
  }

  function spokenText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  function announceError(el) {
    const errorEl = document.getElementById(el.dataset.error);
    if (!errorEl) return;
    const labelText = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = labelText + spokenText(errorEl);
    }, 500);
  }

  function checkCustomRules(el) {
    if (el === visitDateInput && el.value) {
      const minDate = getTodayIsoLocal();
      if (el.value < minDate) {
        el.setCustomValidity("Select today or a future arrival date.");
      } else {
        el.setCustomValidity("");
      }
    }
  }

  function syncAria(el, shouldAnnounce) {
    if (!el.matches?.("input, select, textarea")) return;
    checkCustomRules(el);

    let isInvalid = false;
    if (submittedFlagged.has(el)) {
      isInvalid = !el.validity.valid;
      el.classList.toggle("user-invalid-fallback", isInvalid);
      if (!isInvalid) {
        submittedFlagged.delete(el);
      }
    } else if (supportsUserInvalid) {
      isInvalid = el.matches(":user-invalid");
    } else {
      const state = fallbackDirty.get(el);
      if (state && state.hasBlurred) {
        isInvalid = !el.validity.valid;
        el.classList.toggle("user-invalid-fallback", isInvalid);
        el.classList.toggle("user-valid-fallback", !isInvalid);
      }
    }

    if (isInvalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.classList.remove("user-invalid-fallback");
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  }

  const fields = Array.from(
    inquiryForm.querySelectorAll("input, select, textarea")
  );
  fields.forEach((field) => field.setAttribute("aria-invalid", "false"));

  inquiryForm.addEventListener(
    "blur",
    (event) => {
      const target = event.target;
      if (!supportsUserInvalid && target.matches?.("input, select, textarea")) {
        const state = fallbackDirty.get(target) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        fallbackDirty.set(target, state);
      }
      syncAria(target, true);
    },
    true
  );

  inquiryForm.addEventListener("input", (event) => {
    const target = event.target;
    if (!supportsUserInvalid && target.matches?.("input, select, textarea")) {
      const state = fallbackDirty.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      fallbackDirty.set(target, state);
    }
    checkCustomRules(target);
    if (target.hasAttribute("aria-invalid")) {
      syncAria(target, false);
    }
  });

  inquiryForm.addEventListener(
    "change",
    (event) => {
      const target = event.target;
      if (!supportsUserInvalid && target.matches?.("input, select, textarea")) {
        fallbackDirty.set(target, { hasInteracted: true, hasBlurred: true });
      }
      syncAria(target, true);
    },
    true
  );

  inquiryForm.addEventListener(
    "invalid",
    (event) => {
      const target = event.target;
      if (!supportsUserInvalid) {
        fallbackDirty.set(target, { hasInteracted: true, hasBlurred: true });
      }
      announced.add(target);
      syncAria(target, false);
    },
    true
  );

  inquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach((field) => checkCustomRules(field));

    if (!inquiryForm.checkValidity()) {
      // Trigger :user-invalid and invalid listeners cleanly, then focus first error
      let firstInvalid = null;
      fields.forEach((field) => {
        if (!field.validity.valid) {
          submittedFlagged.add(field);
          field.classList.add("user-invalid-fallback");
          field.setAttribute("aria-invalid", "true");
          linkError(field, true);
          flagged.add(field);
          if (!firstInvalid) firstInvalid = field;
        }
      });

      inquiryStatus.hidden = false;
      inquiryStatus.className = "status-box status-box--error";
      inquiryStatus.textContent =
        "Please review the highlighted fields above before submitting your visit inquiry.";

      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const formData = new FormData(inquiryForm);
    const visitorName = String(formData.get("visitor_name") || "").trim();
    const chosenSite = String(formData.get("inquiry_site") || "").trim();
    const arrivalDate = String(formData.get("visit_date") || "").trim();
    const referenceCode = `NS-${Math.floor(1000 + Math.random() * 9000)}`;

    inquiryStatus.hidden = false;
    inquiryStatus.className = "status-box status-box--success";
    inquiryStatus.innerHTML = "";

    const heading = document.createElement("strong");
    heading.textContent = `Inquiry Prepared (${referenceCode})`;
    const message = document.createElement("p");
    message.textContent = `Thank you, ${visitorName}. Your planning request for ${chosenSite} on ${arrivalDate} passed validation. Note: this academic website validates inquiries client-side without transmitting data to an external server.`;

    inquiryStatus.append(heading, message);
    inquiryForm.reset();

    fields.forEach((field) => {
      fallbackDirty.delete(field);
      submittedFlagged.delete(field);
      field.classList.remove("user-invalid-fallback", "user-valid-fallback");
      field.setAttribute("aria-invalid", "false");
      linkError(field, false);
      flagged.delete(field);
      announced.delete(field);
    });
  });
})();
