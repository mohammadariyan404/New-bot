// Based on the uptime2 dashboard by AZADX69X — rebranded for REM BOT (owner: ARIYAN)
// Uses gif-encoder-2 (already in package.json) instead of gifencoder.

const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const GIFEncoder = require("gif-encoder-2");
const os = require("os");
const path = require("path");

const BOT_NAME = "REM BOT";
const OWNER_NAME = "ARIYAN";

let restartCount = global.uptime2RestartCount || 0;
restartCount += 1;
global.uptime2RestartCount = restartCount;

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function formatUptime(sec) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const pad = n => String(n).padStart(2, "0");
  return `${d}D ${pad(h)}H ${pad(m)}M ${pad(s)}S`;
}

// ---------- glass card with gradient neon border ----------
function drawGlassCard(ctx, x, y, w, h, idx) {
  const glow = idx % 2 === 0 ? "rgba(48,225,255,0.85)" : "rgba(196,106,255,0.85)";

  ctx.save();
  ctx.shadowBlur = 18;
  ctx.shadowColor = glow;
  const fill = ctx.createLinearGradient(x, y, x, y + h);
  fill.addColorStop(0, "rgba(72,112,196,0.30)");
  fill.addColorStop(1, "rgba(34,20,82,0.64)");
  ctx.fillStyle = fill;
  drawRoundRect(ctx, x, y, w, h, 22);
  ctx.fill();
  ctx.restore();

  ctx.save();
  const border = idx % 2 === 0
    ? ctx.createLinearGradient(x, y, x + w, y + h)
    : ctx.createLinearGradient(x + w, y, x, y + h);
  border.addColorStop(0, "#38e8ff");
  border.addColorStop(0.5, "#6f8cff");
  border.addColorStop(1, "#c46bff");
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.6;
  drawRoundRect(ctx, x, y, w, h, 22);
  ctx.stroke();

  const hl = ctx.createLinearGradient(x, y, x, y + h * 0.45);
  hl.addColorStop(0, "rgba(255,255,255,0.15)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  drawRoundRect(ctx, x + 3, y + 3, w - 6, h * 0.45, 19);
  ctx.fill();
  ctx.restore();
}

module.exports = {
  config: {
    name: "uptime2",
    aliases: ["upt2", "up2"],
    version: "17.0",
    author: "ARIYAN)",
    countDown: 8,
    role: 0,
    description: {
      en: "Animated neon bot uptime dashboard GIF"
    },
    category: "system",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ api, message, usersData, threadsData }) {
    const cacheDir = path.join(__dirname, "cache");
    const gifPath = path.join(cacheDir, `uptime2_${Date.now()}_${Math.floor(Math.random() * 9999)}.gif`);

    try {
      const waitMsg = await message.reply("⚡ Generating dashboard GIF, please wait...");

      // ---------- live data ----------
      const uptimeStr = formatUptime(process.uptime());

      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMemGB = ((totalMem - freeMem) / (1024 ** 3)).toFixed(2);
      const totalMemGB = (totalMem / (1024 ** 3)).toFixed(2);

      const botRssBytes = process.memoryUsage().rss;
      const botRamGB = (botRssBytes / (1024 ** 3)).toFixed(2);
      const botRamMB = Math.round(botRssBytes / (1024 ** 2));
      const ramRatio = Math.min(1, Math.max(0.08, botRssBytes / (512 * 1024 * 1024)));

      const cpus = os.cpus() || [];
      const loadAvg = os.loadavg ? os.loadavg()[0] : 0.5;
      const cpuPercent = Math.min(99, Math.max(5, Math.round((loadAvg / (cpus.length || 1)) * 100))) || 34;

      // decorative values (same as the original design)
      const diskPercent = 81;
      const netSpeed = (50 + Math.random() * 12).toFixed(1);
      const txGB = (1.15 + Math.random() * 0.25).toFixed(2);
      const rxGB = (0.75 + Math.random() * 0.2).toFixed(2);

      let activeUsers = 0;
      let totalThreads = 0;
      try {
        const allUsers = await usersData.getAll();
        const allThreads = await threadsData.getAll();
        activeUsers = Array.isArray(allUsers) ? allUsers.length : (global.db?.allUserData?.length || 0);
        totalThreads = Array.isArray(allThreads) ? allThreads.length : (global.db?.allThreadData?.length || 0);
      } catch (e) {
        activeUsers = global.db?.allUserData?.length || 0;
        totalThreads = global.db?.allThreadData?.length || 0;
      }

      // ---------- canvas + encoder ----------
      const width = 800;
      const height = 800;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");

      fs.ensureDirSync(cacheDir);

      const encoder = new GIFEncoder(width, height, "neuquant", false);
      encoder.setDelay(90);
      encoder.setQuality(15);
      encoder.setRepeat(0);
      encoder.start();

      const totalFrames = 16;

      // static star field
      const stars = Array.from({ length: 95 }, (_, i) => ({
        x: (i * 137 + 31) % width,
        y: (i * 97 + 17) % height,
        r: (i % 3) + 0.9,
        offset: i * 0.7,
        cyan: i % 2 === 0
      }));

      // marquee text (measured once)
      const marqueeText = `OPERATIONAL  ◆  BOT ONLINE  ◆  OWNER : ${OWNER_NAME}  ◆  ${BOT_NAME}  ◆  ALL SYSTEMS NORMAL  ◆  THREADS: ${totalThreads}  ◆  `;
      ctx.font = "bold 13px Arial";
      const marqueeW = Math.ceil(ctx.measureText(marqueeText).width);

      for (let f = 0; f < totalFrames; f++) {
        const t = f / totalFrames;
        const phase = t * Math.PI * 2;

        // 1. deep space background
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#050817";
        ctx.fillRect(0, 0, width, height);

        const nebulaCenter = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.5, 520);
        nebulaCenter.addColorStop(0, "rgba(40,26,96,0.85)");
        nebulaCenter.addColorStop(0.55, "rgba(12,22,60,0.7)");
        nebulaCenter.addColorStop(1, "rgba(5,8,23,0)");
        ctx.fillStyle = nebulaCenter;
        ctx.fillRect(0, 0, width, height);

        const pulse = 0.5 + 0.5 * Math.sin(phase);
        const nebulaCyan = ctx.createRadialGradient(110, 690, 10, 110, 690, 340);
        nebulaCyan.addColorStop(0, `rgba(0,214,255,${0.22 + pulse * 0.08})`);
        nebulaCyan.addColorStop(1, "rgba(0,214,255,0)");
        ctx.fillStyle = nebulaCyan;
        ctx.fillRect(0, 0, width, height);

        const nebulaPurple = ctx.createRadialGradient(710, 230, 10, 710, 230, 360);
        nebulaPurple.addColorStop(0, `rgba(190,90,255,${0.26 + (1 - pulse) * 0.08})`);
        nebulaPurple.addColorStop(1, "rgba(190,90,255,0)");
        ctx.fillStyle = nebulaPurple;
        ctx.fillRect(0, 0, width, height);

        // light streaks (rotate exactly one spacing per loop => seamless)
        ctx.save();
        const streakCount = 14;
        for (let s = 0; s < streakCount; s++) {
          const angle = (s / streakCount) * Math.PI * 2 + t * (Math.PI * 2 / streakCount);
          const gradLine = ctx.createLinearGradient(width / 2, height / 2, width / 2 + Math.cos(angle) * 520, height / 2 + Math.sin(angle) * 520);
          gradLine.addColorStop(0, "rgba(0,240,255,0.02)");
          gradLine.addColorStop(0.6, s % 2 === 0 ? "rgba(0,229,255,0.10)" : "rgba(196,92,255,0.10)");
          gradLine.addColorStop(1, "rgba(0,0,0,0)");
          ctx.strokeStyle = gradLine;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(width / 2, height / 2);
          ctx.lineTo(width / 2 + Math.cos(angle) * 520, height / 2 + Math.sin(angle) * 520);
          ctx.stroke();
        }

        // twinkling stars
        for (const p of stars) {
          const a = 0.25 + 0.6 * Math.abs(Math.sin(phase + p.offset));
          ctx.fillStyle = p.cyan ? `rgba(110,243,255,${a})` : `rgba(216,132,255,${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 2. rotating neon ring (top-left)
        ctx.save();
        ctx.translate(76, 56);
        ctx.rotate(phase);
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#2bf5ff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#2bf5ff";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 1.25);
        ctx.stroke();
        ctx.strokeStyle = "#c85cff";
        ctx.shadowColor = "#c85cff";
        ctx.beginPath();
        ctx.arc(0, 0, 18, Math.PI * 1.35, Math.PI * 1.9);
        ctx.stroke();
        ctx.restore();

        // 3. title + owner
        ctx.textAlign = "center";
        ctx.font = "bold 36px Arial";
        ctx.shadowBlur = 16;
        ctx.shadowColor = "#00f0ff";
        ctx.fillStyle = "#36f6ff";
        ctx.fillText(`${BOT_NAME} UPTIME`, width / 2, 54);
        ctx.shadowBlur = 0;

        ctx.font = "bold 15px Arial";
        ctx.fillStyle = "#d88aff";
        ctx.fillText(`OWNER : ${OWNER_NAME}`, width / 2, 79);

        // 4. LIVE indicator
        const liveGlow = 0.5 + 0.5 * Math.sin(phase);
        ctx.fillStyle = `rgba(255,65,95,${0.55 + liveGlow * 0.45})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ff3b5c";
        ctx.beginPath();
        ctx.arc(694, 45, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.textAlign = "left";
        ctx.fillStyle = "#eef6ff";
        ctx.font = "bold 16px Arial";
        ctx.fillText("LIVE", 710, 51);

        // 5. 3x3 card grid
        const cols = 3;
        const marginX = 28;
        const startY = 98;
        const gapX = 16;
        const gapY = 16;
        const cardW = (width - marginX * 2 - gapX * (cols - 1)) / cols;
        const cardH = 176;

        const cards = [
          { key: "cpu", title: "CPU USAGE", value: `${cpuPercent}%`, footer: "CPU USAGE", accent: "#28f2ff" },
          { key: "ram", title: "RAM USAGE", value: `${botRamGB} GB`, footer: "BOT RAM", accent: "#59e8ff" },
          { key: "status", title: "SERVER STATUS", value: "ONLINE", footer: "SERVER STATUS", accent: "#2aff9d" },
          { key: "disk", title: "DISK USAGE", value: `${diskPercent}%`, footer: "DISK USAGE", accent: "#d66bff" },
          { key: "uptime", title: "BOT UPTIME", value: uptimeStr, footer: "PROCESS UPTIME", accent: "#3cf4ff" },
          { key: "net", title: "NETWORK SPEED", value: `↓ ${netSpeed} Mb/s`, footer: "SIMULATED GRAPH", accent: "#ff74dc" },
          { key: "restart", title: "RESTART COUNT", value: `${restartCount}`, footer: "RESTARTS", accent: "#c56eff" },
          { key: "users", title: "ACTIVE USERS", value: `${activeUsers}`, footer: "KNOWN USERS", accent: "#2cf2c8" },
          { key: "data", title: "DATA TRANSFER", value: `↑${txGB}G ↓${rxGB}G`, footer: "ESTIMATED DATA", accent: "#e27cff" }
        ];

        cards.forEach((card, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const x = marginX + c * (cardW + gapX);
          const y = startY + r * (cardH + gapY);
          const cx = x + cardW / 2;

          drawGlassCard(ctx, x, y, cardW, cardH, idx);

          ctx.textAlign = "center";
          ctx.fillStyle = "#e9f5ff";
          ctx.font = "bold 15px Arial";
          ctx.fillText(card.title, cx, y + 29);

          if (card.key === "cpu") {
            ctx.fillStyle = card.accent;
            ctx.font = "bold 34px Arial";
            ctx.fillText(card.value, cx, y + 82);

            const bw = cardW - 44;
            const bx = x + 22;
            const by = y + 104;
            ctx.fillStyle = "rgba(255,255,255,0.14)";
            drawRoundRect(ctx, bx, by, bw, 8, 4);
            ctx.fill();
            const ratio = Math.min(1, Math.max(0.1, (cpuPercent / 100) + Math.sin(phase + idx) * 0.04));
            ctx.fillStyle = card.accent;
            drawRoundRect(ctx, bx, by, bw * ratio, 8, 4);
            ctx.fill();

          } else if (card.key === "ram") {
            ctx.fillStyle = card.accent;
            ctx.font = "bold 27px Arial";
            ctx.fillText(card.value, cx, y + 72);

            const bw = cardW - 40;
            const bx = x + 20;
            const by = y + 94;
            ctx.fillStyle = "rgba(12,18,42,0.85)";
            drawRoundRect(ctx, bx, by, bw, 16, 8);
            ctx.fill();
            const ratio = Math.min(1, Math.max(0.15, ramRatio + Math.cos(phase) * 0.03));
            const barGrad = ctx.createLinearGradient(bx, by, bx + bw * ratio, by);
            barGrad.addColorStop(0, "#38f2ff");
            barGrad.addColorStop(1, "#c26eff");
            ctx.fillStyle = barGrad;
            drawRoundRect(ctx, bx + 2, by + 2, Math.max(12, (bw - 4) * ratio), 12, 6);
            ctx.fill();

          } else if (card.key === "status") {
            ctx.fillStyle = card.accent;
            ctx.font = "bold 28px Arial";
            ctx.shadowBlur = 12;
            ctx.shadowColor = card.accent;
            ctx.fillText(card.value, cx, y + 88);
            ctx.shadowBlur = 0;

            const dotPulse = 5 + Math.sin(phase) * 1.5;
            for (const dx of [x + 26, x + cardW - 26]) {
              ctx.strokeStyle = card.accent;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(dx, y + 79, dotPulse + 4, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = card.accent;
              ctx.beginPath();
              ctx.arc(dx, y + 79, 3, 0, Math.PI * 2);
              ctx.fill();
            }

          } else if (card.key === "disk") {
            const ringY = y + 84;
            const radius = 31;
            ctx.strokeStyle = "rgba(255,255,255,0.14)";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(cx, ringY, radius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = card.accent;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(cx, ringY, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (diskPercent / 100));
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 18px Arial";
            ctx.fillText(`${diskPercent}%`, cx, ringY + 6);

          } else if (card.key === "uptime") {
            ctx.fillStyle = card.accent;
            ctx.font = "bold 20px Arial";
            ctx.shadowBlur = 8;
            ctx.shadowColor = card.accent;
            ctx.fillText(card.value, cx, y + 84);
            ctx.shadowBlur = 0;

          } else if (card.key === "net") {
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 17px Arial";
            ctx.fillText(card.value, cx, y + 54);

            const gx = x + 16;
            const gy = y + 64;
            const gw = cardW - 32;
            const gh = 54;
            ctx.fillStyle = "rgba(9,17,38,0.85)";
            drawRoundRect(ctx, gx, gy, gw, gh, 8);
            ctx.fill();

            ctx.strokeStyle = "#36f6ff";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let px = 0; px <= gw - 10; px += 6) {
              const wy = gy + gh * 0.55 + Math.sin(px * 0.08 + phase + idx) * 11;
              if (px === 0) ctx.moveTo(gx + 5 + px, wy);
              else ctx.lineTo(gx + 5 + px, wy);
            }
            ctx.stroke();

            ctx.strokeStyle = "#ff6ee2";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let px = 0; px <= gw - 10; px += 6) {
              const wy = gy + gh * 0.45 + Math.cos(px * 0.09 - phase) * 11;
              if (px === 0) ctx.moveTo(gx + 5 + px, wy);
              else ctx.lineTo(gx + 5 + px, wy);
            }
            ctx.stroke();

          } else if (card.key === "restart") {
            const ringY = y + 84;
            ctx.strokeStyle = card.accent;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(cx, ringY, 26, -Math.PI * 0.3, Math.PI * 1.45);
            ctx.stroke();

            ctx.fillStyle = card.accent;
            ctx.font = "bold 25px Arial";
            ctx.fillText(card.value, cx, ringY + 8);

          } else if (card.key === "users") {
            const ringY = y + 84;
            ctx.strokeStyle = card.accent;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(cx, ringY, 26, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = card.accent;
            ctx.font = "bold 24px Arial";
            ctx.fillText(card.value, cx, ringY + 8);

          } else if (card.key === "data") {
            ctx.fillStyle = card.accent;
            ctx.font = "bold 18px Arial";
            ctx.fillText(card.value, cx, y + 84);
          }

          ctx.textAlign = "center";
          ctx.fillStyle = "#c7d6f5";
          ctx.font = "bold 12px Arial";
          ctx.fillText(card.footer, cx, y + cardH - 16);
        });

        // 6. scrolling status strip (marquee, seamless loop)
        const stripX = 28;
        const stripY = 678;
        const stripW = width - 56;
        const stripH = 38;

        ctx.save();
        ctx.fillStyle = "rgba(13,24,56,0.82)";
        ctx.strokeStyle = "#35c9ff";
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = "rgba(53,201,255,0.7)";
        drawRoundRect(ctx, stripX, stripY, stripW, stripH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        drawRoundRect(ctx, stripX + 2, stripY + 2, stripW - 4, stripH - 4, 10);
        ctx.clip();
        ctx.textAlign = "left";
        ctx.fillStyle = "#d9f3ff";
        ctx.font = "bold 13px Arial";
        const shift = t * marqueeW;
        for (let k = 0; k < 3; k++) {
          ctx.fillText(marqueeText, stripX + 16 - shift + k * marqueeW, stripY + 24);
        }
        ctx.restore();

        // 7. equalizer bars
        const eqCount = 44;
        const eqAreaX = 28;
        const eqAreaW = width - 56;
        const eqStep = eqAreaW / eqCount;
        const eqBaseY = 776;

        for (let b = 0; b < eqCount; b++) {
          const amp = 0.25 + 0.75 * Math.abs(Math.sin(b * 0.34 + phase * 2));
          const bh = Math.max(8, Math.round(amp * 46));
          const bx = eqAreaX + b * eqStep + 2;
          const bw = Math.max(4, eqStep - 5);

          const eqGrad = ctx.createLinearGradient(0, eqBaseY - bh, 0, eqBaseY);
          if (b < eqCount / 2) {
            eqGrad.addColorStop(0, "#6ff6ff");
            eqGrad.addColorStop(1, "#1fb6ff");
          } else {
            eqGrad.addColorStop(0, "#e29bff");
            eqGrad.addColorStop(1, "#a24bff");
          }
          ctx.fillStyle = eqGrad;
          drawRoundRect(ctx, bx, eqBaseY - bh, bw, bh, 3);
          ctx.fill();
        }

        encoder.addFrame(ctx);
      }

      encoder.finish();
      fs.writeFileSync(gifPath, encoder.out.getData());

      try {
        if (waitMsg?.messageID) {
          await api.unsendMessage(waitMsg.messageID).catch(() => {});
        }
      } catch (e) {}

      const caption =
`⚡ ${BOT_NAME} UPTIME DASHBOARD ⚡
━━━━━━━━━━━━━━━
⏱️ Uptime: ${uptimeStr}
🟢 Status: ONLINE
🧠 Bot RAM: ${botRamMB} MB  |  System: ${usedMemGB}/${totalMemGB} GB
⚙️ CPU Load: ~${cpuPercent}%
👥 Users: ${activeUsers}
💬 Threads: ${totalThreads}
📡 Platform: ${os.platform()} (${os.arch()})
👑 Owner: ${OWNER_NAME}
━━━━━━━━━━━━━━━`;

      await message.reply({
        body: caption,
        attachment: fs.createReadStream(gifPath)
      }, () => {
        if (fs.existsSync(gifPath)) fs.unlinkSync(gifPath);
      });

    } catch (err) {
      console.error("uptime2 error:", err);
      if (fs.existsSync(gifPath)) {
        try { fs.unlinkSync(gifPath); } catch (e) {}
      }
      return message.reply(`❌ Error generating uptime2 GIF: ${err.message}`);
    }
  }
};
