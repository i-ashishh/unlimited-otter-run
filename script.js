(() => {
    "use strict";

    // --- DOM REFERENCES ---
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d", { alpha: false });
    const denPreviewCanvas = document.getElementById("den-preview-canvas");
    const denCtx = denPreviewCanvas.getContext("2d");

    const scoreEl = document.getElementById("score-value");
    const coinsHudEl = document.getElementById("coins-hud");
    const distanceEl = document.getElementById("distance-value");
    const rightHudLabel = document.getElementById("right-hud-label");
    const modeHudEl = document.getElementById("mode-hud");
    const biomePill = document.getElementById("biome-pill");
    const powerupHud = document.getElementById("powerup-hud");
    const comboEl = document.getElementById("combo");
    const toastEl = document.getElementById("toast");
    const scorePanel = document.getElementById("score-panel");
    const pauseButton = document.getElementById("pause-button");
    const touchControlsEl = document.getElementById("touch-controls");
    const touchButtons = document.querySelectorAll(".touch-btn");

    const startScreen = document.getElementById("start-screen");
    const pauseScreen = document.getElementById("pause-screen");
    const gameOverScreen = document.getElementById("game-over-screen");
    const denScreen = document.getElementById("den-screen");
    const missionsScreen = document.getElementById("missions-screen");
    const settingsScreen = document.getElementById("settings-screen");
    const tutorialScreen = document.getElementById("tutorial-screen");

    const menuCoinsEl = document.getElementById("menu-coins");
    const menuBestEl = document.getElementById("menu-best");
    const denCoinsEl = document.getElementById("den-coins");
    const denGridEl = document.getElementById("den-grid");
    const missionsListEl = document.getElementById("missions-list");
    const dailySeedLabel = document.getElementById("daily-seed-label");

    const finalScoreEl = document.getElementById("final-score");
    const finalDistanceEl = document.getElementById("final-distance");
    const finalCoinsEl = document.getElementById("final-coins");
    const bestScoreEl = document.getElementById("best-score");
    const overEyebrowEl = document.getElementById("over-eyebrow");
    const titleOverEl = document.getElementById("title-over");

    const setSoundBtn = document.getElementById("set-sound-btn");
    const setVolumeInput = document.getElementById("set-volume");
    const setHapticBtn = document.getElementById("set-haptic-btn");
    const setMotionBtn = document.getElementById("set-motion-btn");
    const setLayoutSelect = document.getElementById("set-layout");

    // --- CONSTANTS ---
    const TAU = Math.PI * 2;
    const LANES = [-1, 0, 1];
    const MAX_DT = 1 / 30;
    const SPAWN_Z = 1.18;
    const HIT_Z = 0.125;
    const MISS_Z = -0.10;
    const ROAD_FAR = 58;
    const ROAD_NEAR = 520;
    const SAVE_KEY = "unlimited_otter_run_v2";

    const BIOMES = [
        { id: "emerald", name: "EMERALD JUNGLE", minDist: 0, skyTop: "#42b6e8", skyMid: "#7dcdba", skyBottom: "#d8efb4", far: "#1f5731", ground: "#173e21", track: "#75411e", leaf: "#43a84b", mote: "#fff6a8" },
        { id: "river", name: "RIVER KINGDOM", minDist: 350, skyTop: "#1e90c9", skyMid: "#62d2d8", skyBottom: "#c4f4ef", far: "#17545a", ground: "#13474d", track: "#8a6d4b", leaf: "#2ea889", mote: "#b8ffff" },
        { id: "ruins", name: "FORGOTTEN RUINS", minDist: 700, skyTop: "#d96b38", skyMid: "#f0a957", skyBottom: "#f8ddb0", far: "#57432d", ground: "#2c2419", track: "#696158", leaf: "#7a8f3d", mote: "#ffd27a" },
        { id: "moonlit", name: "MOONLIT WILDS", minDist: 1050, skyTop: "#090f2e", skyMid: "#1b2859", skyBottom: "#38527d", far: "#0d1f2d", ground: "#091722", track: "#383e54", leaf: "#29857d", mote: "#82ffdb" }
    ];

    const COSMETICS = [
        { id: "fur_classic", slot: "fur", name: "River Brown", cost: 0, fur: "#8b552c", dark: "#603518", light: "#b87943", belly: "#e8cc85" },
        { id: "fur_gold", slot: "fur", name: "Sun Golden", cost: 40, fur: "#d69229", dark: "#8f590e", light: "#f0b956", belly: "#fff2c2" },
        { id: "fur_frost", slot: "fur", name: "Frost Silver", cost: 75, fur: "#98a9b8", dark: "#5c6c7a", light: "#c6d4e0", belly: "#f0f6fa" },
        { id: "fur_shadow", slot: "fur", name: "Moon Shadow", cost: 110, fur: "#3a3852", dark: "#1e1d2e", light: "#64618a", belly: "#b7b5d9" },
        { id: "hat_none", slot: "hat", name: "No Hat", cost: 0 },
        { id: "hat_pith", slot: "hat", name: "Explorer Pith", cost: 35 },
        { id: "hat_bamboo", slot: "hat", name: "Bamboo Straw", cost: 60 },
        { id: "hat_crown", slot: "hat", name: "Leaf Crown", cost: 90 },
        { id: "acc_none", slot: "acc", name: "No Accessory", cost: 0 },
        { id: "acc_scarf", slot: "acc", name: "Jade Scarf", cost: 30 },
        { id: "acc_medal", slot: "acc", name: "Paw Medal", cost: 65 },
        { id: "acc_bolt", slot: "acc", name: "Volt Bandana", cost: 100 }
    ];

    // --- DETERMINISTIC DAILY SEED ---
    function getTodayStr() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    function makeRng(seedStr) {
        let h = 2166136261;
        for (let i = 0; i < seedStr.length; i++) {
            h ^= seedStr.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return () => {
            h += 0x6D2B79F5;
            let t = Math.imul(h ^ (h >>> 15), 1 | h);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // --- PERSISTENCE ---
    function defaultSave() {
        let legacyBest = 0;
        try { legacyBest = parseInt(localStorage.getItem("unlimitedOtterRunBest") || "0", 10) || 0; } catch {}
        return {
            version: 2,
            bestScore: legacyBest,
            bestDistance: 0,
            lifetimeCoins: 0,
            totalDodged: 0,
            bestCombo: 0,
            unlockedCosmetics: ["fur_classic", "hat_none", "acc_none"],
            equipped: { fur: "fur_classic", hat: "hat_none", acc: "acc_none" },
            unlockedBiomes: ["emerald"],
            completedMissions: [],
            dailyCompletedDate: "",
            settings: { sound: true, volume: 70, haptic: true, reducedMotion: false, touchLayout: "standard" }
        };
    }
    function loadSave() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return defaultSave();
            const p = JSON.parse(raw);
            if (!p || p.version !== 2) return defaultSave();
            return {
                ...defaultSave(),
                ...p,
                equipped: { ...defaultSave().equipped, ...(p.equipped || {}) },
                settings: { ...defaultSave().settings, ...(p.settings || {}) }
            };
        } catch { return defaultSave(); }
    }
    function persistSave() {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch {}
    }

    let saveData = loadSave();

    // --- RUNTIME STATE ---
    let width = 1, height = 1, dpr = 1;
    let HORIZON = 0.31;
    let gameState = "menu";
    let gameMode = "classic";
    let lastTime = 0, visualTime = 0, runTime = 0;
    let score = 0, distance = 0, runCoins = 0, combo = 0, comboTimer = 0, runDodged = 0;
    let timeTrialLeft = 60;
    let worldSpeed = 0.46, spawnTimer = 0.9, screenShake = 0, flashTimer = 0;
    let rngFn = Math.random;
    let currentBiomeIdx = 0;
    let nextSurgeDist = 400;
    let surgeTimer = 0;

    const powerups = { magnet: 0, shield: false, doublePaw: 0, dash: 0 };

    const player = {
        lane: 0, targetLane: 0, laneVisual: 0, tilt: 0,
        jumpY: 0, jumpVelocity: 0, duckTimer: 0,
        runPhase: 0, landSquash: 0, invulnTimer: 0
    };

    const obstacles = [], particles = [], speedLines = [], worldPopups = [], ambientMotes = [];

    // --- HELPERS ---
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const rand = (a, b) => a + rngFn() * (b - a);
    const choose = (arr) => arr[Math.floor(rngFn() * arr.length)];
    const formatScore = (v) => String(Math.max(0, Math.floor(v))).padStart(5, "0");
    const formatDistance = (v) => `${String(Math.max(0, Math.floor(v))).padStart(3, "0")} m`;
    function show(el) { el.classList.add("active"); }
    function hide(el) { el.classList.remove("active"); }

    let toastTimeout = null;
    function showToast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 1800);
    }

    function addWorldPopup(text, color = "#fff5cf") {
        if (saveData.settings.reducedMotion) return;
        const px = width / 2 + player.laneVisual * roadHalfWidth(0) * 0.44;
        const py = height * 0.72 - player.jumpY;
        worldPopups.push({ text, x: px, y: py, life: 0.85, color });
    }

    function vibrate(ms) {
        if (saveData.settings.haptic && navigator.vibrate) {
            try { navigator.vibrate(ms); } catch {}
        }
    }

    // --- AUDIO ENGINE ---
    let audioCtx = null;
    function ensureAudio() {
        if (!saveData.settings.sound) return;
        if (!audioCtx) {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (Ctor) audioCtx = new Ctor();
        }
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    }
    function playSynth(type, startF, endF, dur, baseVol) {
        if (!saveData.settings.sound || !audioCtx) return;
        const vol = baseVol * (saveData.settings.volume / 100);
        if (vol <= 0.0005) return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(startF, now);
            if (endF) osc.frequency.exponentialRampToValueAtTime(endF, now + dur);
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + dur);
        } catch {}
    }
    const sfx = {
        menu: () => playSynth("square", 520, 720, 0.1, 0.03),
        lane: () => playSynth("square", 300, 250, 0.05, 0.02),
        jump: () => playSynth("square", 250, 480, 0.16, 0.035),
        duck: () => playSynth("square", 400, 200, 0.14, 0.03),
        coin: () => { playSynth("sine", 880, 990, 0.09, 0.05); setTimeout(() => playSynth("sine", 1318, 1760, 0.16, 0.05), 55); },
        power: () => { playSynth("triangle", 440, 880, 0.18, 0.06); setTimeout(() => playSynth("sine", 660, 1320, 0.22, 0.05), 80); },
        shieldHit: () => playSynth("sawtooth", 340, 140, 0.25, 0.05),
        crash: () => { playSynth("sawtooth", 150, 40, 0.35, 0.06); setTimeout(() => playSynth("square", 100, 30, 0.35, 0.05), 50); }
    };

    // --- CANVAS SIZING ---
    function resize() {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
    }
    window.addEventListener("resize", resize, { passive: true });

    // --- 3D PERSPECTIVE ---
    const horizonY = () => height * HORIZON;
    const perspectiveT = (z) => clamp(1 - z / SPAWN_Z, 0, 1);
    const roadHalfWidth = (z) => lerp(Math.min(ROAD_FAR, width * 0.15), Math.min(ROAD_NEAR, width * 0.49), perspectiveT(z));
    const roadY = (z) => horizonY() + perspectiveT(z) * (height - horizonY() + 54);
    const laneScreenX = (lane, z) => width / 2 + lane * roadHalfWidth(z) * 0.44;
    const objectScale = (z) => lerp(0.18, Math.min(1.32, Math.max(0.82, width / 760)), perspectiveT(z));

    function drawPath(c, pts, fill) {
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
    }

    function currentBiome() {
        let idx = 0;
        for (let i = 0; i < BIOMES.length; i++) {
            if (distance >= BIOMES[i].minDist) idx = i;
        }
        return idx;
    }

    function drawEnvironment(dt) {
        const b = BIOMES[currentBiomeIdx];
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, b.skyTop);
        grad.addColorStop(0.52, b.skyMid);
        grad.addColorStop(1, b.skyBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const orbX = width * 0.76, orbY = height * 0.17, orbR = Math.min(width, height) * 0.075;
        const orbGrad = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, orbR);
        orbGrad.addColorStop(0, b.id === "moonlit" ? "rgba(210,235,255,0.95)" : "rgba(255,248,190,0.95)");
        orbGrad.addColorStop(1, "rgba(255,248,190,0)");
        ctx.fillStyle = orbGrad;
        ctx.fillRect(orbX - orbR, orbY - orbR, orbR * 2, orbR * 2);

        const base = horizonY() + 24;
        ctx.fillStyle = b.far;
        ctx.beginPath();
        ctx.moveTo(0, base + 70);
        for (let x = 0; x <= width + 140; x += 70) {
            const h = b.id === "ruins" ? ((x % 140 === 0) ? 58 : 22) : ((Math.sin(x * 0.04) * 0.5 + 0.5) * 52);
            ctx.lineTo(x, base - h);
            ctx.lineTo(x + 35, base + 45);
        }
        ctx.lineTo(width, base + 100);
        ctx.lineTo(0, base + 100);
        ctx.fill();

        const hy = horizonY(), nearY = height + 50, farH = roadHalfWidth(SPAWN_Z), nearH = roadHalfWidth(0);
        ctx.fillStyle = b.ground;
        ctx.fillRect(0, hy, width, height - hy);

        if (b.id === "river") {
            ctx.fillStyle = "rgba(46, 210, 224, 0.34)";
            ctx.fillRect(0, hy + 10, width * 0.28, height - hy);
            ctx.fillRect(width * 0.72, hy + 10, width * 0.28, height - hy);
        }

        drawPath(ctx, [[width / 2 - farH, hy], [width / 2 + farH, hy], [width / 2 + nearH, nearY], [width / 2 - nearH, nearY]], "#4d351e");
        const rFar = Math.max(20, farH * 0.84), rNear = Math.max(80, nearH * 0.88);
        drawPath(ctx, [[width / 2 - rFar, hy], [width / 2 + rFar, hy], [width / 2 + rNear, nearY], [width / 2 - rNear, nearY]], b.track);

        const dashSpeed = (distance * 0.015) % 1;
        for (const lane of [-0.5, 0.5]) {
            const farX = width / 2 + lane * rFar * 1.04, nearX = width / 2 + lane * rNear * 1.04;
            for (let i = 0; i < 10; i++) {
                const t0 = (i * 0.2 + dashSpeed) % 1, t1 = clamp(t0 + 0.1, 0, 1);
                ctx.strokeStyle = "rgba(255,238,177,0.45)";
                ctx.lineWidth = Math.max(1, 3.5 * t0);
                ctx.beginPath();
                ctx.moveTo(lerp(farX, nearX, t0), lerp(hy, nearY, t0));
                ctx.lineTo(lerp(farX, nearX, t1), lerp(hy, nearY, t1));
                ctx.stroke();
            }
        }

        for (const side of [-1, 1]) {
            const inner = side < 0 ? width * 0.27 : width * 0.73;
            for (let i = 0; i < 9; i++) {
                const t = i / 8, x = side < 0 ? lerp(0, inner, t) : lerp(inner, width, t);
                const s = lerp(24, 78, t);
                ctx.save();
                ctx.translate(x, lerp(hy + 12, height + 20, t));
                ctx.rotate((side < 0 ? -1 : 1) * (0.38 + i * 0.06));
                ctx.fillStyle = b.leaf;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(s * 0.35, -s * 0.45, s, -s * 0.18);
                ctx.quadraticCurveTo(s * 0.5, s * 0.08, 0, 0);
                ctx.fill();
                ctx.restore();
            }
        }

        // Ambient Biome Motes
        if (!saveData.settings.reducedMotion) {
            while (ambientMotes.length < 18) {
                ambientMotes.push({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 18, vy: -12 - Math.random() * 20, r: 2 + Math.random() * 2.5 });
            }
            ctx.fillStyle = b.mote;
            for (const m of ambientMotes) {
                m.x += m.vx * dt;
                m.y += m.vy * dt;
                if (m.y < 0) { m.y = height; m.x = Math.random() * width; }
                ctx.globalAlpha = 0.55;
                ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }
    }

    // --- OBSTACLE & POWER-UP SPAWNING (GUARANTEED SURVIVABLE ROUTE) ---
    function spawnWave() {
        const diff = clamp(distance / 1400, 0, 1);
        const roll = rngFn();

        if (surgeTimer > 0) {
            const lane = choose(LANES);
            for (let i = 0; i < 4; i++) {
                obstacles.push({ kind: "coin", type: "coin", lane, z: SPAWN_Z + i * 0.1, hit: false, spin: rand(0, TAU) });
            }
            return;
        }

        if (roll < 0.14) {
            const pType = choose(["magnet", "shield", "doublePaw", "dash"]);
            obstacles.push({ kind: "powerup", type: pType, lane: choose(LANES), z: SPAWN_Z, hit: false, spin: rand(0, TAU) });
            return;
        }

        if (roll < 0.34) {
            const lane = choose(LANES);
            const count = Math.floor(rand(3, 6));
            for (let i = 0; i < count; i++) {
                obstacles.push({ kind: "coin", type: "coin", lane, z: SPAWN_Z + i * 0.11, hit: false, spin: rand(0, TAU) });
            }
            return;
        }

        const safeLane = choose(LANES);
        const groundTypes = distance > 200
            ? ["crate", "rock", "log", "broken_bridge", "river_gap", "rolling_boulder", "falling_log"]
            : ["crate", "rock", "log"];
        const overheadTypes = ["vine", "swinging_branch"];

        if (rngFn() < 0.35) {
            LANES.forEach(l => {
                if (l !== safeLane && rngFn() < 0.7) {
                    obstacles.push({ kind: "obstacle", type: choose(overheadTypes), lane: l, z: SPAWN_Z, hit: false, phase: rand(0, TAU) });
                }
            });
            obstacles.push({ kind: "coin", type: "coin", lane: safeLane, z: SPAWN_Z + 0.04, hit: false, spin: 0 });
        } else {
            const blockCount = diff > 0.25 && rngFn() < 0.65 ? 2 : 1;
            const candidates = LANES.filter(l => l !== safeLane);
            for (let i = 0; i < blockCount; i++) {
                const l = candidates[i];
                const t = (distance > 350 && rngFn() < 0.2) ? "moving_barrier" : choose(groundTypes);
                obstacles.push({
                    kind: "obstacle",
                    type: t,
                    lane: l,
                    baseLane: l,
                    z: SPAWN_Z,
                    hit: false,
                    phase: rand(0, TAU),
                    speedMult: t === "rolling_boulder" ? 1.25 : 1.0
                });
            }
            obstacles.push({ kind: "coin", type: "coin", lane: safeLane, z: SPAWN_Z + 0.05, hit: false, spin: 0 });
        }
    }

    // --- OBSTACLE & POWER-UP ARTWORK ---
    function drawItem(item) {
        if (item.kind === "coin") {
            const pulse = 1 + Math.sin(visualTime * 8 + item.spin) * 0.08;
            ctx.scale(pulse, 1);
            ctx.fillStyle = "#ffc928";
            ctx.beginPath(); ctx.arc(0, -38, 22, 0, TAU); ctx.fill();
            ctx.strokeStyle = "#fff0a3"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, -38, 15, 0, TAU); ctx.stroke();
            return;
        }
        if (item.kind === "powerup") {
            const bob = Math.sin(visualTime * 6 + item.spin) * 6;
            ctx.translate(0, -44 + bob);
            const map = {
                magnet: { col: "#ff4c6a", sym: "U" },
                shield: { col: "#4ce6ff", sym: "O" },
                doublePaw: { col: "#ffc928", sym: "2x" },
                dash: { col: "#ffe63b", sym: "⚡" }
            }[item.type];
            ctx.fillStyle = map.col;
            ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = "#08110b";
            ctx.font = "900 18px Courier New";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(map.sym, 0, 1);
            return;
        }

        switch (item.type) {
            case "crate":
                ctx.fillStyle = "#75411e"; ctx.fillRect(-38, -72, 76, 68);
                ctx.strokeStyle = "#42230f"; ctx.lineWidth = 6; ctx.strokeRect(-38, -72, 76, 68);
                break;
            case "rock":
                drawPath(ctx, [[-45,-4],[-36,-44],[-4,-63],[29,-49],[48,-14],[29,0],[-20,0]], "#465047");
                drawPath(ctx, [[-31,-10],[-26,-39],[-5,-52],[22,-42],[31,-17],[13,-7]], "#6b7569");
                break;
            case "log":
            case "falling_log": {
                const dropOff = item.type === "falling_log" ? clamp((item.z - 0.55) * 180, 0, 120) : 0;
                ctx.translate(0, -dropOff);
                ctx.save(); ctx.rotate(-0.1);
                ctx.fillStyle = "#75411e"; ctx.fillRect(-48, -52, 96, 48);
                ctx.fillStyle = "#42230f"; ctx.beginPath(); ctx.ellipse(-48, -28, 14, 24, 0, 0, TAU); ctx.fill();
                ctx.restore();
                break;
            }
            case "vine":
            case "swinging_branch": {
                const sway = item.type === "swinging_branch" ? Math.sin(visualTime * 4 + item.phase) * 14 : 0;
                ctx.translate(sway, 0);
                ctx.strokeStyle = "#1f6b34"; ctx.lineWidth = 13;
                ctx.beginPath(); ctx.moveTo(-55, -135); ctx.quadraticCurveTo(0, -72, 55, -135); ctx.stroke();
                ctx.strokeStyle = "#79d45b"; ctx.lineWidth = 5;
                ctx.beginPath(); ctx.moveTo(-55, -135); ctx.quadraticCurveTo(0, -74, 55, -135); ctx.stroke();
                break;
            }
            case "broken_bridge":
                ctx.fillStyle = "#2b1608"; ctx.fillRect(-48, -14, 96, 20);
                ctx.fillStyle = "#8a5229"; ctx.fillRect(-48, -22, 26, 12); ctx.fillRect(22, -22, 26, 12);
                break;
            case "river_gap":
                ctx.fillStyle = "#1285a8"; ctx.fillRect(-52, -12, 104, 22);
                ctx.strokeStyle = "#7ef4ff"; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(-40, -2); ctx.lineTo(40, -2); ctx.stroke();
                break;
            case "rolling_boulder":
                ctx.rotate(-visualTime * 7);
                ctx.fillStyle = "#5c645a"; ctx.beginPath(); ctx.arc(0, -34, 34, 0, TAU); ctx.fill();
                ctx.strokeStyle = "#363b35"; ctx.lineWidth = 5; ctx.stroke();
                break;
            case "moving_barrier":
                ctx.fillStyle = "#b83c2a"; ctx.fillRect(-40, -74, 80, 70);
                ctx.fillStyle = "#ffd042"; ctx.fillRect(-34, -52, 68, 12);
                break;
        }
    }

    // --- OTTER CHARACTER RENDERER (REUSABLE FOR GAME & DEN PREVIEW) ---
    function drawOtterCharacter(c, cx, cy, scaleFactor, phase, tilt, duck, squash, showAuras) {
        const fur = COSMETICS.find(item => item.id === saveData.equipped.fur) || COSMETICS[0];

        c.save();
        c.translate(cx, cy);
        c.scale(scaleFactor, scaleFactor);
        c.rotate(tilt);

        if (showAuras && powerups.shield) {
            c.strokeStyle = "rgba(76, 230, 255, 0.85)";
            c.lineWidth = 5;
            c.beginPath(); c.arc(0, -8, 68, 0, TAU); c.stroke();
        }
        if (showAuras && powerups.dash > 0) {
            c.strokeStyle = "rgba(255, 230, 59, 0.9)";
            c.lineWidth = 4;
            c.beginPath(); c.arc(0, -8, 62, 0, TAU); c.stroke();
        }

        c.scale(1 + squash * 0.07, duck ? 0.65 : 1);

        // Tail
        c.save(); c.rotate(-0.18 + Math.sin(phase * 0.9) * 0.15);
        c.fillStyle = fur.dark; c.beginPath(); c.ellipse(-49, 25, 28, 12, -0.3, 0, TAU); c.fill();
        c.fillStyle = fur.fur; c.beginPath(); c.ellipse(-46, 20, 24, 9, -0.3, 0, TAU); c.fill();
        c.restore();

        const legSwing = Math.sin(phase) * 12, armSwing = Math.sin(phase + Math.PI) * 14;
        [[-23, 54, legSwing], [23, 54, -legSwing]].forEach(([lx, ly, sw]) => {
            c.save(); c.translate(lx, ly); c.rotate(sw * 0.018);
            c.fillStyle = fur.dark; c.fillRect(-10, -4, 20, 25);
            c.fillStyle = fur.fur; c.fillRect(-8, -2, 16, 23);
            c.restore();
        });

        // Body
        c.fillStyle = fur.dark; c.beginPath(); c.roundRect(-35, -5, 70, 72, 24); c.fill();
        c.fillStyle = fur.fur; c.beginPath(); c.roundRect(-30, -10, 60, 72, 22); c.fill();
        c.fillStyle = fur.belly; c.beginPath(); c.ellipse(0, 24, 22, 29, 0, 0, TAU); c.fill();

        // Accessory
        if (saveData.equipped.acc === "acc_scarf") {
            c.fillStyle = "#26d99a"; c.fillRect(-26, -6, 52, 12);
        } else if (saveData.equipped.acc === "acc_medal") {
            c.fillStyle = "#ffc928"; c.beginPath(); c.arc(0, 12, 9, 0, TAU); c.fill();
        } else if (saveData.equipped.acc === "acc_bolt") {
            c.fillStyle = "#ffe63b"; c.fillRect(-28, -52, 56, 8);
        }

        // Arms
        [[-32, 17, -armSwing], [32, 17, armSwing]].forEach(([ax, ay, sw]) => {
            c.save(); c.translate(ax, ay); c.rotate(sw * 0.015);
            c.fillStyle = fur.dark; c.beginPath(); c.roundRect(-8, 0, 16, 36, 8); c.fill();
            c.fillStyle = fur.fur; c.beginPath(); c.roundRect(-6, -2, 12, 33, 7); c.fill();
            c.restore();
        });

        // Head
        c.fillStyle = fur.dark; c.beginPath(); c.ellipse(0, -32, 44, 38, 0, 0, TAU); c.fill();
        c.fillStyle = fur.fur; c.beginPath(); c.ellipse(0, -36, 40, 35, 0, 0, TAU); c.fill();
        [[-31, -59], [31, -59]].forEach(([ex, ey]) => {
            c.fillStyle = fur.dark; c.beginPath(); c.arc(ex, ey, 13, 0, TAU); c.fill();
            c.fillStyle = fur.light; c.beginPath(); c.arc(ex, ey, 7, 0, TAU); c.fill();
        });

        // Hat
        if (saveData.equipped.hat === "hat_pith") {
            c.fillStyle = "#d9c38c"; c.beginPath(); c.ellipse(0, -64, 44, 10, 0, 0, TAU); c.fill();
            c.beginPath(); c.arc(0, -66, 26, Math.PI, 0); c.fill();
        } else if (saveData.equipped.hat === "hat_bamboo") {
            drawPath(c, [[-48,-58],[0,-90],[48,-58]], "#e3be5b");
        } else if (saveData.equipped.hat === "hat_crown") {
            drawPath(c, [[-26,-62],[-18,-82],[-6,-68],[0,-86],[6,-68],[18,-82],[26,-62]], "#73ff61");
        }

        // Face
        c.fillStyle = fur.light; c.beginPath(); c.ellipse(-14, -30, 13, 18, 0, 0, TAU); c.ellipse(14, -30, 13, 18, 0, 0, TAU); c.fill();
        c.fillStyle = "#10100d"; c.beginPath(); c.arc(-15, -42, 6, 0, TAU); c.arc(15, -42, 6, 0, TAU); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(-13, -44, 2, 0, TAU); c.arc(17, -44, 2, 0, TAU); c.fill();
        c.fillStyle = fur.belly; c.beginPath(); c.ellipse(0, -22, 18, 13, 0, 0, TAU); c.fill();
        c.fillStyle = "#10100d"; c.beginPath(); c.ellipse(0, -27, 7, 5, 0, 0, TAU); c.fill();

        c.restore();
    }

    function drawOtter() {
        const x = width / 2 + player.laneVisual * roadHalfWidth(0) * 0.44;
        const baseY = height * 0.86 - player.jumpY * 1.05;
        const bob = Math.sin(player.runPhase) * (player.jumpY > 2 ? 1.0 : 4.2);

        ctx.fillStyle = `rgba(0,0,0,${clamp(0.28 - player.jumpY / 650, 0.06, 0.28)})`;
        ctx.beginPath(); ctx.ellipse(x, baseY + 12 + player.jumpY * 0.08, 52, 14, 0, 0, TAU); ctx.fill();

        const tilt = player.tilt + (player.jumpY > 0 ? 0 : clamp((worldSpeed - 0.46) * 0.14, 0, 0.22));
        drawOtterCharacter(ctx, x, baseY + bob, 1, player.runPhase, tilt, player.duckTimer > 0, player.landSquash, true);
    }

    function renderDenPreview() {
        denCtx.clearRect(0, 0, denPreviewCanvas.width, denPreviewCanvas.height);
        drawOtterCharacter(denCtx, denPreviewCanvas.width / 2, denPreviewCanvas.height * 0.62, 0.72, visualTime * 6, 0, false, 0, false);
    }

    function burst(x, y, color, count, spdMin, spdMax) {
        if (saveData.settings.reducedMotion) return;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * TAU, s = spdMin + Math.random() * (spdMax - spdMin);
            particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 25, life: 0.25 + Math.random() * 0.2, color, size: 3 + Math.random() * 4 });
        }
    }

    function drawSpeedLines(dt) {
        if (saveData.settings.reducedMotion || (worldSpeed < 0.72 && surgeTimer <= 0)) return;
        ctx.save();
        ctx.globalAlpha = clamp((worldSpeed - 0.68) * 1.4, 0.12, 0.38);
        ctx.strokeStyle = powerups.dash > 0 ? "#ffe63b" : "#ffffff";
        ctx.lineWidth = 1.6;
        const cx = width / 2, cy = height / 2;
        while (speedLines.length < 22) speedLines.push({ angle: Math.random() * TAU, dist: 0.3 + Math.random() * 0.7, speed: 1.5 + Math.random() * 2 });
        for (let i = speedLines.length - 1; i >= 0; i--) {
            const sl = speedLines[i];
            sl.dist += sl.speed * dt;
            if (sl.dist > 1.5) { speedLines.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(sl.angle) * (width * sl.dist), cy + Math.sin(sl.angle) * (height * sl.dist));
            ctx.lineTo(cx + Math.cos(sl.angle) * (width * (sl.dist + 0.14)), cy + Math.sin(sl.angle) * (height * (sl.dist + 0.14)));
            ctx.stroke();
        }
        ctx.restore();
    }

    // --- GAMEPLAY LIFECYCLE ---
    function startRun() {
        ensureAudio();
        gameState = "playing";
        score = 0; distance = 0; runCoins = 0; combo = 0; comboTimer = 0; runDodged = 0; runTime = 0;
        timeTrialLeft = 60;
        worldSpeed = 0.46;
        spawnTimer = 0.85;
        HORIZON = 0.31;
        currentBiomeIdx = 0;
        nextSurgeDist = 400;
        surgeTimer = 0;
        powerups.magnet = 0; powerups.shield = false; powerups.doublePaw = 0; powerups.dash = 0;

        rngFn = gameMode === "daily" ? makeRng(getTodayStr()) : Math.random;

        obstacles.length = 0;
        particles.length = 0;
        speedLines.length = 0;
        worldPopups.length = 0;

        player.lane = 0; player.targetLane = 0; player.laneVisual = 0; player.tilt = 0;
        player.jumpY = 0; player.jumpVelocity = 0; player.duckTimer = 0; player.runPhase = 0; player.landSquash = 0; player.invulnTimer = 0;

        hide(startScreen); hide(pauseScreen); hide(gameOverScreen);
        hide(denScreen); hide(missionsScreen); hide(settingsScreen); hide(tutorialScreen);

        modeHudEl.textContent = gameMode.toUpperCase().replace("_", " ");
        rightHudLabel.textContent = gameMode === "time_trial" ? "TIME LEFT" : "DISTANCE";
        biomePill.textContent = BIOMES[0].name;
        lastTime = performance.now();
        sfx.menu();
    }

    function pauseGame() {
        if (gameState !== "playing") return;
        gameState = "paused";
        show(pauseScreen);
    }

    function resumeGame() {
        if (gameState !== "paused") return;
        gameState = "playing";
        hide(pauseScreen);
        lastTime = performance.now();
    }

    function endRun(victory = false) {
        gameState = "gameover";
        screenShake = 1.1;
        flashTimer = 0.25;

        saveData.lifetimeCoins += runCoins;
        saveData.totalDodged += runDodged;
        if (combo > saveData.bestCombo) saveData.bestCombo = combo;
        if (score > saveData.bestScore) saveData.bestScore = Math.floor(score);
        if (distance > saveData.bestDistance) saveData.bestDistance = Math.floor(distance);

        if (gameMode === "daily" && distance >= 300) {
            saveData.dailyCompletedDate = getTodayStr();
        }
        checkMissions();
        persistSave();
        syncMenuStats();

        overEyebrowEl.textContent = victory ? "TIME TRIAL COMPLETE!" : "THE JUNGLE WINS THIS ROUND";
        titleOverEl.innerHTML = victory ? 'RUN <span>COMPLETE!</span>' : 'OTTER <span>CRASHED!</span>';
        finalScoreEl.textContent = formatScore(score);
        finalDistanceEl.textContent = formatDistance(distance);
        finalCoinsEl.textContent = String(runCoins);
        bestScoreEl.textContent = formatScore(saveData.bestScore);
        comboEl.classList.remove("show");
        sfx.crash();
        vibrate(60);
        show(gameOverScreen);
    }

    // --- CONTROLS ---
    let lastActionStamp = 0;
    function moveLane(dir) {
        if (gameState !== "playing") return;
        player.targetLane = clamp(player.targetLane + dir, -1, 1);
        sfx.lane();
        vibrate(10);
    }
    function jump() {
        if (gameState !== "playing") return;
        if (player.jumpY <= 0.5) {
            player.jumpVelocity = 16.5;
            player.jumpY = 0.1;
            player.duckTimer = 0;
            burst(width / 2 + player.laneVisual * roadHalfWidth(0) * 0.44, height * 0.86, "#d5ba7f", 9, 15, 55);
            sfx.jump();
            vibrate(14);
        }
    }
    function duckStart() {
        if (gameState !== "playing") return;
        if (player.jumpY <= 1.2) {
            player.duckTimer = 0.58;
            sfx.duck();
            vibrate(10);
        }
    }

    function dispatchControl(action) {
        const now = performance.now();
        if (now - lastActionStamp < 45) return;
        lastActionStamp = now;
        ensureAudio();
        if (action === "left") moveLane(-1);
        else if (action === "right") moveLane(1);
        else if (action === "jump") jump();
        else if (action === "duck") duckStart();
    }

    touchButtons.forEach(btn => {
        btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (btn.setPointerCapture) {
                try { btn.setPointerCapture(e.pointerId); } catch {}
            }
            dispatchControl(btn.dataset.action);
        });
        btn.addEventListener("pointercancel", (e) => {
            if (btn.releasePointerCapture) {
                try { btn.releasePointerCapture(e.pointerId); } catch {}
            }
        });
    });

    let swipeStart = null;
    canvas.addEventListener("pointerdown", (e) => {
        if (gameState !== "playing") return;
        ensureAudio();
        swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
        if (canvas.setPointerCapture) {
            try { canvas.setPointerCapture(e.pointerId); } catch {}
        }
    });
    canvas.addEventListener("pointerup", (e) => {
        if (!swipeStart || swipeStart.id !== e.pointerId) return;
        const dx = e.clientX - swipeStart.x;
        const dy = e.clientY - swipeStart.y;
        const dt = performance.now() - swipeStart.t;
        swipeStart = null;
        if (dt > 600) return;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) {
            dispatchControl("jump");
        } else if (Math.abs(dx) > Math.abs(dy)) {
            dispatchControl(dx > 0 ? "right" : "left");
        } else {
            dispatchControl(dy < 0 ? "jump" : "duck");
        }
    });
    canvas.addEventListener("pointercancel", () => { swipeStart = null; });

    window.addEventListener("keydown", (e) => {
        const k = e.key.toLowerCase();
        if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
        if (k === "p" || k === "escape") {
            if (gameState === "playing") pauseGame();
            else if (stateResumeCheck()) resumeGame();
            return;
        }
        if (gameState !== "playing") return;
        ensureAudio();
        if (k === "a" || k === "arrowleft") moveLane(-1);
        else if (k === "d" || k === "arrowright") moveLane(1);
        else if (k === "w" || k === "arrowup" || k === " ") jump();
        else if (k === "s" || k === "arrowdown") duckStart();
    }, { passive: false });

    function stateResumeCheck() { return gameState === "paused"; }

    pauseButton.addEventListener("click", (e) => {
        e.stopPropagation();
        if (gameState === "playing") pauseGame();
        else if (gameState === "paused") resumeGame();
    });

    // --- UPDATE LOOP ---
    function update(dt) {
        visualTime += dt;
        runTime += dt;

        if (gameMode === "time_trial") {
            timeTrialLeft = Math.max(0, timeTrialLeft - dt);
            if (timeTrialLeft <= 0) { endRun(true); return; }
        }

        if (powerups.magnet > 0) powerups.magnet = Math.max(0, powerups.magnet - dt);
        if (powerups.doublePaw > 0) powerups.doublePaw = Math.max(0, powerups.doublePaw - dt);
        if (powerups.dash > 0) powerups.dash = Math.max(0, powerups.dash - dt);
        if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
        if (surgeTimer > 0) surgeTimer = Math.max(0, surgeTimer - dt);

        const baseSpeed = Math.min(1.38, 0.46 + distance * 0.00042);
        worldSpeed = powerups.dash > 0
            ? Math.min(1.85, baseSpeed * 1.45)
            : surgeTimer > 0 ? Math.min(1.55, baseSpeed * 1.15) : baseSpeed;
        distance += worldSpeed * dt * 58;
        score += worldSpeed * dt * 25;
        HORIZON = lerp(0.31, 0.35, clamp((worldSpeed - 0.46) / 0.9, 0, 1));

        if (distance >= nextSurgeDist) {
            nextSurgeDist += 400;
            surgeTimer = 7.5;
            showToast("RAPID SURGE! COIN WAVE!");
            sfx.power();
        }

        const newBiome = currentBiome();
        if (newBiome !== currentBiomeIdx) {
            currentBiomeIdx = newBiome;
            const b = BIOMES[currentBiomeIdx];
            biomePill.textContent = b.name;
            showToast(`ENTERING ${b.name}`);
            if (!saveData.unlockedBiomes.includes(b.id)) {
                saveData.unlockedBiomes.push(b.id);
                persistSave();
            }
        }

        player.runPhase += dt * (12 + worldSpeed * 8);
        const laneDiff = player.targetLane - player.laneVisual;
        player.laneVisual += laneDiff * 14 * dt;
        player.tilt = -laneDiff * 0.28;

        if (player.jumpY > 0 || player.jumpVelocity > 0) {
            const grav = player.jumpVelocity > 0 ? 35 : 55;
            player.jumpVelocity -= grav * dt;
            player.jumpY += player.jumpVelocity * dt;
            if (player.jumpY <= 0) {
                player.jumpY = 0; player.jumpVelocity = 0; player.landSquash = 1;
                burst(width / 2 + player.laneVisual * roadHalfWidth(0) * 0.44, height * 0.86, "#c5a86d", 10, 10, 40);
            }
        }
        player.landSquash = Math.max(0, player.landSquash - dt * 6.5);
        player.duckTimer = Math.max(0, player.duckTimer - dt);

        if ((spawnTimer -= dt) <= 0) {
            spawnWave();
            spawnTimer = (surgeTimer > 0 ? 0.36 : lerp(0.9, 0.42, clamp(distance / 1500, 0, 1))) * rand(0.85, 1.15);
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const item = obstacles[i];
            item.z -= worldSpeed * (item.speedMult || 1) * dt;

            if (item.type === "moving_barrier") {
                item.lane = clamp(item.baseLane + Math.sin(visualTime * 3.2 + item.phase) * 0.85, -1, 1);
            }
            if (item.kind === "coin" && powerups.magnet > 0 && item.z < 0.58 && item.z > 0) {
                item.lane = lerp(item.lane, player.laneVisual, 9 * dt);
            }

            if (item.kind === "coin" && !item.hit && Math.abs(player.laneVisual - item.lane) < 0.34 && item.z < HIT_Z + 0.05 && item.z > MISS_Z) {
                item.hit = true;
                const gain = powerups.doublePaw > 0 ? 2 : 1;
                runCoins += gain;
                combo++;
                if (combo > saveData.bestCombo) saveData.bestCombo = combo;
                comboTimer = 1.6;
                const pts = (25 + Math.min(combo, 10) * 5) * gain;
                score += pts;
                comboEl.textContent = `COMBO x${combo}`;
                comboEl.classList.add("show");
                scorePanel.classList.add("pulse");
                setTimeout(() => scorePanel.classList.remove("pulse"), 100);
                burst(laneScreenX(item.lane, 0.05), roadY(0.05) - 34, "#ffeb7a", 12, 20, 80);
                addWorldPopup(`+${pts}`, "#ffc928");
                sfx.coin();
            } else if (item.kind === "powerup" && !item.hit && Math.abs(player.laneVisual - item.lane) < 0.34 && item.z < HIT_Z + 0.05 && item.z > MISS_Z) {
                item.hit = true;
                activatePowerup(item.type);
            } else if (item.kind === "obstacle" && !item.hit && item.z < HIT_Z && item.z > 0) {
                const laneDist = Math.abs(player.laneVisual - item.lane);
                if (laneDist < 0.27) {
                    item.hit = true;
                    const isOverhead = item.type === "vine" || item.type === "swinging_branch";
                    const dodged = isOverhead
                        ? player.duckTimer > 0
                        : player.jumpY > (item.type === "rock" ? 36 : 45);

                    if (dodged || powerups.dash > 0 || player.invulnTimer > 0) {
                        score += 25;
                        runDodged++;
                        addWorldPopup("DODGE +25!", "#73ff61");
                    } else if (powerups.shield) {
                        powerups.shield = false;
                        player.invulnTimer = 1.0;
                        screenShake = 0.6;
                        sfx.shieldHit();
                        addWorldPopup("SHIELD SAVED!", "#4ce6ff");
                        showToast("SHIELD ABSORBED HIT!");
                    } else if (gameMode === "zen") {
                        player.invulnTimer = 1.0;
                        combo = 0;
                        comboEl.classList.remove("show");
                        screenShake = 0.4;
                        sfx.shieldHit();
                        showToast("ZEN BOUNCE");
                    } else {
                        endRun(false);
                        return;
                    }
                } else if (laneDist < 0.48 && item.z < 0.07) {
                    item.hit = true;
                    score += 40;
                    runDodged++;
                    addWorldPopup("CLOSE CALL +40!", "#7ef4ff");
                }
            }

            if (item.z < MISS_Z) obstacles.splice(i, 1);
        }

        if (comboTimer > 0 && (comboTimer -= dt) <= 0) {
            combo = 0;
            comboEl.classList.remove("show");
        }
        screenShake = Math.max(0, screenShake - dt * 5);
        flashTimer = Math.max(0, flashTimer - dt);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 45 * dt;
            if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = worldPopups.length - 1; i >= 0; i--) {
            const wp = worldPopups[i];
            wp.life -= dt;
            wp.y -= 55 * dt;
            if (wp.life <= 0) worldPopups.splice(i, 1);
        }

        updatePowerupHUD();
        scoreEl.textContent = formatScore(score);
        coinsHudEl.textContent = `COINS: ${runCoins}`;
        distanceEl.textContent = gameMode === "time_trial"
            ? `${Math.ceil(timeTrialLeft)} s`
            : formatDistance(distance);
    }

    function activatePowerup(type) {
        sfx.power();
        vibrate(25);
        if (type === "magnet") { powerups.magnet = 8; showToast("PAW MAGNET (8s)"); addWorldPopup("MAGNET!", "#ff4c6a"); }
        else if (type === "shield") { powerups.shield = true; showToast("FOREST SHIELD READY"); addWorldPopup("SHIELD!", "#4ce6ff"); }
        else if (type === "doublePaw") { powerups.doublePaw = 10; showToast("DOUBLE PAW 2X (10s)"); addWorldPopup("2X COINS!", "#ffc928"); }
        else if (type === "dash") { powerups.dash = 4.5; showToast("LIGHTNING DASH!"); addWorldPopup("DASH!", "#ffe63b"); }
    }

    function updatePowerupHUD() {
        const chips = [];
        if (powerups.shield) chips.push(`<span class="pwr-chip">SHIELD</span>`);
        if (powerups.magnet > 0) chips.push(`<span class="pwr-chip">MAGNET ${Math.ceil(powerups.magnet)}s</span>`);
        if (powerups.doublePaw > 0) chips.push(`<span class="pwr-chip">2X COINS ${Math.ceil(powerups.doublePaw)}s</span>`);
        if (powerups.dash > 0) chips.push(`<span class="pwr-chip">DASH ${Math.ceil(powerups.dash)}s</span>`);
        if (surgeTimer > 0) chips.push(`<span class="pwr-chip">SURGE ${Math.ceil(surgeTimer)}s</span>`);
        powerupHud.innerHTML = chips.join("");
    }

    function render(dt) {
        ctx.clearRect(0, 0, width, height);
        ctx.save();
        if (!saveData.settings.reducedMotion && screenShake > 0) {
            ctx.translate((Math.random() - 0.5) * screenShake * 14, (Math.random() - 0.5) * screenShake * 10);
        }

        drawEnvironment(dt);

        obstacles.sort((a, b) => b.z - a.z);
        for (const item of obstacles) {
            if (item.z > SPAWN_Z || item.z < MISS_Z || item.hit) continue;
            const s = objectScale(item.z);
            ctx.save();
            ctx.translate(laneScreenX(item.lane, item.z), roadY(item.z));
            ctx.scale(s, s);
            drawItem(item);
            ctx.restore();
        }

        drawOtter();

        for (const p of particles) {
            ctx.globalAlpha = clamp(p.life * 3, 0, 1);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        for (const wp of worldPopups) {
            ctx.save();
            ctx.globalAlpha = clamp(wp.life * 1.4, 0, 1);
            ctx.font = "900 16px Courier New";
            ctx.textAlign = "center";
            ctx.fillStyle = "#000";
            ctx.fillText(wp.text, wp.x + 2, wp.y + 2);
            ctx.fillStyle = wp.color;
            ctx.fillText(wp.text, wp.x, wp.y);
            ctx.restore();
        }

        if (gameState === "playing") drawSpeedLines(dt);
        if (flashTimer > 0) {
            ctx.fillStyle = `rgba(255,255,255,${flashTimer * 2.5})`;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }

    function mainLoop(now) {
        const dt = clamp((now - lastTime) / 1000 || 0, 0, MAX_DT);
        lastTime = now;
        if (gameState === "playing") update(dt);
        else {
            visualTime += dt;
            if (denScreen.classList.contains("active")) renderDenPreview();
        }
        render(dt);
        requestAnimationFrame(mainLoop);
    }

    // --- OTTER DEN, MISSIONS & SETTINGS UI ---
    function syncMenuStats() {
        menuCoinsEl.textContent = String(saveData.lifetimeCoins);
        menuBestEl.textContent = formatScore(saveData.bestScore);
    }

    function renderDen() {
        denCoinsEl.textContent = String(saveData.lifetimeCoins);
        renderDenPreview();
        denGridEl.innerHTML = COSMETICS.map(item => {
            const unlocked = saveData.unlockedCosmetics.includes(item.id);
            const equipped = saveData.equipped[item.slot] === item.id;
            const label = equipped ? "EQUIPPED" : unlocked ? "EQUIP" : `BUY (${item.cost})`;
            return `
                <div class="den-item ${equipped ? "equipped" : ""}">
                    <strong>${item.name}</strong>
                    <small>${item.slot.toUpperCase()} • ${item.cost === 0 ? "STARTER" : item.cost + " COINS"}</small>
                    <button class="den-btn" data-id="${item.id}" type="button">${label}</button>
                </div>
            `;
        }).join("");

        denGridEl.querySelectorAll(".den-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const item = COSMETICS.find(c => c.id === btn.dataset.id);
                if (!item) return;
                if (saveData.unlockedCosmetics.includes(item.id)) {
                    saveData.equipped[item.slot] = item.id;
                } else if (saveData.lifetimeCoins >= item.cost) {
                    saveData.lifetimeCoins -= item.cost;
                    saveData.unlockedCosmetics.push(item.id);
                    saveData.equipped[item.slot] = item.id;
                    sfx.power();
                } else {
                    showToast("NOT ENOUGH COINS");
                    return;
                }
                persistSave();
                syncMenuStats();
                renderDen();
            });
        });
    }

    function getMissions() {
        const today = getTodayStr();
        return [
            { id: "daily_300", title: `Daily Seed (${today}): Reach 300m`, done: saveData.dailyCompletedDate === today },
            { id: "dist_500", title: "Jungle Explorer: Reach 500m in a run", done: saveData.bestDistance >= 500 },
            { id: "coins_100", title: "Treasure Otter: Collect 100 lifetime coins", done: saveData.lifetimeCoins >= 100 },
            { id: "dodge_25", title: "Agile Swimmer: Dodge 25 total obstacles", done: saveData.totalDodged >= 25 },
            { id: "combo_10", title: "Combo Chaser: Reach a 10x coin combo", done: saveData.bestCombo >= 10 },
            { id: "biomes_4", title: "World Traveler: Visit all 4 jungle biomes", done: saveData.unlockedBiomes.length >= 4 }
        ];
    }

    function checkMissions() {
        getMissions().forEach(m => {
            if (m.done && !saveData.completedMissions.includes(m.id)) {
                saveData.completedMissions.push(m.id);
            }
        });
    }

    function renderMissions() {
        dailySeedLabel.textContent = `DAILY SEED: ${getTodayStr()}`;
        missionsListEl.innerHTML = getMissions().map(m => `
            <div class="mission-row ${m.done ? "done" : ""}">
                <span>${m.title}</span>
                <strong>${m.done ? "DONE" : "IN PROGRESS"}</strong>
            </div>
        `).join("");
    }

    function applySettingsUI() {
        setSoundBtn.textContent = saveData.settings.sound ? "ON" : "OFF";
        setSoundBtn.classList.toggle("active", saveData.settings.sound);
        setVolumeInput.value = String(saveData.settings.volume);
        setHapticBtn.textContent = saveData.settings.haptic ? "ON" : "OFF";
        setHapticBtn.classList.toggle("active", saveData.settings.haptic);
        setMotionBtn.textContent = saveData.settings.reducedMotion ? "ON" : "OFF";
        setMotionBtn.classList.toggle("active", saveData.settings.reducedMotion);
        setLayoutSelect.value = saveData.settings.touchLayout || "standard";

        touchControlsEl.classList.toggle("swapped", saveData.settings.touchLayout === "swapped");
        touchControlsEl.classList.toggle("hidden-pad", saveData.settings.touchLayout === "swipe");
    }

    // --- MENU & OVERLAY LISTENERS ---
    document.querySelectorAll(".mode-chip[data-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".mode-chip[data-mode]").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            gameMode = btn.dataset.mode;
        });
    });

    document.getElementById("start-button").addEventListener("click", startRun);
    document.getElementById("restart-button").addEventListener("click", startRun);
    document.getElementById("resume-button").addEventListener("click", resumeGame);
    document.getElementById("pause-restart-button").addEventListener("click", startRun);
    document.getElementById("pause-menu-button").addEventListener("click", () => { gameState = "menu"; hide(pauseScreen); show(startScreen); });
    document.getElementById("menu-button").addEventListener("click", () => { gameState = "menu"; hide(gameOverScreen); show(startScreen); });

    document.getElementById("den-button").addEventListener("click", () => { renderDen(); hide(startScreen); show(denScreen); });
    document.getElementById("den-close-button").addEventListener("click", () => { hide(denScreen); show(startScreen); });

    document.getElementById("missions-button").addEventListener("click", () => { renderMissions(); hide(startScreen); show(missionsScreen); });
    document.getElementById("missions-close-button").addEventListener("click", () => { hide(missionsScreen); show(startScreen); });

    document.getElementById("settings-button").addEventListener("click", () => { applySettingsUI(); hide(startScreen); show(settingsScreen); });
    document.getElementById("settings-close-button").addEventListener("click", () => { persistSave(); hide(settingsScreen); show(startScreen); });

    document.getElementById("tutorial-button").addEventListener("click", () => { hide(startScreen); show(tutorialScreen); });
    document.getElementById("tutorial-close-button").addEventListener("click", () => { hide(tutorialScreen); show(startScreen); });

    setSoundBtn.addEventListener("click", () => { saveData.settings.sound = !saveData.settings.sound; applySettingsUI(); });
    setVolumeInput.addEventListener("input", () => { saveData.settings.volume = parseInt(setVolumeInput.value, 10) || 0; });
    setHapticBtn.addEventListener("click", () => { saveData.settings.haptic = !saveData.settings.haptic; applySettingsUI(); });
    setMotionBtn.addEventListener("click", () => { saveData.settings.reducedMotion = !saveData.settings.reducedMotion; applySettingsUI(); });
    setLayoutSelect.addEventListener("change", () => { saveData.settings.touchLayout = setLayoutSelect.value; applySettingsUI(); });

    // --- INIT ---
    resize();
    syncMenuStats();
    applySettingsUI();
    lastTime = performance.now();
    requestAnimationFrame(mainLoop);
})();
