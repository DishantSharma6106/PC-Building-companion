// ===================================================
// BEAST MODE BUILDER ENGINE v4.0 (FULL COMPATIBILITY)
// ===================================================

// ---------- STEPS ----------
const STEPS = [
  { key: "cpu", label: "CPU" },
  { key: "motherboard", label: "Motherboard" },
  { key: "ram", label: "RAM" },
  { key: "gpu", label: "GPU" },
  { key: "storage", label: "Storage" },
  { key: "psu", label: "PSU" },
  { key: "case", label: "Case" },
  { key: "cooler", label: "Cooler" },
  { key: "fans", label: "Fans" }
];

let currentStepIndex = 0;

// ---------- GLOBAL STATE ----------
const selection = {
  cpu: null,
  motherboard: null,
  ram: null,
  gpu: null,
  storage: null,
  psu: null,
  case: null,
  cooler: null,
  fans: null
};

// Compatibility warnings per slot
let warnings = {
  cpu: false,
  motherboard: false,
  ram: false,
  gpu: false,
  psu: false,
  case: false,
  cooler: false,
  fans: false
};

// ---------- CATALOG ROUTER ----------
function getCatalog(key) {
  return {
    cpu: CPU_CATALOG,
    motherboard: MOTHERBOARD_CATALOG,
    ram: RAM_CATALOG,
    gpu: GPU_CATALOG,
    storage: STORAGE_CATALOG,
    psu: PSU_CATALOG,
    case: CASE_CATALOG,
    cooler: COOLER_CATALOG,
    fans: FANS_CATALOG
  }[key] || [];
}

// ---------- POWER ESTIMATION ----------
function estimateSystemPower() {
  let watt = 50; // base system draw

  if (selection.cpu) watt += selection.cpu.tdp;
  if (selection.gpu) watt += selection.gpu.tdp;
  if (selection.ram) watt += 10;
  if (selection.storage) watt += selection.storage.powerDraw || 6;
  if (selection.cooler && selection.cooler.type === "AIO") watt += 15;
  if (selection.fans) watt += selection.fans.fans * 3;

  return watt;
}

// ---------- PCIe CONNECTOR CHECK ----------
function psuHasEnoughPcie(psu, gpu) {
  if (!psu || !gpu || !gpu.pciePower) return true;

  const need = (gpu.pciePower.match(/\d/g) || []).length;
  const have = (psu.pcieConnectors.match(/\d/g) || []).length;

  return have >= need;
}

// ---------- HARD COMPATIBILITY VALIDATION ----------
function validateBuild() {
  Object.keys(warnings).forEach(k => warnings[k] = false);

  // CPU ↔ Motherboard
  if (selection.cpu && selection.motherboard) {
    if (
      selection.cpu.platform !== selection.motherboard.platform ||
      selection.cpu.socket !== selection.motherboard.socket
    ) {
      warnings.cpu = true;
      warnings.motherboard = true;
    }
  }

  // RAM ↔ Motherboard
  if (selection.ram && selection.motherboard) {
    if (selection.ram.ramType !== selection.motherboard.ramType) {
      warnings.ram = true;
      warnings.motherboard = true;
    }
    if (selection.ram.sizeGb > selection.motherboard.maxRamGb) {
      warnings.ram = true;
      warnings.motherboard = true;
    }
  }

  // GPU ↔ Case (length)
  if (selection.gpu && selection.case) {
    if (selection.gpu.lengthMm > selection.case.maxGpuLength) {
      warnings.gpu = true;
      warnings.case = true;
    }
  }

  // Cooler ↔ CPU (TDP)
  if (selection.cooler && selection.cpu) {
    if (selection.cooler.tdpRating < selection.cpu.tdp) {
      warnings.cooler = true;
      warnings.cpu = true;
    }
  }

  // Cooler ↔ Case (radiator)
  if (selection.cooler && selection.case && selection.cooler.type === "AIO") {
    const size = selection.cooler.radiatorSize;
    if (!selection.case.radiatorSupport.includes(size)) {
      warnings.cooler = true;
      warnings.case = true;
    }
  }

  // PSU ↔ Total Power
  if (selection.psu) {
    const needed = estimateSystemPower() * 1.3; // +30% safety
    if (selection.psu.wattage < needed) {
      warnings.psu = true;
    }
  }

  // PSU ↔ GPU connectors
  if (selection.psu && selection.gpu) {
    if (!psuHasEnoughPcie(selection.psu, selection.gpu)) {
      warnings.psu = true;
      warnings.gpu = true;
    }
  }
}

// ---------- FILTER COMPATIBLE OPTIONS ----------
function filterCompatible(stepKey) {
  return getCatalog(stepKey).filter(item => {

    if (stepKey === "motherboard" && selection.cpu) {
      return (
        item.platform === selection.cpu.platform &&
        item.socket === selection.cpu.socket
      );
    }

    if (stepKey === "ram" && selection.motherboard) {
      return item.ramType === selection.motherboard.ramType;
    }

    if (stepKey === "case" && selection.gpu) {
      return item.maxGpuLength >= selection.gpu.lengthMm;
    }

    if (stepKey === "cooler" && selection.cpu) {
      return item.tdpRating >= selection.cpu.tdp;
    }

    if (stepKey === "psu") {
      const needed = estimateSystemPower() * 1.3;
      return item.wattage >= needed;
    }

    return true;
  });
}

