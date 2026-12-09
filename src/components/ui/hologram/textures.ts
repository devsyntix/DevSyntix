import * as THREE from "three";

export type HologramPanelVariant =
  | "saas-dashboard"
  | "saas-mobile"
  | "saas-kpi"
  | "ai-pipeline"
  | "ai-vector"
  | "ai-logs"
  | "mobile-hero"
  | "mobile-toast"
  | "mobile-sheet"
  | "web-browser"
  | "web-code"
  | "web-vitals";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawGlassSurface(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accent: string,
  secondary: string
) {
  ctx.clearRect(0, 0, w, h);

  // Translucent cyan-tinted glass backdrop
  drawRoundedRect(ctx, 4, 4, w - 8, h - 8, 22);
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "rgba(18, 58, 92, 0.72)");
  bgGrad.addColorStop(0.5, "rgba(8, 26, 48, 0.78)");
  bgGrad.addColorStop(1, "rgba(12, 42, 74, 0.68)");
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle holographic grid overlay
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(94, 231, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Diagonal specular glass sheen
  const sheen = ctx.createLinearGradient(0, 0, w * 0.8, h * 0.6);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.16)");
  sheen.addColorStop(0.45, "rgba(94, 231, 255, 0.04)");
  sheen.addColorStop(1, "transparent");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Luminous outer glass border
  drawRoundedRect(ctx, 4, 4, w - 8, h - 8, 22);
  const borderGrad = ctx.createLinearGradient(0, 0, w, h);
  borderGrad.addColorStop(0, "rgba(165, 243, 252, 0.85)");
  borderGrad.addColorStop(0.5, accent);
  borderGrad.addColorStop(1, secondary);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function drawChromeDots(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const colors = ["#fb7185", "#fbbf24", "#34d399"];
  colors.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(x + i * 16, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });
}

