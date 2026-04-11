// ============ THEME TOGGLE ============
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
};

// ============================================================
// ============ CONFIG ========================================
// ============================================================
const FREE_ROW_LIMIT = 50; // free users see up to this many rows

// ============================================================
// ============ PRESET PATTERNS (FREE ONLY) ====================
// ============================================================
function generatePresetOffsets(preset, panelL, count) {
    const offsets = [];
    const L = panelL;

    switch (preset) {
        case "brick":
            for (let i = 0; i < count; i++)
                offsets.push(i % 2 === 0 ? 0 : L / 2);
            return offsets;

        case "random_half":
            for (let i = 0; i < count; i++)
                offsets.push(Math.random() < 0.5 ? 0 : L / 2);
            return offsets;

        default:
            return null;
    }
}

// ============================================================
// ============ GENERATE OFFSETS BUTTON =======================
// ============================================================
document.getElementById("generateOffsets").onclick = () => {
    const count    = parseInt(document.getElementById("count").value);
    const min      = parseInt(document.getElementById("minOffset").value);
    const max      = parseInt(document.getElementById("maxOffset").value);
    const panelL   = parseFloat(document.getElementById("panelL").value);
    const panelW   = parseFloat(document.getElementById("panelW").value);
    const roomW    = parseFloat(document.getElementById("roomW").value);

    const presetEl = document.getElementById("presetSelect");
    const preset   = presetEl ? presetEl.value : "none";

    let offsets;

    if (preset === "brick" || preset === "random_half") {
        offsets = generatePresetOffsets(preset, panelL, count);
    } else {
        offsets = [];
        for (let i = 0; i < count; i++) {
            offsets.push(Math.floor(Math.random() * (max - min + 1)) + min);
        }
    }

    const nRows = Math.floor(roomW / panelW);

    // MONETISATION: soft row limit for free users
    const rowLimitBanner = document.getElementById("rowLimitBanner");
    if (nRows > FREE_ROW_LIMIT) {
        rowLimitBanner.style.display = "block";
    } else {
        rowLimitBanner.style.display = "none";
    }

    // Cap rows at free limit
    const cappedRows = Math.min(nRows, FREE_ROW_LIMIT);
    let usedOffsets = offsets.slice(0, cappedRows);

    document.getElementById("offsetEditor").value = usedOffsets.join(",");
    renderLayout();

    // MONETISATION: show pro nudge after first generation
    const proNudge = document.getElementById("proNudge");
    if (proNudge) proNudge.style.display = "flex";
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
    const roomL  = parseFloat(document.getElementById("roomL").value);
    const roomW  = parseFloat(document.getElementById("roomW").value);
    const panelL = parseFloat(document.getElementById("panelL").value);
    const panelW = parseFloat(document.getElementById("panelW").value);

    drawLayout(offsets, roomL, roomW, panelL, panelW);
}

// ============================================================
// ============ DRAW LAYOUT ===================================
// ============================================================
function drawLayout(offsets, roomL, roomW, panelL, panelW) {
    const canvas = document.getElementById("previewCanvas");
    const ctx    = canvas.getContext("2d");

    // MOBILE FIX: scale canvas to fit its container width
    const container  = canvas.parentElement;
    const maxWidth   = container ? container.clientWidth - 24 : 1000;
    const maxHeight  = Math.min(500, window.innerHeight * 0.5);

    const scaleX = maxWidth  / roomL;
    const scaleY = maxHeight / roomW;
    const scale  = Math.min(scaleX, scaleY);

    canvas.width  = roomL * scale;
    canvas.height = roomW * scale;

    // Crisp rendering on high-DPI screens
    const dpr = window.devicePixelRatio || 1;
    if (dpr > 1) {
        canvas.style.width  = canvas.width  + "px";
        canvas.style.height = canvas.height + "px";
        canvas.width  *= dpr;
        canvas.height *= dpr;
        ctx.scale(dpr, dpr);
    }

    const W = canvas.width  / dpr;
    const H = canvas.height / dpr;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    const numRows = Math.floor(roomW / panelW);
    const cappedRows = Math.min(numRows, FREE_ROW_LIMIT);

    for (let row = 0; row < cappedRows; row++) {
        const y      = row * panelW * scale;
        const offset = offsets.length ? (offsets[row % offsets.length] % panelL) : 0;
        let x        = offset;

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
    ctx.strokeRect(0, 0, W, H);
}

// ============================================================
// ============ LIVE OFFSET EDITING ===========================
// ============================================================
document.getElementById("offsetEditor").addEventListener("input", renderLayout);

// ============================================================
// ============ RESIZE HANDLER — re-render on orientation change
// ============================================================
let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (document.getElementById("offsetEditor").value.trim()) {
            renderLayout();
        }
    }, 200);
});