// ---------- AUTO-REMOVE INCOMPATIBLE PARTS ----------
function autoFixBuild() {

  if (selection.cpu && selection.motherboard) {
    if (
      selection.cpu.platform !== selection.motherboard.platform ||
      selection.cpu.socket !== selection.motherboard.socket
    ) {
      selection.motherboard = null;
      selection.ram = null;
    }
  }

  if (selection.gpu && selection.case) {
    if (selection.gpu.lengthMm > selection.case.maxGpuLength) {
      selection.case = null;
    }
  }

  if (selection.cpu && selection.cooler) {
    if (selection.cooler.tdpRating < selection.cpu.tdp) {
      selection.cooler = null;
    }
  }

  if (selection.psu) {
    const needed = estimateSystemPower() * 1.3;
    if (selection.psu.wattage < needed) {
      selection.psu = null;
    }
  }
}

// ---------- SELECTION HANDLER ----------
function selectItem(item) {
  const stepKey = STEPS[currentStepIndex].key;
  selection[stepKey] = item;

  autoFixBuild();
  validateBuild();

  update3DCaseLights(selection, warnings);
  renderCards();
  updateSummary();
  updateStepsUI();
}

// ---------- RENDER CARDS ----------
function renderCards() {
  const stepKey = STEPS[currentStepIndex].key;
  const grid = document.getElementById("cardsGrid");
  grid.innerHTML = "";

  filterCompatible(stepKey).forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    if (selection[stepKey]?.id === item.id) card.classList.add("selected");

    card.onclick = () => selectItem(item);

    card.innerHTML = `
      <div class="card-title">${item.name}</div>
      <div class="price">₹${item.price.toLocaleString("en-IN")}</div>
    `;

    grid.appendChild(card);
  });
}

// ---------- SUMMARY ----------
function updateSummary() {
  let total = 0;
  Object.values(selection).forEach(p => p && (total += p.price || 0));

  document.getElementById("sumPrice").textContent = "₹" + total.toLocaleString("en-IN");
  document.getElementById("sumPower").textContent = Math.round(estimateSystemPower()) + " W";

  validateBuild();
  update3DCaseLights(selection, warnings);
}

// ---------- STEPS UI ----------
function updateStepsUI() {
  const wrap = document.getElementById("stepsList");
  wrap.innerHTML = "";

  STEPS.forEach((step, i) => {
    const li = document.createElement("li");
    li.className = "step";
    if (i === currentStepIndex) li.classList.add("active");
    if (selection[step.key]) li.classList.add("done");

    li.innerHTML = `<span class="index">${i + 1}</span>${step.label}`;
    wrap.appendChild(li);
  });
}

// ---------- NAV ----------
document.getElementById("prevBtn").onclick = () => {
  if (currentStepIndex > 0) currentStepIndex--;
  renderCards();
  updateStepsUI();
};

document.getElementById("nextBtn").onclick = () => {
  const key = STEPS[currentStepIndex].key;
  if (!selection[key]) {
    alert(`Please select a ${key.toUpperCase()} first.`);
    return;
  }

  validateBuild();
  if (warnings[key]) {
    alert(`${key.toUpperCase()} has a compatibility error! Fix the red part.`);
    return;
  }

  if (currentStepIndex < STEPS.length - 1) {
    currentStepIndex++;
    renderCards();
    updateStepsUI();
  } else {
    validateBuild();
    if (Object.values(warnings).some(v => v)) {
      alert("Build has critical compatibility errors!");
    } else {
      alert("Build complete and fully compatible! 🚀");
    }
  }
};

// ---------- INIT ----------
updateStepsUI();
renderCards();
updateSummary();
update3DCaseLights(selection, warnings);
/* ============================= */
/* ACTIVE SLOT LABEL SYNC       */
/* ============================= */

const slotMap = {
  cpu: ".label-cpu",
  gpu: ".label-gpu",
  ram: ".label-ram",
  storage: ".label-storage",
  psu: ".label-psu",
  cooler: ".label-cooler"
};

function updateActiveSlotLabels() {
  // Remove all active glows
  document.querySelectorAll(".slot-label").forEach(l => {
    l.classList.remove("active-slot");
  });

  // Apply glow only to selected components
  Object.keys(slotMap).forEach(key => {
    if (build[key]) {
      const label = document.querySelector(slotMap[key]);
      if (label) label.classList.add("active-slot");
    }
  });
}
/* ============================= */
/* COMPATIBILITY ERROR HANDLER  */
/* ============================= */

function markCompatibilityErrors(errors = []) {
  // Clear previous
  document.querySelectorAll(".compat-error").forEach(el => {
    el.classList.remove("compat-error", "compat-error-shake");
  });

  document.querySelectorAll(".compat-error-slot").forEach(el => {
    el.classList.remove("compat-error-slot");
  });

  errors.forEach(err => {
    // err.key example: "cpu", "gpu", "motherboard"

    // Highlight bad cards
    document.querySelectorAll(`.card[data-type="${err.key}"]`)
      .forEach(card => {
        card.classList.add("compat-error", "compat-error-shake");
      });

    // Highlight bad slot inside case
    const slot = document.querySelector(`[data-slot="${err.key}"]`);
    if (slot) slot.classList.add("compat-error-slot");

    // Show warning text
    const warn = document.getElementById("compatWarning");
    warn.style.display = "block";
    warn.textContent = err.message;
  });
}
