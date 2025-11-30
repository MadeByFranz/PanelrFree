// ============ THEME TOGGLE ============
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
    const isDark = document.body.classList.contains("dark");
    document.getElementById("themeToggle").textContent = isDark ? "☀️ Light" : "🌙 Dark";
};

// ============================================================
// ============ PRESET PATTERNS (FREE ONLY) ====================
// ============================================================
function generatePresetOffsets(preset, panelL, count) {
    const offsets = [];
    const L = panelL;

    switch (preset) {

        // ---------- FREE BASIC PATTERNS ONLY ----------
        case "brick":
            for (let i = 0; i < count; i++)
                offsets.push(i % 2 === 0 ? 0 : L / 2);
            return offsets;

        case "random_half":
            for (let i = 0; i < count; i++)
                offsets.push(Math.random() < 0.5 ? 0 : L / 2);
            return offsets;

        default:
            return null; // any Pro pattern ignored
    }
}

// ============================================================
// ============ GENERATE OFFSETS BUTTON =======================
// ============================================================
document.getElementById("generateOffsets").onclick = () => {
    const count = parseInt(document.getElementById("count").value);
    const min = parseInt(document.getElementById("minOffset").value);
    const max = parseInt(document.getElementById("maxOffset").value);
    const panelL = parseFloat(document.getElementById("panelL").value);

    const presetEl = document.getElementById("presetSelect");
    const preset = presetEl ? presetEl.value : "none";

    let offsets;

    // --- FREE: Only brick + random_half allowed ---
    if (preset === "brick" || preset === "random_half") {
        offsets = generatePresetOffsets(preset, panelL, count);
    } else {
        // Default random min–max
        offsets = [];
        for (let i = 0; i < count; i++) {
            offsets.push(Math.floor(Math.random() * (max - min + 1)) + min);
        }
    }

    // Trim to number of rows
    const roomW = parseFloat(document.getElementById("roomW").value);
    const panelW = parseFloat(document.getElementById("panelW").value);
    const nRows = Math.floor(roomW / panelW);

    let usedOffsets = offsets.slice(0, nRows);

    document.getElementById("offsetEditor").value = usedOffsets.join(",");
    renderLayout();
};

// ============================================================
// ============ PARSE OFFSETS =================================
// ============================================================
function parseOffsets() {
    const text = document.getElementById("offsetEditor").value.trim();
    if (!text) return [];
    return text
        .split(/[, \n]+/)
        .map(x => parseInt(x))
        .filter(v => !isNaN(v));
}

// ============================================================
// ============ RENDER LAYOUT =================================
// ============================================================
function renderLayout() {
    const offsets = parseOffsets();
    const roomL = parseFloat(document.getElementById("roomL").value);
    const roomW = parseFloat(document.getElementById("roomW").value);
    const panelL = parseFloat(document.getElementById("panelL").value);
    const panelW = parseFloat(document.getElementById("panelW").value);

    drawLayout(offsets, roomL, roomW, panelL, panelW);
}

// ============================================================
// ============ DRAW LAYOUT ===================================
// ============================================================
function drawLayout(offsets, roomL, roomW, panelL, panelW) {
    const canvas = document.getElementById("previewCanvas");
    const ctx = canvas.getContext("2d");

    const scaleX = 1000 / roomL;
    const scaleY = 500 / roomW;
    const scale = Math.max(scaleX, scaleY);

    canvas.width = roomL * scale;
    canvas.height = roomW * scale;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const numRows = Math.floor(roomW / panelW);

    for (let row = 0; row < numRows; row++) {
        const y = row * panelW * scale;
        const offset = offsets.length ? (offsets[row % offsets.length] % panelL) : 0;
        let x = offset;

        if (offset > 0) {
            ctx.fillStyle = "#666";
            ctx.fillRect(0, y, offset * scale, panelW * scale);
            ctx.strokeRect(0, y, offset * scale, panelW * scale);
        }

        ctx.fillStyle = "#ccc";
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

    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

// ============================================================
// ============ LIVE OFFSET EDITING ===========================
// ============================================================
document.getElementById("offsetEditor")
        .addEventListener("input", renderLayout);
