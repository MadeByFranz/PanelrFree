// ============ THEME TOGGLE ============
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
    const isDark = document.body.classList.contains("dark");
    document.getElementById("themeToggle").textContent = isDark ? "☀️ Light" : "🌙 Dark";
};

// ============================================================
// ============ PRESET PATTERNS (FULL UPGRADE) =================
// ============================================================
function generatePresetOffsets(preset, panelL, count) {
    const offsets = [];
    const L = panelL;

    switch (preset) {

        // ---------------- BASIC PATTERNS ----------------
        case "brick":
            for (let i = 0; i < count; i++)
                offsets.push(i % 2 === 0 ? 0 : L / 2);
            return offsets;

        case "random_half":
            for (let i = 0; i < count; i++)
                offsets.push(Math.random() < 0.5 ? 0 : L / 2);
            return offsets;

        case "herringbone":
            // simulated 4-step cycle
            for (let i = 0; i < count; i++) {
                const m = i % 4;
                if (m === 0) offsets.push(0);
                else if (m === 1) offsets.push(L / 2);
                else if (m === 2) offsets.push(L / 4);
                else offsets.push((3 * L) / 4);
            }
            return offsets;

        case "european":
            // ¼, ½, ¾ increments
            for (let i = 0; i < count; i++) {
                const r = Math.floor(Math.random() * 3) + 1; // 1–3
                offsets.push((r / 4) * L);
            }
            return offsets;

        case "american":
            // 0, ⅓, ⅔
            for (let i = 0; i < count; i++) {
                const r = Math.random();
                if (r < 0.33) offsets.push(0);
                else if (r < 0.66) offsets.push(L / 3);
                else offsets.push((2 * L) / 3);
            }
            return offsets;

        // ---------------- ADVANCED PATTERNS ----------------
        case "quarter":
            // 0 → 25% → 50% → 75% → repeat
            for (let i = 0; i < count; i++) {
                const step = i % 4;
                offsets.push((step / 4) * L);
            }
            return offsets;

        case "thirds":
            // 0 → 1/3 → 2/3 → repeat
            for (let i = 0; i < count; i++) {
                const step = i % 3;
                offsets.push((step / 3) * L);
            }
            return offsets;

        case "drift":
            // natural ±10% drift per row, wrapped positive
            const driftRange = L * 0.10;
            let current = 0;
            for (let i = 0; i < count; i++) {
                current += (Math.random() * driftRange * 2 - driftRange);
                current = ((current % L) + L) % L;
                offsets.push(current);
            }
            return offsets;

        case "pack":
            // random pick from 0, 25%, 50%, 75%, 100%
            const packValues = [0, L * 0.25, L * 0.5, L * 0.75, L];
            for (let i = 0; i < count; i++) {
                offsets.push(packValues[Math.floor(Math.random() * packValues.length)]);
            }
            return offsets;

        case "scandi":
            // 0, 50%, random 20–40%, random 60–80%, repeat
            const rnd = (min, max) => min + Math.random() * (max - min);
            for (let i = 0; i < count; i++) {
                const m = i % 4;
                if (m === 0) offsets.push(0);
                else if (m === 1) offsets.push(L * 0.5);
                else if (m === 2) offsets.push(L * rnd(0.20, 0.40));
                else offsets.push(L * rnd(0.60, 0.80));
            }
            return offsets;

        case "designer4":
            // 0 → 50% → 30% → 80% → repeat
            const cycle = [0, L * 0.5, L * 0.3, L * 0.8];
            for (let i = 0; i < count; i++)
                offsets.push(cycle[i % 4]);
            return offsets;

        default:
            return null;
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

    // --- NEW: Full preset engine ---
    if (preset !== "none") {
        offsets = generatePresetOffsets(preset, panelL, count);
    } else {
        // Random min–max as before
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

    //const scale = 0.05;
   const scaleX = 1000 / roomL;   // target canvas preview width
   const scaleY = 500 / roomW;    // target canvas preview height

   // Choose the *larger* scale so the layout fills the box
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
// ============ CSV UPLOAD ====================================
// ============================================================
document.getElementById("offsetFile").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const lines = event.target.result.split("\n");

        const hasHeader = lines[0].toLowerCase().includes("offset");
        const start = hasHeader ? 1 : 0;

        const offsets = [];

        for (let i = start; i < lines.length; i++) {
            const v = parseInt(lines[i]);
            if (!isNaN(v)) offsets.push(v);
        }

        document.getElementById("offsetEditor").value = offsets.join(",");
        renderLayout();
    };
    reader.readAsText(file);
};

// ============================================================
// ============ DOWNLOAD CSV ==================================
// ============================================================
document.getElementById("downloadCSV").onclick = () => {
    const offsets = parseOffsets();
    if (offsets.length === 0) return alert("No offsets to download.");

    const csv = "offset_mm\n" + offsets.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "offsets.csv";
    a.click();

    URL.revokeObjectURL(url);
};

// ============================================================
// ============ DXF GENERATION ================================
// ============================================================
function generateDXF(offsets, roomW, roomL, panelW, panelL) {
    let dxf = `0
SECTION
2
ENTITIES
`;

    const nRows = Math.floor(roomW / panelW);
    for (let row = 0; row < nRows; row++) {
        const y = row * panelW;
        let x = 0;
        const offset = offsets.length ? offsets[row % offsets.length] % panelL : 0;

        function rect(len) {
            dxf += `0
LWPOLYLINE
100
AcDbPolyline
90
4
70
1
10
${x}
20
${y}
10
${x + len}
20
${y}
10
${x + len}
20
${y + panelW}
10
${x}
20
${y + panelW}
`;
        }

        if (offset > 0) {
            rect(offset);
            x += offset;
        }

        const nFull = Math.floor((roomL - x) / panelL);
        for (let i = 0; i < nFull; i++) {
            rect(panelL);
            x += panelL;
        }

        const rem = roomL - x;
        if (rem > 0.1) rect(rem);
    }

    dxf += `0
ENDSEC
0
EOF`;
    return dxf;
}

// ============================================================
// ============ EXPORT DXF ====================================
// ============================================================
document.getElementById("exportDXF").onclick = () => {
    const offsets = parseOffsets();
    const roomL = parseFloat(document.getElementById("roomL").value);
    const roomW = parseFloat(document.getElementById("roomW").value);
    const panelL = parseFloat(document.getElementById("panelL").value);
    const panelW = parseFloat(document.getElementById("panelW").value);

    const dxf = generateDXF(offsets, roomW, roomL, panelW, panelL);
    const blob = new Blob([dxf], { type: "application/dxf" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "panel_layout.dxf";
    a.click();

    URL.revokeObjectURL(url);
};

// ============================================================
// ============ LIVE OFFSET EDITING ===========================
// ============================================================
document.getElementById("offsetEditor").addEventListener("input", renderLayout);
