// ===============================
// ADVANCED LIGHTING ENGINE v2.0
// ===============================

// Generic glow presets
const GLOWS = {
  off: "none",
  ok: "0 0 18px 6px rgba(34,197,94,0.85)",
  warn: "0 0 18px 6px rgba(234,179,8,0.85)",
  error: "0 0 18px 6px rgba(239,68,68,0.9)"
};

// Apply glow effect to any slot
function setGlow(el, type) {
  el.style.transition = "box-shadow .25s ease, opacity .25s ease, transform .25s ease";
  el.style.opacity = type === "off" ? "0.25" : "1";
  el.style.transform = type === "off" ? "translateY(0)" : "translateY(-1px)";
  el.style.boxShadow = GLOWS[type];
}

// Light all components of the same slot type
function lightSlot(slotName, glowType) {
  const nodes = document.querySelectorAll(`[data-slot="${slotName}"]`);
  nodes.forEach(node => setGlow(node, glowType));
}

// RGB fan behavior based on load
function setFanSpeed(speed) {
  document.querySelectorAll(".front-fan, .top-fan").forEach(fan => {
    fan.style.animationDuration = speed === "high" ? "0.6s" : speed === "medium" ? "1s" : "1.6s";
  });
}

// GPU fan speed ramps with power draw
function setGpuFanSpeed(power) {
  document.querySelectorAll(".gpu-fan").forEach(fan => {
    if (power > 300) fan.style.animationDuration = "0.4s";
    else if (power > 200) fan.style.animationDuration = "0.75s";
    else fan.style.animationDuration = "1.2s";
  });
}

// Master update function used by builder engine
function update3DCaseLights(selection, warnings = {}) {

  lightSlot("cpu", selection.cpu ? "ok" : "off");
  lightSlot("motherboard", selection.motherboard ? "ok" : "off");
  lightSlot("ram", selection.ram ? "ok" : "off");
  lightSlot("gpu", selection.gpu ? "ok" : "off");
  lightSlot("storage", selection.storage ? "ok" : "off");
  lightSlot("psu", selection.psu ? "ok" : "off");
  lightSlot("cooler", selection.cooler ? "ok" : "off");
  lightSlot("fans", selection.fans ? "ok" : "off");

  // Highlight errors visually
  Object.keys(warnings).forEach(slot => {
    if (warnings[slot]) {
      lightSlot(slot, "error");
    }
  });

  // Fan speed logic
  if (selection.gpu) {
    setFanSpeed("high");
    setGpuFanSpeed(selection.gpu.tdp || 200);
  } else if (selection.cpu) {
    setFanSpeed("medium");
  } else {
    setFanSpeed("low");
  }
}
