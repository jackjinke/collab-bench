/**
 * Full-width, overlap-free SVG chart renderers for the consolidated CollabBench results page:
 * - Full-width Pareto Frontier scatter (Cost vs CollabScore / Speed vs CollabScore)
 * - Data-fitted Diagnostic Quadrant with centered crosshair (D1×D2)
 * - Centered 3-Dimension Capability Radar
 * - Full-width Score Decomposition horizontal bars
 */
export const PUBLISH_CHARTS_JS = `
const SERIES_COLORS = ["#1d4ed8", "#047857", "#d97706", "#7c3aed"];

function computeParetoIds(points) {
  const ids = new Set();
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    let dominated = false;
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const b = points[j];
      if (b.x <= a.x + 1e-9 && b.y >= a.y - 1e-9 && (b.x < a.x - 1e-9 || b.y > a.y + 1e-9)) {
        dominated = true;
        break;
      }
    }
    if (!dominated) ids.add(a.id);
  }
  return ids;
}

/**
 * Wide-canvas 2D collision-free label placer with generous padding around dots,
 * fixed corner labels, and previously placed text boxes.
 */
function placeScatterLabels(points, bounds, staticObstacles) {
  const occupied = [
    ...staticObstacles,
    ...points.map((p) => ({ x1: p.cx - 12, y1: p.cy - 12, x2: p.cx + 12, y2: p.cy + 12 })),
  ];
  const overlaps = (a, b) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
  const inBounds = (r) =>
    r.x1 >= bounds.x1 && r.x2 <= bounds.x2 && r.y1 >= bounds.y1 && r.y2 <= bounds.y2;

  // Sort top-to-bottom so vertically stacked points claim monotonic slots without inverting order
  const sorted = [...points].sort((a, b) => a.cy - b.cy || a.cx - b.cx);

  const buildCandidates = (p, estW) => {
    const nearRight = p.cx > bounds.x2 - 64;
    const preferLeft = nearRight || p.cx > (bounds.x1 + bounds.x2) * 0.55;
    const raw = [];

    if (nearRight) {
      // Tight right-edge column: stack monotonically left of the dots without inverting Y order
      for (const dy of [4, 18, -12, 32, 46, 60, 74, 88, 102, 116, -26]) {
        raw.push([-12, dy, "end", Math.abs(dy - 4) * 1.4 + (dy < 0 ? 12 : 0)]);
      }
      for (const dx of [-24, -44, -76, -118]) {
        for (const dy of [4, 18, -12, 32, 46, 60, 74, 88]) {
          raw.push([dx, dy, "end", Math.abs(dy - 4) * 1.6 + Math.abs(dx) * 1.1 + (dy < 0 ? 14 : 0)]);
        }
      }
    } else {
      const primary = preferLeft
        ? [
            [-12, 4, "end", 8],
            [0, -15, "middle", 12],
            [-10, -13, "end", 14],
            [0, 21, "middle", 16],
            [-10, 19, "end", 18],
            [12, 4, "start", 20],
            [10, -13, "start", 22],
            [10, 19, "start", 24],
          ]
        : [
            [12, 4, "start", 8],
            [0, -15, "middle", 12],
            [10, -13, "start", 14],
            [0, -18, "start", 15],
            [0, 21, "middle", 16],
            [10, 19, "start", 18],
            [-12, 4, "end", 20],
            [-10, -13, "end", 22],
            [-10, 19, "end", 24],
          ];
      for (const item of primary) raw.push(item);

      const dxSteps = preferLeft
        ? [-14, -28, -48, -76, 14, 28, 48]
        : [14, 28, 48, 76, -14, -28, -48];
      const dySteps = [4, -14, 20, -28, 34, -42, 48, -56, 62, 76];
      for (const dx of dxSteps) {
        const anchor = dx < 0 ? "end" : "start";
        for (const dy of dySteps) {
          const sidePen = preferLeft ? (dx > 0 ? 16 : 0) : dx < 0 ? 16 : 0;
          raw.push([dx, dy, anchor, 24 + Math.abs(dy - 4) * 1.9 + Math.abs(dx) * 0.9 + sidePen]);
        }
      }
    }

    const seen = new Set();
    const mapped = [];
    for (const [dx, dy, anchor, cost] of raw) {
      const key = \`\${dx},\${dy},\${anchor}\`;
      if (seen.has(key)) continue;
      seen.add(key);
      const lx = p.cx + dx;
      const ly = p.cy + dy;
      const x1 = anchor === "end" ? lx - estW : anchor === "middle" ? lx - estW / 2 : lx;
      const x2 = x1 + estW;
      const rect = { x1, x2, y1: ly - 12, y2: ly + 4 };
      mapped.push({ lx, ly, anchor, rect, cost });
    }
    mapped.sort((a, b) => a.cost - b.cost);
    return mapped;
  };

  const clampToBounds = (c, estW) => {
    let { lx, ly, anchor } = c;
    if (anchor === "end") {
      lx = Math.min(bounds.x2, Math.max(bounds.x1 + estW, lx));
    } else if (anchor === "start") {
      lx = Math.max(bounds.x1, Math.min(bounds.x2 - estW, lx));
    } else {
      lx = Math.max(bounds.x1 + estW / 2, Math.min(bounds.x2 - estW / 2, lx));
    }
    ly = Math.max(bounds.y1 + 12, Math.min(bounds.y2 - 4, ly));
    const x1 = anchor === "end" ? lx - estW : anchor === "middle" ? lx - estW / 2 : lx;
    return { lx, ly, anchor, rect: { x1, x2: x1 + estW, y1: ly - 12, y2: ly + 4 } };
  };

  return sorted.map((p) => {
    const estW = Math.max(70, p.label.length * 7.8 + 14);
    const candidates = buildCandidates(p, estW);

    let chosen = candidates.find((c) => inBounds(c.rect) && !occupied.some((o) => overlaps(c.rect, o)));
    if (!chosen) {
      const clamped = candidates.map((c) => clampToBounds(c, estW));
      chosen =
        clamped.find((c) => inBounds(c.rect) && !occupied.some((o) => overlaps(c.rect, o))) ||
        clamped[0];
    }
    occupied.push({
      x1: chosen.rect.x1 - 3,
      x2: chosen.rect.x2 + 3,
      y1: chosen.rect.y1 - 2,
      y2: chosen.rect.y2 + 2,
    });
    return { ...p, lx: chosen.lx, ly: chosen.ly, anchor: chosen.anchor };
  });
}

function renderParetoSvg(opts) {
  const W = 920;
  const H = 390;
  const padL = 62;
  const padR = 36;
  const padT = 24;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const inX = 30;
  const inY = 26;

  const paretoIds = opts.paretoIds;
  const sx = (v) => padL + inX + opts.normX(v) * (plotW - inX * 2);
  const sy = (v) => padT + inY + (1 - Math.max(0, Math.min(100, v)) / 100) * (plotH - inY * 2);

  const yGrid = [0, 20, 40, 60, 80, 100]
    .map((v) => {
      const y = sy(v);
      return \`<line x1="\${padL}" y1="\${y.toFixed(1)}" x2="\${padL + plotW}" y2="\${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="\${padL - 10}" y="\${(y + 4).toFixed(1)}" text-anchor="end" font-size="11.5" fill="#64748b">\${v}</text>\`;
    })
    .join("");

  const xGrid = opts.xTicks
    .map((tk) => {
      const x = sx(tk.val);
      return \`<line x1="\${x.toFixed(1)}" y1="\${padT}" x2="\${x.toFixed(1)}" y2="\${padT + plotH}" stroke="#eef2f6" stroke-width="1"/>
        <text x="\${x.toFixed(1)}" y="\${padT + plotH + 18}" text-anchor="middle" font-size="11.5" fill="#64748b">\${esc(tk.label)}</text>\`;
    })
    .join("");

  const mapped = opts.points.map((p) => ({
    ...p,
    isPareto: paretoIds.has(p.id),
    cx: sx(p.x),
    cy: sy(p.y),
  }));

  const frontier = mapped
    .filter((p) => p.isPareto)
    .sort((a, b) => a.x - b.x || a.y - b.y);

  let frontierMarkup = "";
  if (frontier.length >= 2) {
    const polyPts = frontier.map((p) => \`\${p.cx.toFixed(1)},\${p.cy.toFixed(1)}\`).join(" ");
    const first = frontier[0];
    const last = frontier[frontier.length - 1];
    const areaPath = \`M \${padL},\${padT} L \${padL + plotW},\${padT} L \${last.cx.toFixed(1)},\${last.cy.toFixed(1)} \${frontier
      .slice()
      .reverse()
      .map((p) => \`L \${p.cx.toFixed(1)},\${p.cy.toFixed(1)}\`)
      .join(" ")} L \${padL},\${first.cy.toFixed(1)} Z\`;
    frontierMarkup = \`
      <path d="\${areaPath}" fill="rgba(4, 120, 87, 0.05)"/>
      <polyline points="\${polyPts}" fill="none" stroke="#047857" stroke-width="2.2" stroke-dasharray="6 4" stroke-linejoin="round"/>
    \`;
  }

  const placed = placeScatterLabels(
    mapped,
    { x1: padL + 8, x2: padL + plotW - 8, y1: padT + 8, y2: padT + plotH - 8 },
    [],
  );

  const dots = placed
    .map((p) => {
      const isSel = state.selectedId === p.id;
      const isDim = state.selectedId && !isSel;
      const opacity = isDim ? "0.26" : "1";
      const fill = isSel ? "#1d4ed8" : p.isPareto ? "#047857" : "#94a3b8";
      const ring = isSel
        ? \`<circle cx="\${p.cx.toFixed(1)}" cy="\${p.cy.toFixed(1)}" r="12" fill="rgba(29,78,216,0.16)"/>\`
        : p.isPareto
          ? \`<circle cx="\${p.cx.toFixed(1)}" cy="\${p.cy.toFixed(1)}" r="10" fill="rgba(4,120,87,0.13)"/>\`
          : "";
      const dist = Math.hypot(p.lx - p.cx, p.ly - 4 - p.cy);
      const lxEnd = p.anchor === "end" ? p.lx + 4 : p.anchor === "start" ? p.lx - 4 : p.lx;
      const leader =
        dist > 18
          ? \`<line x1="\${p.cx.toFixed(1)}" y1="\${p.cy.toFixed(1)}" x2="\${lxEnd.toFixed(1)}" y2="\${(p.ly - 4).toFixed(1)}" stroke="#cbd5e1" stroke-width="1.2"/>\`
          : "";
      const textFill = isSel ? "#1d4ed8" : p.isPareto ? "#065f46" : "#334155";
      const weight = isSel || p.isPareto ? "650" : "500";
      return \`<g class="quad-point" data-id="\${esc(p.id)}" opacity="\${opacity}">
        \${leader}
        \${ring}
        <circle cx="\${p.cx.toFixed(1)}" cy="\${p.cy.toFixed(1)}" r="\${isSel ? 7 : p.isPareto ? 6.2 : 5.2}" fill="\${fill}" stroke="#ffffff" stroke-width="1.8"/>
        <text x="\${p.lx.toFixed(1)}" y="\${p.ly.toFixed(1)}" text-anchor="\${p.anchor}" font-size="12.5" font-weight="\${weight}" fill="\${textFill}" style="paint-order:stroke;stroke:#fcfdff;stroke-width:4.5px;stroke-linejoin:round">\${esc(p.label)}</text>
        <title>\${esc(p.label)}: \${esc(p.tooltip)}</title>
      </g>\`;
    })
    .join("");

  return \`<svg viewBox="0 0 \${W} \${H}" role="img" aria-label="\${esc(opts.title)}">
    <rect x="\${padL}" y="\${padT}" width="\${plotW}" height="\${plotH}" fill="#fcfdff" stroke="#cbd5e1" stroke-width="1"/>
    \${yGrid}
    \${xGrid}
    \${frontierMarkup}
    <text x="\${padL + plotW / 2}" y="\${H - 10}" text-anchor="middle" font-size="12" fill="#475569">\${esc(opts.xLabel)}</text>
    <text x="18" y="\${padT + plotH / 2}" text-anchor="middle" font-size="12" fill="#475569" transform="rotate(-90 18 \${padT + plotH / 2})">\${esc(opts.yLabel)}</text>
    \${dots}
  </svg>\`;
}

function fitAxisRange(vals) {
  const lo0 = Math.min(...vals);
  const hi0 = Math.max(...vals);
  let lo = Math.max(0, Math.floor(lo0 / 5) * 5);
  let hi = Math.min(100, Math.ceil(hi0 / 5) * 5);
  if (hi - lo < 20) {
    const pad = Math.ceil((20 - (hi - lo)) / 10) * 5;
    lo = Math.max(0, lo - pad);
    hi = Math.min(100, hi + pad);
  }
  // Snap span to an even multiple of tick step so the crosshair lands dead-center on a grid tick
  const step = hi - lo <= 30 ? 5 : 10;
  const targetMod = step * 2;
  while ((hi - lo) % targetMod !== 0) {
    const slackHi = hi - hi0;
    const slackLo = lo0 - lo;
    if (hi + 5 <= 100 && (slackHi <= slackLo || lo - 5 < 0)) hi += 5;
    else if (lo - 5 >= 0) lo -= 5;
    else break;
  }
  const ticks = [];
  for (let v = lo; v <= hi + 1e-6; v += step) ticks.push(Math.round(v));
  return { lo, hi, mid: (lo + hi) / 2, ticks };
}

function renderQuadrantSvg(opts) {
  const W = 920;
  const H = 440;
  const padL = 62;
  const padR = 32;
  const padT = 20;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const inX = 56;
  const inY = 40;

  const rawValid = opts.points.filter((p) => p.x !== null && p.y !== null);
  const xRange = rawValid.length
    ? fitAxisRange(rawValid.map((p) => p.x))
    : { lo: 0, hi: 100, mid: 50, ticks: [0, 25, 50, 75, 100] };
  const yRange = rawValid.length
    ? fitAxisRange(rawValid.map((p) => p.y))
    : { lo: 0, hi: 100, mid: 50, ticks: [0, 25, 50, 75, 100] };

  const sx = (v) => padL + inX + ((v - xRange.lo) / Math.max(1e-6, xRange.hi - xRange.lo)) * (plotW - inX * 2);
  const sy = (v) => padT + inY + (1 - (v - yRange.lo) / Math.max(1e-6, yRange.hi - yRange.lo)) * (plotH - inY * 2);
  const midX = padL + plotW / 2;
  const midY = padT + plotH / 2;

  const valid = rawValid.map((p) => ({ ...p, cx: sx(p.x), cy: sy(p.y) }));

  const xGrid = xRange.ticks
    .map((v) => {
      const x = sx(v);
      const isMid = Math.abs(v - xRange.mid) < 1e-6;
      return \`<line x1="\${x.toFixed(1)}" y1="\${padT}" x2="\${x.toFixed(1)}" y2="\${padT + plotH}" stroke="\${isMid ? "none" : "#eef2f6"}" stroke-width="1"/>
        <text x="\${x.toFixed(1)}" y="\${padT + plotH + 17}" text-anchor="middle" font-size="11.5" font-weight="\${isMid ? "650" : "400"}" fill="\${isMid ? "#475569" : "#64748b"}">\${v}</text>\`;
    })
    .join("");
  const yGrid = yRange.ticks
    .map((v) => {
      const y = sy(v);
      const isMid = Math.abs(v - yRange.mid) < 1e-6;
      return \`<line x1="\${padL}" y1="\${y.toFixed(1)}" x2="\${padL + plotW}" y2="\${y.toFixed(1)}" stroke="\${isMid ? "none" : "#eef2f6"}" stroke-width="1"/>
        <text x="\${padL - 10}" y="\${(y + 4).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="\${isMid ? "650" : "400"}" fill="\${isMid ? "#475569" : "#64748b"}">\${v}</text>\`;
    })
    .join("");

  const cornerObstacles = [
    { x1: padL + 6, y1: padT + 4, x2: padL + 185, y2: padT + 26 },
    { x1: padL + plotW - 185, y1: padT + 4, x2: padL + plotW - 6, y2: padT + 26 },
    { x1: padL + 6, y1: padT + plotH - 26, x2: padL + 185, y2: padT + plotH - 4 },
    { x1: padL + plotW - 185, y1: padT + plotH - 26, x2: padL + plotW - 6, y2: padT + plotH - 4 },
  ];

  const placed = placeScatterLabels(
    valid,
    { x1: padL + 10, x2: padL + plotW - 10, y1: padT + 28, y2: padT + plotH - 28 },
    cornerObstacles,
  );

  const dots = placed
    .map((p) => {
      const isSel = state.selectedId === p.id;
      const isDim = state.selectedId && !isSel;
      const fill = isSel ? "#1d4ed8" : p.protocol === "single_judge" ? "#b45309" : "#0f4c81";
      const opacity = isDim ? "0.26" : "1";
      const halo = isSel ? \`<circle cx="\${p.cx.toFixed(1)}" cy="\${p.cy.toFixed(1)}" r="12" fill="rgba(29,78,216,0.16)"/>\` : "";
      const dist = Math.hypot(p.lx - p.cx, p.ly - 4 - p.cy);
      const lxEnd = p.anchor === "end" ? p.lx + 4 : p.anchor === "start" ? p.lx - 4 : p.lx;
      const leader =
        dist > 18
          ? \`<line x1="\${p.cx.toFixed(1)}" y1="\${p.cy.toFixed(1)}" x2="\${lxEnd.toFixed(1)}" y2="\${(p.ly - 4).toFixed(1)}" stroke="#cbd5e1" stroke-width="1.2"/>\`
          : "";
      return \`<g class="quad-point" data-id="\${esc(p.id)}" opacity="\${opacity}">
        \${leader}
        \${halo}
        <circle cx="\${p.cx.toFixed(1)}" cy="\${p.cy.toFixed(1)}" r="\${isSel ? 7 : 6}" fill="\${fill}" stroke="#ffffff" stroke-width="1.8"/>
        <text x="\${p.lx.toFixed(1)}" y="\${p.ly.toFixed(1)}" text-anchor="\${p.anchor}" font-size="12.2" font-weight="\${isSel ? "700" : "500"}" fill="\${isSel ? "#1d4ed8" : "#1e293b"}" style="paint-order:stroke;stroke:#f8fafc;stroke-width:4.5px;stroke-linejoin:round">\${esc(p.label)}</text>
        <title>\${esc(p.label)}: (\${p.x.toFixed(1)}, \${p.y.toFixed(1)})</title>
      </g>\`;
    })
    .join("");

  return \`<svg viewBox="0 0 \${W} \${H}" role="img" aria-label="\${esc(opts.title)}">
    <rect x="\${padL}" y="\${padT}" width="\${plotW}" height="\${plotH}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
    <rect x="\${midX.toFixed(1)}" y="\${padT}" width="\${(plotW / 2).toFixed(1)}" height="\${(plotH / 2).toFixed(1)}" fill="#ecfdf5"/>
    \${xGrid}
    \${yGrid}
    <line x1="\${midX.toFixed(1)}" y1="\${padT}" x2="\${midX.toFixed(1)}" y2="\${padT + plotH}" stroke="#94a3b8" stroke-dasharray="5 4"/>
    <line x1="\${padL}" y1="\${midY.toFixed(1)}" x2="\${padL + plotW}" y2="\${midY.toFixed(1)}" stroke="#94a3b8" stroke-dasharray="5 4"/>
    <text x="\${padL + 12}" y="\${padT + 19}" font-size="11.5" fill="#64748b">\${esc(opts.quadLabels[0])}</text>
    <text x="\${padL + plotW - 12}" y="\${padT + 19}" text-anchor="end" font-size="11.5" font-weight="650" fill="#047857">\${esc(opts.quadLabels[1])}</text>
    <text x="\${padL + 12}" y="\${padT + plotH - 9}" font-size="11.5" fill="#64748b">\${esc(opts.quadLabels[2])}</text>
    <text x="\${padL + plotW - 12}" y="\${padT + plotH - 9}" text-anchor="end" font-size="11.5" fill="#64748b">\${esc(opts.quadLabels[3])}</text>
    <text x="\${padL + plotW / 2}" y="\${H - 11}" text-anchor="middle" font-size="12" fill="#475569">\${esc(opts.xLabel)}</text>
    <text x="18" y="\${padT + plotH / 2}" text-anchor="middle" font-size="12" fill="#475569" transform="rotate(-90 18 \${padT + plotH / 2})">\${esc(opts.yLabel)}</text>
    \${dots}
  </svg>\`;
}

function renderRadarSvg(opts) {
  const W = 580;
  const H = 370;
  const dims = opts.dims;
  const n = dims.length;
  const cx = W / 2;
  const cy = n === 3 ? H * 0.58 : H / 2 + 4;
  const R = 138;
  const angleAt = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const ptAt = (i, val) => {
    const r = (Math.max(0, Math.min(100, val)) / 100) * R;
    const a = angleAt(i);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };

  const rings = [20, 40, 60, 80, 100]
    .map((v) => {
      const pts = dims.map((_, i) => ptAt(i, v).map((x) => x.toFixed(1)).join(",")).join(" ");
      const stroke = v === 60 ? "#fca5a5" : "#e2e8f0";
      const dash = v === 60 ? ' stroke-dasharray="3 3"' : "";
      return \`<polygon points="\${pts}" fill="none" stroke="\${stroke}" stroke-width="1"\${dash}/>\`;
    })
    .join("");

  const ringLabels = [60, 100]
    .map((v) => \`<text x="\${(cx + 5).toFixed(1)}" y="\${(cy - (v / 100) * R + 3.5).toFixed(1)}" font-size="10.5" fill="\${v === 60 ? "#b91c1c" : "#94a3b8"}">\${v}</text>\`)
    .join("");

  const spokes = dims
    .map((d, i) => {
      const [x2, y2] = ptAt(i, 100);
      const a = angleAt(i);
      const lx = cx + (R + 24) * Math.cos(a);
      const ly = cy + (R + 22) * Math.sin(a);
      const cos = Math.cos(a);
      const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";
      const dy = Math.sin(a) > 0.7 ? 11 : Math.sin(a) < -0.7 ? -6 : 4;
      return \`<line x1="\${cx}" y1="\${cy}" x2="\${x2.toFixed(1)}" y2="\${y2.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="\${lx.toFixed(1)}" y="\${(ly + dy).toFixed(1)}" text-anchor="\${anchor}" font-size="12" font-weight="600" fill="#1e293b">
          <tspan fill="#64748b" font-size="10.5">\${esc(d.code)} </tspan>\${esc(d.short)}
        </text>\`;
    })
    .join("");

  const avgPts = dims.map((d, i) => ptAt(i, opts.avgDims[d.code] ?? 0).map((x) => x.toFixed(1)).join(",")).join(" ");
  const avgPoly = \`<polygon points="\${avgPts}" fill="rgba(100,116,139,0.06)" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4 3"/>\`;

  const seriesMarkup = opts.series
    .map((s) => {
      const coords = dims.map((d, i) => ptAt(i, s.dims[d.code] ?? 0));
      const pts = coords.map((p) => p.map((x) => x.toFixed(1)).join(",")).join(" ");
      const vertices = coords
        .map((p) => \`<circle cx="\${p[0].toFixed(1)}" cy="\${p[1].toFixed(1)}" r="3.6" fill="\${s.color}" stroke="#ffffff" stroke-width="1.4"/>\`)
        .join("");
      return \`<g>
        <polygon points="\${pts}" fill="\${s.color}" fill-opacity="0.11" stroke="\${s.color}" stroke-width="2.2" stroke-linejoin="round"/>
        \${vertices}
      </g>\`;
    })
    .join("");

  return \`<svg viewBox="0 0 \${W} \${H}" role="img" aria-label="\${esc(opts.title)}">
    \${rings}
    \${spokes}
    \${avgPoly}
    \${seriesMarkup}
    \${ringLabels}
  </svg>\`;
}

function renderBreakdownSvg(opts) {
  const rows = opts.rows;
  const rowH = 38;
  const padL = 220;
  const padR = 54;
  const padT = 14;
  const padB = 30;
  const W = 920;
  const H = padT + rows.length * rowH + padB;
  const barW = W - padL - padR;
  const sx = (v) => padL + (Math.max(0, Math.min(100, v)) / 100) * barW;

  const grid = [0, 20, 40, 60, 80, 100]
    .map((v) => {
      const x = sx(v);
      return \`<line x1="\${x.toFixed(1)}" y1="\${padT}" x2="\${x.toFixed(1)}" y2="\${H - padB}" stroke="#eef2f6" stroke-width="1"/>
        <text x="\${x.toFixed(1)}" y="\${H - 8}" text-anchor="middle" font-size="11" fill="#64748b">\${v}</text>\`;
    })
    .join("");

  const bars = rows
    .map((r, i) => {
      const y = padT + i * rowH + 8;
      const bh = 20;
      const isSel = state.selectedId === r.id;
      const isDim = state.selectedId && !isSel;
      const opacity = isDim ? "0.32" : "1";

      const x0 = sx(0);
      const xCollab = sx(r.collab);
      const xQual = sx(r.quality);
      const xAbil = sx(Math.max(r.quality, r.ability));

      const wCollab = Math.max(0, xCollab - x0);
      const wOps = Math.max(0, xQual - xCollab);
      const wLoss = Math.max(0, xAbil - xQual);

      return \`<g class="quad-point" data-id="\${esc(r.id)}" opacity="\${opacity}">
        <text x="\${padL - 12}" y="\${(y + 14.5).toFixed(1)}" text-anchor="end" font-size="12.5" font-family="ui-monospace,SFMono-Regular,monospace" font-weight="\${isSel ? "700" : "500"}" fill="\${isSel ? "#1d4ed8" : "#1e293b"}">\${esc(r.shortLabel)}</text>
        <rect x="\${x0.toFixed(1)}" y="\${y}" width="\${wCollab.toFixed(1)}" height="\${bh}" rx="3" fill="\${isSel ? "#1d4ed8" : "#2563eb"}"/>
        \${wOps > 0.5 ? \`<rect x="\${xCollab.toFixed(1)}" y="\${y}" width="\${wOps.toFixed(1)}" height="\${bh}" fill="#f59e0b" fill-opacity="0.8"/>\` : ""}
        \${wLoss > 0.5 ? \`<rect x="\${xQual.toFixed(1)}" y="\${y}" width="\${wLoss.toFixed(1)}" height="\${bh}" fill="#fca5a5" fill-opacity="0.75"/>\` : ""}
        <text x="\${(xAbil + 8).toFixed(1)}" y="\${(y + 14.5).toFixed(1)}" font-size="12" font-weight="700" fill="#1d4ed8">\${r.collab.toFixed(1)}</text>
      </g>\`;
    })
    .join("");

  return \`<svg viewBox="0 0 \${W} \${H}" role="img" aria-label="\${esc(opts.title)}">
    \${grid}
    \${bars}
  </svg>\`;
}
`;
