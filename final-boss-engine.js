// =======================================
// FINAL BOSS ENGINE – FPS + PRESETS + THERMALS
// =======================================

// ---- GAME DB (relative demands) ----
const GAME_DB = {
  cyberpunk: { name: "Cyberpunk 2077", demand: 1.0 },
  valorant: { name: "Valorant", demand: 0.4 },
  gta5: { name: "GTA V", demand: 0.6 },
  bg3: { name: "Baldur's Gate 3", demand: 0.8 }
};

// ---- GPU performance table (base FPS @1080p, ultra, Cyberpunk-ish) ----
// these IDs assume you used the GPU_CATALOG I gave earlier
const GPU_BASE_FPS_1080P = {
  "gtx-1650": 40,
  "gtx-1660s": 60,
  "rtx-3050": 65,
  "rtx-3060": 75,
  "rtx-3060ti": 90,
  "rtx-4060": 80,
  "rtx-4060ti": 95,
  "rtx-4070": 110,
  "rtx-4070ti": 125,
  "rtx-4080": 150,
  "rtx-4090": 180,

  "rx-6600": 70,
  "rx-6600xt": 80,
  "rx-6700xt": 100,
  "rx-7900xt": 150
};

// ---- RESOLUTION SCALING ----
const RES_SCALE = {
  "1080p": 1.0,
  "1440p": 0.75,
  "4k": 0.5
};

// ---- CPU bottleneck factor from cores/threads ----
function cpuPerformanceFactor(cpu) {
  if (!cpu) return 0.7;
  const cores = cpu.cores || 4;
  if (cores <= 4) return 0.8;
  if (cores <= 6) return 0.9;
  if (cores <= 8) return 1.0;
  if (cores <= 12) return 1.05;
  return 1.1;
}

// ---- FPS estimation ----
function estimateFPS(gameId, resolution, cpu, gpu) {
  const game = GAME_DB[gameId] || GAME_DB.cyberpunk;
  if (!gpu) return null;

  const base1080 = GPU_BASE_FPS_1080P[gpu.id] || 50;
  const resFactor = RES_SCALE[resolution] || 1.0;
  const cpuFactor = cpuPerformanceFactor(cpu);

  // demand scaling (0.4 → 1.0)
  const demandFactor = 1 / game.demand;

  const fps = base1080 * resFactor * cpuFactor * demandFactor;
  return Math.round(fps);
}

// ---- Thermals / Cooling evaluation ----
function evaluateThermals(sel) {
  const power = estimateSystemPower(); // uses builder-engine's power fn
  const pcCase = sel.case;
  const fans = sel.fans;
  const cooler = sel.cooler;

  let airflowScore = 1.0;

  // Case airflow
  if (pcCase) {
    if (pcCase.airflow === "Extreme") airflowScore += 1.0;
    else if (pcCase.airflow === "High") airflowScore += 0.7;
    else if (pcCase.airflow === "Good") airflowScore += 0.5;
    else if (pcCase.airflow === "Basic") airflowScore += 0.2;
  }

  // Fans
  if (fans) {
    if (fans.fans >= 6) airflowScore += 1.0;
    else if (fans.fans >= 4) airflowScore += 0.7;
    else if (fans.fans >= 2) airflowScore += 0.4;
    else airflowScore += 0.2;
  }

  // Cooler type
  if (cooler) {
    if (cooler.type === "AIO" || cooler.type === "Custom Loop") airflowScore += 0.8;
    else if (cooler.type === "Air") airflowScore += 0.4;
  }

  const heatIndex = power / airflowScore; // lower = better

  let label = "Unknown";
  let description = "Cooling data incomplete.";

  if (!pcCase || !cooler) {
    label = "⚠️ Incomplete";
    description = "Add a case + CPU cooler to estimate thermals.";
  } else if (heatIndex < 80) {
    label = "❄️ Cool";
    description = "Excellent cooling. Plenty of thermal headroom.";
  } else if (heatIndex < 120) {
    label = "🙂 OK";
    description = "Cooling is fine for most workloads.";
  } else if (heatIndex < 160) {
    label = "🔥 Warm";
    description = "Expect higher temps under sustained load. Consider more airflow.";
  } else {
    label = "💀 Hot";
    description = "Thermals are likely problematic. Upgrade case airflow / cooler.";
  }

  return { label, description };
}

// ---- Noise estimate ----
function estimateNoise(sel) {
  let noise = 0;

  if (sel.cooler) {
    if (sel.cooler.noiseProfile === "Silent") noise += 1;
    else if (sel.cooler.noiseProfile === "Quiet") noise += 2;
    else if (sel.cooler.noiseProfile === "Moderate") noise += 3;
    else noise += 4; // Loud / Performance / Extreme
  }

  if (sel.fans) {
    if (sel.fans.fans <= 2) noise += 1;
    else if (sel.fans.fans <= 4) noise += 2;
    else noise += 3;
  }

  if (sel.gpu && sel.gpu.tdp > 250) noise += 2;

  let label = "Unknown";
  if (noise <= 3) label = "🕊️ Very Quiet";
  else if (noise <= 5) label = "🙂 Quiet";
  else if (noise <= 7) label = "😅 Noticeable";
  else label = "📢 Loud";

  return label;
}