function drawSplineChart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pts: number[],
  stroke: string
) {
  ctx.save();
  const stepX = w / (pts.length - 1);

  ctx.beginPath();
  pts.forEach((val, idx) => {
    const px = x + idx * stepX;
    const py = y + h - val * h;
    if (idx === 0) {
      ctx.moveTo(px, py);
    } else {
      const prevX = x + (idx - 1) * stepX;
      const prevY = y + h - pts[idx - 1] * h;
      const cx = (prevX + px) / 2;
      ctx.bezierCurveTo(cx, prevY, cx, py, px, py);
    }
  });

  // Glowing stroke
  ctx.shadowColor = stroke;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Area fill under curve
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  const fillGrad = ctx.createLinearGradient(0, y, 0, y + h);
  fillGrad.addColorStop(0, "rgba(41, 216, 255, 0.34)");
  fillGrad.addColorStop(1, "rgba(41, 216, 255, 0.02)");
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Glowing data nodes
  pts.forEach((val, idx) => {
    if (idx % 2 === 1) {
      const px = x + idx * stepX;
      const py = y + h - val * h;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#e0f2fe";
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawBarCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bars: number[],
  color: string
) {
  const gap = 8;
  const bw = (w - gap * (bars.length - 1)) / bars.length;
  bars.forEach((val, i) => {
    const bh = Math.max(8, val * h);
    const bx = x + i * (bw + gap);
    const by = y + h - bh;
    drawRoundedRect(ctx, bx, by, bw, bh, 4);
    ctx.fillStyle = i === bars.length - 2 ? "#7dd3fc" : color;
    ctx.fill();
  });
}

function drawInnerCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  drawRoundedRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = "rgba(15, 38, 66, 0.65)";
  ctx.fill();
  ctx.strokeStyle = "rgba(125, 211, 252, 0.28)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function createGlassPanelTexture(
  variant: HologramPanelVariant
): THREE.CanvasTexture {
  const isPortrait =
    variant === "saas-mobile" || variant === "mobile-hero";
  const w = isPortrait ? 320 : 560;
  const h = isPortrait ? 520 : 380;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const accent = "#29d8ff";
  const secondary = "#818cf8";
  drawGlassSurface(ctx, w, h, accent, secondary);

  if (variant === "saas-dashboard") {
    drawChromeDots(ctx, 28, 28);
    // Search pill & status
    drawRoundedRect(ctx, 130, 18, 240, 20, 10);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    drawRoundedRect(ctx, 446, 18, 86, 20, 10);
    ctx.fillStyle = "rgba(41, 216, 255, 0.45)";
    ctx.fill();

    // Left sidebar
    drawInnerCard(ctx, 22, 54, 104, 304);
    for (let i = 0; i < 6; i++) {
      drawRoundedRect(ctx, 34, 72 + i * 38, 80, 14, 7);
      ctx.fillStyle =
        i === 1 ? "rgba(41, 216, 255, 0.55)" : "rgba(148, 163, 184, 0.22)";
      ctx.fill();
    }

    // Main spline chart panel
    drawInnerCard(ctx, 142, 54, 390, 178);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText("REVENUE TELEMETRY • LIVE TENANTS", 160, 80);
    drawSplineChart(
      ctx,
      160,
      96,
      354,
      118,
      [0.24, 0.46, 0.38, 0.72, 0.61, 0.88, 0.78, 0.94],
      "#29d8ff"
    );

    // Bottom split cards
    drawInnerCard(ctx, 142, 246, 188, 112);
    drawBarCluster(
      ctx,
      162,
      272,
      148,
      70,
      [0.35, 0.55, 0.45, 0.75, 0.92, 0.68],
      "rgba(56, 189, 248, 0.55)"
    );

    drawInnerCard(ctx, 344, 246, 188, 112);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 28px system-ui, sans-serif";
    ctx.fillText("99.99%", 364, 300);
    ctx.fillStyle = "rgba(226, 232, 240, 0.75)";
    ctx.font = "500 12px system-ui, sans-serif";
    ctx.fillText("MULTI-REGION UPTIME", 364, 326);
  } else if (variant === "saas-mobile") {
    // Notch pill
    drawRoundedRect(ctx, 112, 18, 96, 16, 8);
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fill();

    // Hero visual block inside phone
    drawInnerCard(ctx, 24, 52, w - 48, 160);
    drawSplineChart(
      ctx,
      40,
      74,
      w - 80,
      116,
      [0.3, 0.5, 0.42, 0.8, 0.68, 0.92],
      "#38bdf8"
    );

    // Feed cards
    for (let i = 0; i < 3; i++) {
      const cy = 228 + i * 68;
      drawInnerCard(ctx, 24, cy, w - 48, 54);
      ctx.beginPath();
      ctx.arc(54, cy + 27, 13, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(41, 216, 255, 0.48)";
      ctx.fill();
      drawRoundedRect(ctx, 78, cy + 16, 148, 9, 4);
      ctx.fillStyle = "rgba(224, 242, 254, 0.65)";
      ctx.fill();
      drawRoundedRect(ctx, 78, cy + 32, 102, 7, 3);
      ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
      ctx.fill();
    }

    // Primary CTA pill
    drawRoundedRect(ctx, 24, 444, w - 48, 44, 22);
    ctx.fillStyle = "rgba(41, 216, 255, 0.62)";
    ctx.fill();
  } else if (variant === "saas-kpi") {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 18px monospace";
    ctx.fillText("ACTIVE WORKFLOWS", 34, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.fillText("14,820 / s", 34, 114);
    drawBarCluster(
      ctx,
      34,
      150,
      w - 68,
      180,
      [0.3, 0.42, 0.58, 0.48, 0.72, 0.85, 0.78, 0.95],
      "rgba(41, 216, 255, 0.55)"
    );
  } else if (variant === "ai-pipeline") {
    drawChromeDots(ctx, 28, 28);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 14px monospace";
    ctx.fillText("LLM AGENT ORCHESTRATION GRAPH", 104, 33);

    const nodes = [
      { x: 64, y: 150, label: "INGEST" },
      { x: 215, y: 92, label: "ROUTER" },
      { x: 215, y: 218, label: "VECTOR RAG" },
      { x: 374, y: 150, label: "GUARDRAIL" },
    ];
    ctx.strokeStyle = "#29d8ff";
    ctx.lineWidth = 2.5;
    const links: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ];
    links.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a].x + 56, nodes[a].y + 24);
      ctx.lineTo(nodes[b].x, nodes[b].y + 24);
      ctx.stroke();
    });

    nodes.forEach((n) => {
      drawInnerCard(ctx, n.x, n.y, 120, 48);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "600 12px monospace";
      ctx.fillText(n.label, n.x + 16, n.y + 29);
    });

    drawInnerCard(ctx, 34, 290, w - 68, 62);
    ctx.fillStyle = "#34d399";
    ctx.font = "600 14px monospace";
    ctx.fillText("VERIFIED OUTPUT • 0 HALLUCINATIONS • 180ms TTFT", 54, 326);
  } else if (variant === "ai-vector") {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 18px monospace";
    ctx.fillText("SEMANTIC VECTOR INDEX", 34, 52);
    for (let row = 0; row < 4; row++) {
      drawInnerCard(ctx, 34, 82 + row * 68, w - 68, 54);
      drawRoundedRect(ctx, 50, 102 + row * 68, 220 + (row % 2) * 80, 14, 7);
      ctx.fillStyle = "rgba(94, 231, 255, 0.52)";
      ctx.fill();
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "600 14px monospace";
      ctx.fillText(`0.9${8 - row}`, w - 92, 114 + row * 68);
    }
  } else if (variant === "ai-logs") {
    ctx.fillStyle = "#a5b4fc";
    ctx.font = "600 17px monospace";
    ctx.fillText("AGENT STREAM", 32, 48);
    const lines = [
      "[01] intent.classify -> enterprise_saas",
      "[02] rag.query(top_k=8) -> 14ms",
      "[03] policy.verify -> PASS",
      "[04] stream.commit -> 200 OK",
    ];
    lines.forEach((line, idx) => {
      ctx.fillStyle = idx === 2 ? "#34d399" : "#e0f2fe";
      ctx.font = "500 16px monospace";
      ctx.fillText(line, 32, 106 + idx * 54);
    });
  } else if (variant === "mobile-hero") {
    drawRoundedRect(ctx, 112, 18, 96, 16, 8);
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fill();
    drawInnerCard(ctx, 22, 50, w - 44, 138);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillText("Spatial Mobile", 40, 92);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 13px monospace";
    ctx.fillText("120Hz NATIVE ENGINE", 40, 122);

    for (let i = 0; i < 4; i++) {
      drawInnerCard(ctx, 22, 206 + i * 62, w - 44, 50);
      drawRoundedRect(ctx, 40, 224 + i * 62, 180 - i * 18, 12, 6);
      ctx.fillStyle = "rgba(41, 216, 255, 0.5)";
      ctx.fill();
    }
    drawRoundedRect(ctx, 22, 462, w - 44, 38, 19);
    ctx.fillStyle = "rgba(41, 216, 255, 0.68)";
    ctx.fill();
  } else if (variant === "mobile-toast") {
    ctx.beginPath();
    ctx.arc(62, h / 2, 26, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(41, 216, 255, 0.65)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText("Realtime Push Sync", 112, h / 2 - 8);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "500 16px monospace";
    ctx.fillText("BIOMETRIC AUTH • < 18ms", 112, h / 2 + 26);
  } else if (variant === "mobile-sheet") {
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 18px monospace";
    ctx.fillText("GESTURE COMPONENT LAYER", 32, 52);
    for (let c = 0; c < 3; c++) {
      drawInnerCard(ctx, 32 + c * 170, 88, 154, 240);
      drawRoundedRect(ctx, 50 + c * 170, 114, 118, 96, 10);
      ctx.fillStyle = "rgba(41, 216, 255, 0.25)";
      ctx.fill();
      drawRoundedRect(ctx, 50 + c * 170, 232, 94, 12, 6);
      ctx.fillStyle = "rgba(224, 242, 254, 0.65)";
      ctx.fill();
    }
  } else if (variant === "web-browser") {
    drawChromeDots(ctx, 28, 28);
    drawRoundedRect(ctx, 112, 16, 330, 24, 12);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "500 12px monospace";
    ctx.fillText("https://platform.devsyntix.com", 132, 32);

    drawInnerCard(ctx, 26, 56, w - 52, 130);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText("Edge Web Platform", 48, 108);
    drawRoundedRect(ctx, 48, 128, 140, 32, 16);
    ctx.fillStyle = "rgba(41, 216, 255, 0.65)";
    ctx.fill();

    for (let b = 0; b < 3; b++) {
      drawInnerCard(ctx, 26 + b * 174, 204, 160, 148);
      drawRoundedRect(ctx, 44 + b * 174, 226, 44, 44, 12);
      ctx.fillStyle = "rgba(41, 216, 255, 0.35)";
      ctx.fill();
      drawRoundedRect(ctx, 44 + b * 174, 288, 112, 12, 6);
      ctx.fillStyle = "rgba(224, 242, 254, 0.65)";
      ctx.fill();
    }
  } else if (variant === "web-code") {
    drawChromeDots(ctx, 28, 28);
    const codeLines = [
      "export async function edgeRoute(req: Request) {",
      "  const tenant = await resolveTenant(req);",
      "  return Response.json({",
      "    status: 'optimal',",
      "    ttfbMs: 18,",
      "    cache: 'EDGE_HIT'",
      "  });",
      "}",
    ];
    codeLines.forEach((line, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#7dd3fc" : "#e0f2fe";
      ctx.font = "500 16px monospace";
      ctx.fillText(line, 32, 84 + idx * 34);
    });
  } else {
    // web-vitals
    ctx.fillStyle = "#34d399";
    ctx.font = "700 54px system-ui, sans-serif";
    ctx.fillText("100", 42, 118);
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "600 18px monospace";
    ctx.fillText("CORE WEB VITALS • EDGE CDN", 42, 168);
    drawSplineChart(
      ctx,
      42,
      200,
      w - 84,
      138,
      [0.45, 0.55, 0.65, 0.8, 0.88, 0.96, 1.0],
      "#34d399"
    );
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
