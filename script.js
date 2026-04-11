const themeToggle = document.getElementById("themeToggle");
const generateBtn = document.getElementById("generateOffsets");
const offsetEditor = document.getElementById("offsetEditor");
const demoPresetBtn = document.getElementById("demoPreset");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
  });
}

function generatePresetOffsets(preset, panelL, count) {
  const offsets = [];
  const L = panelL;

  switch (preset) {
    case "brick":
      for (let i = 0; i < count; i += 1) {
        offsets.push(i % 2 === 0 ? 0 : L / 2);
      }
      return offsets;

    case "random_half":
      for (let i = 0; i < count; i += 1) {
        offsets.push(Math.random() < 0.5 ? 0 : L / 2);
      }
      return offsets;

    default:
      return null;
  }
}

function parseOffsets() {
  const text = offsetEditor.value.trim();

  if (!text) {
    return [];
  }

  return text
    .split(/[,\s]+/)
    .map((value) => parseInt(value, 10))
    .filter((value) => !Number.isNaN(value));
}

function clampPositiveNumber(value, fallback = 0) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function renderLayout() {
  const roomL = clampPositiveNumber(document.getElementById("roomL").value, 1);
  const roomW = clampPositiveNumber(document.getElementById("roomW").value, 1);
  const panelL = clampPositiveNumber(document.getElementById("panelL").value, 1);
  const panelW = clampPositiveNumber(document.getElementById("panelW").value, 1);
  const offsets = parseOffsets();

  drawLayout(offsets, roomL, roomW, panelL, panelW);
}

function drawLayout(offsets, roomL, roomW, panelL, panelW) {
  const canvas = document.getElementById("previewCanvas");
  const previewBox = canvas.parentElement;
  const ctx = canvas.getContext("2d");

  const boxWidth = Math.max(280, previewBox.clientWidth - 24);
  const boxHeight = Math.max(180, Math.min(window.innerHeight * 0.5, 420));
  const scale = Math.min(boxWidth / roomL, boxHeight / roomW);

  canvas.width = Math.max(1, Math.floor(roomL * scale));
  canvas.height = Math.max(1, Math.floor(roomW * scale));

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const numRows = Math.floor(roomW / panelW);

  for (let row = 0; row < numRows; row += 1) {
    const y = row * panelW * scale;
    const offset = offsets.length ? ((offsets[row % offsets.length] % panelL) + panelL) % panelL : 0;
    let x = offset;

    if (offset > 0) {
      ctx.fillStyle = "#6d6d72";
      ctx.fillRect(0, y, offset * scale, panelW * scale);
      ctx.strokeRect(0, y, offset * scale, panelW * scale);
    }

    ctx.fillStyle = "#ccccd2";

    while (x + panelL <= roomL) {
      ctx.fillRect(x * scale, y, panelL * scale, panelW * scale);
      ctx.strokeRect(x * scale, y, panelL * scale, panelW * scale);
      x += panelL;
    }

    const remainder = roomL - x;
    if (remainder > 0.1) {
      ctx.fillRect(x * scale, y, remainder * scale, panelW * scale);
      ctx.strokeRect(x * scale, y, remainder * scale, panelW * scale);
    }
  }

  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

function generateOffsets() {
  const count = Math.max(1, parseInt(document.getElementById("count").value, 10) || 1);
  const min = parseInt(document.getElementById("minOffset").value, 10) || 0;
  const max = parseInt(document.getElementById("maxOffset").value, 10) || 0;
  const panelL = clampPositiveNumber(document.getElementById("panelL").value, 1);
  const roomW = clampPositiveNumber(document.getElementById("roomW").value, 1);
  const panelW = clampPositiveNumber(document.getElementById("panelW").value, 1);
  const preset = document.getElementById("presetSelect").value;

  let offsets = [];

  if (preset === "brick" || preset === "random_half") {
    offsets = generatePresetOffsets(preset, panelL, count) || [];
  } else {
    const low = Math.min(min, max);
    const high = Math.max(min, max);

    for (let i = 0; i < count; i += 1) {
      offsets.push(Math.floor(Math.random() * (high - low + 1)) + low);
    }
  }

  const numberOfRows = Math.max(1, Math.floor(roomW / panelW));
  offsetEditor.value = offsets.slice(0, numberOfRows).join(", ");
  renderLayout();
}

function applyDemoRoom() {
  document.getElementById("roomL").value = 4800;
  document.getElementById("roomW").value = 3200;
  document.getElementById("panelL").value = 1200;
  document.getElementById("panelW").value = 190;
  document.getElementById("count").value = 8;
  document.getElementById("minOffset").value = 150;
  document.getElementById("maxOffset").value = 600;
  document.getElementById("presetSelect").value = "brick";
  generateOffsets();
}

if (generateBtn) {
  generateBtn.addEventListener("click", generateOffsets);
}

if (offsetEditor) {
  offsetEditor.addEventListener("input", renderLayout);
}

if (demoPresetBtn) {
  demoPresetBtn.addEventListener("click", applyDemoRoom);
}

["roomL", "roomW", "panelL", "panelW"].forEach((id) => {
  const input = document.getElementById(id);
  if (input) {
    input.addEventListener("input", renderLayout);
  }
});

window.addEventListener("resize", renderLayout);
window.addEventListener("load", applyDemoRoom);