// ---- Hook up FPS UI ----
function initFPSUI() {
  const gameSelect = document.getElementById("fpsGameSelect");
  const resSelect = document.getElementById("fpsResSelect");
  const btn = document.getElementById("fpsEstimateBtn");
  const resultEl = document.getElementById("fpsResult");
  const gameLabel = document.getElementById("fpsSummaryGame");
  const thermalEl = document.getElementById("thermalStatus");
  const noiseEl = document.getElementById("noiseStatus");

  if (!btn) return; // in case HTML not wired yet

  btn.addEventListener("click", () => {
    const gameId = gameSelect.value;
    const res = resSelect.value;

    const fps = estimateFPS(gameId, res, selection.cpu, selection.gpu);
    const game = GAME_DB[gameId] || GAME_DB.cyberpunk;
    gameLabel.textContent = game.name + " @ " + res;

    if (fps === null) {
      resultEl.textContent = "–";
    } else {
      resultEl.textContent = fps + " FPS (approx)";
    }

    // thermals + noise
    const therm = evaluateThermals(selection);
    thermalEl.textContent = therm.label;
    thermalEl.title = therm.description;

    const noise = estimateNoise(selection);
    noiseEl.textContent = noise;
  });
}

// ---- PRESETS ----
// Each preset references IDs from your catalogs
const BUILD_PRESETS = {
  "office-basic": {
    label: "Office / Study (₹40k)",
    cpu: "i3-12100f",
    gpu: null,              // iGPU or basic GPU
    motherboard: "b660-ddr4",
    ram: "ram16-3200",
    storage: "sata-480",
    psu: "psu-450",
    case: "case-matx-basic",
    cooler: "cooler-stock",
    fans: "fan-1-basic"
  },
  "1080p-gaming": {
    label: "1080p Gaming (₹70k)",
    cpu: "r5-5600",
    gpu: "rtx-3060",
    motherboard: "b550",
    ram: "ram16-3200",
    storage: "nvme-500-g3",
    psu: "psu-650b",
    case: "case-atx-rgb",
    cooler: "cooler-air-120-basic",
    fans: "fan-3-rgb"
  },
  "1440p-gaming": {
    label: "1440p Ultra (₹1.2L)",
    cpu: "i5-13600k",
    gpu: "rtx-4070",
    motherboard: "z690-ddr4",
    ram: "ram32-3600",
    storage: "nvme-1tb-g4",
    psu: "psu-750g",
    case: "case-atx-airflow",
    cooler: "cooler-aio-240",
    fans: "fan-4-rgb"
  },
  "creator-4k": {
    label: "4K Creator (₹2L)",
    cpu: "r9-7900x",
    gpu: "rtx-4080",
    motherboard: "x670",
    ram: "ram64-6000",
    storage: "nvme-2tb-g4",
    psu: "psu-1000g",
    case: "case-showcase",
    cooler: "cooler-aio-360",
    fans: "fan-6-rgb"
  }
};

// findById helper on catalog
function findById(catalog, id) {
  if (!id) return null;
  return catalog.find(x => x.id === id) || null;
}

// Apply preset → fills selection + runs existing engine functions
function applyPreset(presetKey) {
  const preset = BUILD_PRESETS[presetKey];
  if (!preset) return;

  selection.cpu = findById(CPU_CATALOG, preset.cpu);
  selection.gpu = findById(GPU_CATALOG, preset.gpu);
  selection.motherboard = findById(MOTHERBOARD_CATALOG, preset.motherboard);
  selection.ram = findById(RAM_CATALOG, preset.ram);
  selection.storage = findById(STORAGE_CATALOG, preset.storage);
  selection.psu = findById(PSU_CATALOG, preset.psu);
  selection.case = findById(CASE_CATALOG, preset.case);
  selection.cooler = findById(COOLER_CATALOG, preset.cooler);
  selection.fans = findById(FANS_CATALOG, preset.fans);

  // Let your builder engine auto-fix any incompatibilities
  if (typeof autoFixBuild === "function") autoFixBuild();
  if (typeof validateBuild === "function") validateBuild();

  // Update everything visually
  if (typeof update3DCaseLights === "function") update3DCaseLights(selection, warnings);
  if (typeof updateSummary === "function") updateSummary();
  if (typeof renderCards === "function") renderCards();
  if (typeof updateStepsUI === "function") updateStepsUI();
}

// Hook up preset buttons
function initPresetButtons() {
  const buttons = document.querySelectorAll(".preset-btn");
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset");
      applyPreset(key);
    });
  });
}

// Init once DOM + builder-engine are ready
document.addEventListener("DOMContentLoaded", () => {
  initPresetButtons();
  initFPSUI();
});
