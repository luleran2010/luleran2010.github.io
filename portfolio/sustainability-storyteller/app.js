(() => {
  "use strict";

  const announcer = document.getElementById("live-announcer");
  let announceTimer = null;

  function announce(message) {
    if (!announcer || !message) return;
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      announcer.textContent = "";
      window.requestAnimationFrame(() => {
        announcer.textContent = message;
      });
    }, 60);
  }

  /* 1. Native <dialog> light-dismiss fallback for browsers without closedby */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });
  }

  /* 2. Hero App Window Sidebar View Switcher */
  const appNavBtns = document.querySelectorAll("[data-app-view]");
  const appPanels = document.querySelectorAll("[data-view-panel]");

  appNavBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-app-view");
      appNavBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      appPanels.forEach((p) => {
        p.hidden = p.getAttribute("data-view-panel") !== target;
      });
      announce(`Showing ${btn.textContent.trim()} view in app preview.`);
    });
  });

  /* 3. Hero FuelEU Stacked Bar Segment Inspector */
  const barSegmentsInfo = {
    wtt: "WtT 16.40 gCO2eq/MJ (18.2%) — MGO & LNG upstream fuel production emissions.",
    ttw: "TtW 73.61 gCO2eq/MJ (81.8%) — Onboard combustion & methane slip emissions.",
    limit: "2025 FuelEU limit: 89.3368 gCO2eq/MJ — V01 Nordic Tern (90.01) sits 0.67 above target."
  };
  const barDetail = document.getElementById("bar-detail-text");
  const legendBtns = document.querySelectorAll(".legend-btn[data-bar-seg]");

  document.querySelectorAll("[data-bar-seg]").forEach((el) => {
    el.addEventListener("click", () => {
      const seg = el.getAttribute("data-bar-seg");
      if (!barSegmentsInfo[seg] || !barDetail) return;
      legendBtns.forEach((lb) => lb.setAttribute("aria-pressed", String(lb.getAttribute("data-bar-seg") === seg)));
      barDetail.textContent = barSegmentsInfo[seg];
      announce(barSegmentsInfo[seg]);
    });
  });

  /* 4. System Architecture Diagram Inspector */
  const archInfo = {
    corpus: {
      label: "CORPUS LAYER",
      desc: "Ingests company profile YAML, Markdown reports, EPDs, voyage CSVs, and customer emails into one project-scoped catalog."
    },
    rag: {
      label: "KNOWLEDGE LAYER (RAG)",
      desc: "Indexes unstructured documents as vector embeddings and maps every extracted fact back to exact source lines."
    },
    num: {
      label: "NUMERICAL LAYER (TRACECALC)",
      desc: "Executes regulatory formulas (e.g., FuelEU Maritime 2023/1805) purely in code and logs every step in the Trace Store."
    },
    llm: {
      label: "LLM AGENT + EVIDENCE GUARDS",
      desc: "Runs grounded consulting chat and audience-specific narrative drafting with automated fact-ref, citation, and claim checks."
    },
    human: {
      label: "HUMAN SIGN-OFF & GOVERNANCE",
      desc: "Enforces 6-role RBAC so analysts resolve conflicts, Head of Sustainability approves claims, and PDFs export with a Sources Appendix."
    }
  };

  const archBtns = document.querySelectorAll("[data-arch-node]");
  const archLabel = document.getElementById("arch-inspector-label");
  const archDesc = document.getElementById("arch-inspector-desc");

  archBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-arch-node");
      const info = archInfo[key];
      if (!info) return;
      archBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (archLabel) archLabel.textContent = info.label;
      if (archDesc) archDesc.textContent = info.desc;
      announce(`${info.label}: ${info.desc}`);
    });
  });

  /* 5. FuelEU Dependency Graph Evidence Modal */
  const traceEvidence = {
    "wtt-mgo": {
      title: "WtT emissions of MGO",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Well-to-tank greenhouse gas emissions from Marine Gas Oil consumed across voyages in scope.",
      value: "3,430,261,800 gCO2eq (current)",
      formula: "M_i × CO2eq_WtT,i × LCV_i",
      source: "V01_Nordic_Term_voyages_2025.csv (MGO consumed) · FuelEU Annex II factors",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Computed deterministically from verified voyage fuel totals."
    },
    "wtt-lng": {
      title: "WtT emissions of LNG",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Well-to-tank greenhouse gas emissions from Liquefied Natural Gas consumed across voyages in scope.",
      value: "4,178,591,670 gCO2eq (current)",
      formula: "M_i × CO2eq_WtT,i × LCV_i",
      source: "V01_Nordic_Term_voyages_2025.csv (LNG consumed) · FuelEU Annex II factors",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Separate from Tank-to-wake combustion and methane slip."
    },
    "reward-energy": {
      title: "Reward-weighted energy (Eq. 1 denominator)",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Total energy used on board adjusted by the FuelEU RFNBO reward factor.",
      value: "464,082,445 MJ (current)",
      formula: "Σ_i M_i × LCV_i × RWD_i + Σ_k E_k",
      source: "V01_Nordic_Term_voyages_2025.csv · V01_Nordic_Term_2025.csv",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Denominator for both Well-to-tank and Tank-to-wake GHG intensity."
    },
    "ttw-total": {
      title: "TtW emissions (MGO + LNG)",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Combined Tank-to-wake emissions across MGO and LNG main-engine combustion and slip.",
      value: "17,811,781,341 gCO2eq (ME + ME_LNG)",
      formula: "Σ_i Σ_j TtW_emissions_i,j",
      source: "V01_Nordic_Term_voyages_2025.csv · Annex II slip_source",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Includes MGO ICE and LNG Otto dual-fuel slip parameters."
    },
    "wtt-intensity": {
      title: "Well-to-tank GHG intensity",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Upstream well-to-tank greenhouse gas intensity per megajoule of fuel energy used.",
      value: "16.40 gCO2eq/MJ (current)",
      formula: "(Σ_i M_i × CO2eq_WtT,i × LCV_i + Σ_k E_k × ...) / Reward-weighted energy",
      source: "Aggregated from WtT MGO, WtT LNG & Reward-weighted energy traces",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Contributes 18.2% of total onboard GHG intensity."
    },
    "ttw-intensity": {
      title: "Tank-to-wake GHG intensity",
      scope: "TRACE STEP · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Onboard combustion and slip greenhouse gas intensity per megajoule of energy used.",
      value: "73.61 gCO2eq/MJ (current)",
      formula: "Σ_i Σ_j TtW_emissions_i,j / (Σ_i M_i × LCV_i × RWD_i + Σ_k E_k)",
      source: "Aggregated from ME MGO, ME_LNG & Reward-weighted energy traces",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Contributes 81.8% of total onboard GHG intensity."
    },
    "f-wind": {
      title: "Wind reward factor f_wind",
      scope: "TRACE STEP · factor · fueleu_vessel:0972f4d3b897",
      summary: "FuelEU Maritime wind-assisted propulsion reward multiplier applied to Eq. 1.",
      value: "1 (factor)",
      formula: "Regulation (EU) 2023/1805 Annex I, f_wind",
      source: "V01 vessel profile (no wind-assisted propulsion fitted)",
      entity: "V01 · Nordic Tern (W-32DF) · 2025",
      notes: "Standard baseline factor = 1."
    },
    "headline-ghg": {
      title: "GHG intensity of energy used on board",
      scope: "HEADLINE TRACE · calculated · fueleu_vessel:0972f4d3b897",
      summary: "Final FuelEU Maritime headline GHG intensity for Reporting about W-32DF emission.",
      value: "90.01 gCO2eq/MJ (current)",
      formula: "GHGIE_actual = f_wind × (WtT + TtW) [Annex I, Eq. (1)]",
      source: "V01_Nordic_Term_voyages_2025.csv · V01_Nordic_Term_2025.csv · Annex II",
      entity: "V01 · Nordic Tern (W-32DF) · Project RAW3E · 2025",
      notes: "Above 2025 GHG intensity limit of 89.3368 gCO2eq/MJ (-310.6 tCO2eq balance · 201,977 EUR)."
    }
  };

  const evidenceDialog = document.getElementById("evidence-dialog");
  const evEls = {
    title: document.getElementById("evidence-dialog-title"),
    scope: document.getElementById("ev-scope"),
    summary: document.getElementById("ev-summary"),
    value: document.getElementById("ev-value"),
    formula: document.getElementById("ev-formula"),
    source: document.getElementById("ev-source"),
    entity: document.getElementById("ev-entity"),
    notes: document.getElementById("ev-notes")
  };

  document.querySelectorAll("[data-trace-node]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-trace-node");
      const data = traceEvidence[id];
      if (!data || !evidenceDialog) return;
      evEls.title.textContent = data.title;
      evEls.scope.textContent = data.scope;
      evEls.summary.textContent = data.summary;
      evEls.value.textContent = data.value;
      evEls.formula.textContent = data.formula;
      evEls.source.textContent = data.source;
      evEls.entity.textContent = data.entity;
      evEls.notes.textContent = data.notes;
      evidenceDialog.showModal();
    });
  });

  /* 6. Mini-Screen 1: Document Reader & AI Fact Extraction */
  const docFacts = {
    L30: { key: "vessel.V04.engine_hours", val: "38,040 h", quote: "Quote: Operational Data Summary, L30" },
    L31: { key: "vessel.V04.running_hours", val: "5,833 h", quote: "Quote: Operational Data Summary, L31" }
  };
  const docLineBtns = document.querySelectorAll("[data-doc-line]");
  const factKeyEl = document.getElementById("suggested-fact-key");
  const factValEl = document.getElementById("suggested-fact-val");
  const factQuoteEl = document.getElementById("suggested-fact-quote");
  const factStatusEl = document.getElementById("fact-status-line");

  docLineBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const line = btn.getAttribute("data-doc-line");
      const f = docFacts[line];
      if (!f) return;
      docLineBtns.forEach((b) => b.setAttribute("data-highlighted", String(b === btn)));
      if (factKeyEl) factKeyEl.textContent = f.key;
      if (factValEl) factValEl.textContent = f.val;
      if (factQuoteEl) factQuoteEl.textContent = f.quote;
      if (factStatusEl) factStatusEl.textContent = `Jumped to ${line} — ready for analyst review.`;
      announce(`Selected ${f.key}: ${f.val} at ${line}.`);
    });
  });

  const factActionText = {
    accepted: "Accepted into Verified Fact Store & logged with quote reference.",
    rule: "Accepted and saved as extraction rule for future service reports.",
    rejected: "Rejected — excluded from Fact Store and never used in calculations."
  };
  document.querySelectorAll("[data-fact-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.getAttribute("data-fact-action");
      if (!factActionText[act] || !factStatusEl) return;
      const key = factKeyEl ? factKeyEl.textContent : "fact";
      factStatusEl.textContent = `${key}: ${factActionText[act]}`;
      announce(`${key}: ${factActionText[act]}`);
    });
  });

  /* 7. Mini-Screen 2: Conflict Resolution Simulator */
  let selectedConflictOpt = "rule-winner";
  const compBtns = document.querySelectorAll("[data-conflict-opt]");
  const decSummary = document.getElementById("decision-summary");
  const impactPill = document.getElementById("conflict-impact-pill");
  const saveDecisionBtn = document.getElementById("save-decision-btn");

  compBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedConflictOpt = btn.getAttribute("data-conflict-opt");
      compBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (!decSummary) return;
      if (selectedConflictOpt === "rule-winner") {
        decSummary.textContent = "Decision: Accept rule winner (5,500 h/yr) · 0 traces stale";
      } else {
        decSummary.textContent = "Decision: Override with email value (6,000 h/yr) · marks 2 traces stale";
      }
      announce(decSummary.textContent);
    });
  });

  if (saveDecisionBtn) {
    saveDecisionBtn.addEventListener("click", () => {
      if (!decSummary || !impactPill) return;
      if (selectedConflictOpt === "rule-winner") {
        impactPill.textContent = "Resolved · 0 stale";
        impactPill.className = "pill pill-accent";
        decSummary.textContent = "Saved to Audit Log: Accepted methodology_note_cat11_v3.md (5,500 h/yr).";
      } else {
        impactPill.textContent = "Override · 2 stale";
        impactPill.className = "pill pill-warning";
        decSummary.textContent = "Saved override (6,000 h/yr) to Audit Log · 2 cat11 traces marked stale for recompute.";
      }
      announce(decSummary.textContent);
    });
  }

  /* 8. Governance Matrix Role Permissions */
  const rolePermissions = {
    analyst: {
      heading: "Permissions · Anna Analyst",
      chips: [
        { label: "✓ Resolve Data Issues", ok: true },
        { label: "✓ Run TraceCalc", ok: true },
        { label: "✓ Draft Narratives", ok: true },
        { label: "— Final Sign-off", ok: false }
      ]
    },
    head: {
      heading: "Permissions · Henrik Head of Sustainability",
      chips: [
        { label: "✓ Approve Rules & Claims", ok: true },
        { label: "✓ Approve & Freeze Narratives", ok: true },
        { label: "✓ Request Changes", ok: true },
        { label: "✓ Export Cited PDF", ok: true }
      ]
    },
    engineer: {
      heading: "Permissions · Erik Engineer / R&D",
      chips: [
        { label: "✓ Verify Testbed Data", ok: true },
        { label: "✓ Answer Data Requests", ok: true },
        { label: "✓ Technical Chat Q&A", ok: true },
        { label: "— Approve Claims", ok: false }
      ]
    },
    sales: {
      heading: "Permissions · Sara Sales / Tender Team",
      chips: [
        { label: "✓ Create Tender Scopes", ok: true },
        { label: "✓ Propose Claims & Drafts", ok: true },
        { label: "✓ Submit for Review", ok: true },
        { label: "— Self-Approve Claims", ok: false }
      ]
    },
    auditor: {
      heading: "Permissions · Aino Auditor (Read-only)",
      chips: [
        { label: "✓ Read All Traces", ok: true },
        { label: "✓ Inspect Audit Log", ok: true },
        { label: "✓ Ask Questions in Chat", ok: true },
        { label: "— Edit or Mutate Data", ok: false }
      ]
    }
  };

  const roleBtns = document.querySelectorAll("[data-role]");
  const permHeading = document.getElementById("role-perm-heading");
  const permChips = document.getElementById("role-perm-chips");

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-role");
      const data = rolePermissions[key];
      if (!data || !permChips || !permHeading) return;
      roleBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      permHeading.textContent = data.heading;
      permChips.innerHTML = "";
      for (const ch of data.chips) {
        const span = document.createElement("span");
        span.className = "perm-chip";
        span.setAttribute("data-allowed", String(ch.ok));
        span.textContent = ch.label;
        permChips.appendChild(span);
      }
      announce(`${data.heading} permissions displayed.`);
    });
  });

  /* 9. Exported Customer PDF Citation <-> Sources Appendix Highlighter */
  const citeBtns = document.querySelectorAll("[data-cite]");
  const appRows = document.querySelectorAll("[data-appendix-row]");

  citeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cite");
      citeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      appRows.forEach((r) => r.setAttribute("data-highlighted", String(r.getAttribute("data-appendix-row") === id)));
      const activeRow = document.querySelector(`[data-appendix-row="${id}"]`);
      if (activeRow) {
        announce(`Citation [${id}] linked to ${activeRow.textContent.trim()}.`);
      }
    });
  });

  /* 10. Demo Video Dialog (Lazy iframe src load/cleanup + file:// fallback) */
  const demoDialog = document.getElementById("demo-dialog");
  const demoVideoFrame = document.getElementById("demo-video-frame");
  const demoIframe = document.getElementById("demo-iframe");
  const demoFileFallback = document.getElementById("demo-file-fallback");
  const demoEmbedUrl = "https://www.youtube-nocookie.com/embed/ToNzo_HAwO8?rel=0";

  document.querySelectorAll("[data-open-demo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!demoDialog) return;
      const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
      if (isHttp) {
        if (demoVideoFrame) demoVideoFrame.hidden = false;
        if (demoFileFallback) demoFileFallback.hidden = true;
        if (demoIframe && !demoIframe.getAttribute("src")) {
          demoIframe.setAttribute("src", demoEmbedUrl);
        }
      } else {
        if (demoVideoFrame) demoVideoFrame.hidden = true;
        if (demoIframe) demoIframe.removeAttribute("src");
        if (demoFileFallback) demoFileFallback.hidden = false;
      }
      demoDialog.showModal();
    });
  });

  if (demoDialog && demoIframe) {
    demoDialog.addEventListener("close", () => {
      demoIframe.removeAttribute("src");
    });
  }

  /* 11. Copy Email Button */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = "luleran2010@hotmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copied!";
        announce("Email address luleran2010@hotmail.com copied to clipboard.");
        window.setTimeout(() => {
          copyEmailBtn.textContent = "Copy Email";
        }, 2000);
      } catch (_err) {
        copyEmailBtn.textContent = email;
        announce("Use the email button to contact luleran2010@hotmail.com.");
      }
    });
  }

  /* 12. Active Nav Link Tracking via IntersectionObserver */
  const navLinks = document.querySelectorAll(".nav-link");
  const trackedSections = ["challenge", "platform", "prototype", "fullstack", "links"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => {
              a.setAttribute("aria-current", a.getAttribute("href") === `#${id}` ? "true" : "false");
            });
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    trackedSections.forEach((sec) => observer.observe(sec));
  }
})();
