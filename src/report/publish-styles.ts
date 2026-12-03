/**
 * Clean, restrained stylesheet for the consolidated bilingual CollabBench results page.
 */
export const PUBLISH_CSS = `
  :root {
    --bg: #f8f9fb;
    --surface: #ffffff;
    --surface-sub: #f1f4f8;
    --fg: #0f172a;
    --fg-secondary: #475569;
    --muted: #526071;
    --border: #e2e8f0;
    --border-strong: #cbd5e1;
    --accent: #1d4ed8;
    --accent-hover: #1e40af;
    --accent-soft: #eff6ff;
    --accent-ring: rgba(29, 78, 216, 0.22);
    --good: #047857;
    --good-bg: #ecfdf5;
    --caution: #92400e;
    --caution-bg: #fffbeb;
    --warn: #b91c1c;
    --warn-bg: #fef2f2;
    --radius-sm: 6px;
    --radius-md: 10px;
    --font-sans: "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  * { box-sizing: border-box; }
  html { color-scheme: light; }
  ::selection { background: #dbeafe; color: #0f172a; }

  body {
    margin: 0;
    padding: 0;
    font: 14px/1.6 var(--font-sans);
    color: var(--fg);
    background: var(--bg);
    -webkit-font-smoothing: antialiased;
  }

  a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 1px;
  }
  a:hover { color: var(--accent-hover); }

  button, input { font: inherit; color: inherit; }

  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .topbar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
  }

  .topbar-inner {
    max-width: 1120px;
    margin: 0 auto;
    padding: 14px 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 18px;
  }

  .brand {
    display: flex;
    align-items: baseline;
    gap: 12px;
    min-width: 0;
  }

  .brand h1 {
    margin: 0;
    font-size: 1.3125rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }

  .brand-meta {
    font-size: 0.8125rem;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }

  .top-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .segmented {
    display: inline-flex;
    align-items: center;
    background: var(--surface-sub);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 2px;
  }

  .segmented button {
    border: 0;
    background: transparent;
    color: var(--fg-secondary);
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 0.8125rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease-out, color 150ms ease-out;
  }

  .segmented button:hover { color: var(--fg); }

  .segmented button[aria-pressed="true"] {
    background: var(--surface);
    color: var(--fg);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  }

  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--fg);
    border-radius: var(--radius-sm);
    font-size: 0.8125rem;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 150ms ease-out, background-color 150ms ease-out, color 150ms ease-out;
  }

  .action-btn:hover { border-color: var(--accent); color: var(--accent); }

  .action-btn[aria-expanded="true"] {
    background: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent);
  }

  main {
    max-width: 1120px;
    margin: 0 auto;
    padding: 24px 24px 56px;
  }

  section { margin-top: 32px; }
  section:first-of-type { margin-top: 0; }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
    margin-bottom: 10px;
  }

  h2 {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 650;
    letter-spacing: -0.01em;
    color: var(--fg);
  }

  .pricing-panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 14px 16px;
    margin-bottom: 16px;
  }

  .pricing-panel[hidden] { display: none; }

  .caps-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
    font-size: 0.8125rem;
  }

  .caps-bar label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--fg-secondary);
  }

  .num-input {
    width: 72px;
    padding: 4px 7px;
    border: 1px solid var(--border-strong);
    border-radius: 4px;
    background: var(--surface);
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-size: 0.8125rem;
  }

  .num-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-ring);
    outline: none;
  }

  .table-wrap {
    width: 100%;
    overflow-x: auto;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 6px 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
    min-width: 740px;
  }

  .dims-table { min-width: 840px; }
  .pricing-panel table { min-width: 600px; }

  th, td {
    padding: 9px 10px;
    border-bottom: 1px solid var(--border);
    text-align: left;
    vertical-align: middle;
  }

  tbody tr:last-child td { border-bottom: 0; }

  thead th {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--muted);
    background: transparent;
    border-bottom: 1.5px solid var(--border-strong);
    white-space: nowrap;
  }

  th.num, td.num { text-align: right; }

  .th-dim {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
    line-height: 1.25;
    gap: 2px;
  }

  .th-dim-code {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    color: var(--muted);
  }

  .th-dim-name {
    font-size: 0.78rem;
    font-weight: 650;
    color: var(--fg);
  }

  .th-tip {
    text-decoration: underline dotted var(--border-strong);
    text-underline-offset: 3px;
    cursor: help;
  }

  th.sortable { cursor: pointer; user-select: none; }
  th.sortable:hover { color: var(--fg); }

  th.sortable .sort-ind {
    display: inline-block;
    width: 11px;
    text-align: center;
    margin-left: 3px;
    color: var(--accent);
  }

  tbody tr.selectable {
    cursor: pointer;
    transition: background-color 140ms ease-out;
  }
  tbody tr.selectable:hover { background: #f8fafc; }
  tbody tr.selected { background: var(--accent-soft); }

  .rank-cell { color: var(--muted); font-weight: 600; width: 34px; }

  .model-cell {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .model-slug {
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--fg);
    white-space: nowrap;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    line-height: 1.5;
    white-space: nowrap;
  }

  .pill-think {
    background: var(--surface-sub);
    color: var(--fg-secondary);
    border: 1px solid var(--border);
  }

  .pill-think-max {
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid #bfdbfe;
  }

  .pill-single {
    background: var(--caution-bg);
    color: var(--caution);
    border: 1px solid #fde68a;
  }

  .score-wrap {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  .score-bar {
    width: 52px;
    height: 6px;
    border-radius: 999px;
    background: var(--surface-sub);
    overflow: hidden;
    flex-shrink: 0;
  }

  .score-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width 200ms ease-out;
  }

  .score-val {
    font-weight: 700;
    font-size: 0.9375rem;
    color: var(--accent);
    min-width: 34px;
    text-align: right;
  }

  .cell-sub { color: var(--muted); font-size: 0.75rem; margin-left: 3px; }
  .cell-good { color: var(--good); font-weight: 600; }
  .cell-shortfall { color: var(--warn); background: var(--warn-bg); font-weight: 600; }
  .cell-warn { color: var(--warn); font-weight: 600; }
  .cell-muted { color: var(--muted); }
  .nowrap { white-space: nowrap; }

  .key-line {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 18px;
    margin: 10px 2px 0;
    font-size: 0.78rem;
    color: var(--fg-secondary);
  }

  .key-line code {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--accent);
    margin-right: 4px;
  }

  .chart-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 16px 20px 14px;
  }

  .chart-card svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .chart-legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 18px;
    margin-top: 8px;
    font-size: 0.78rem;
    color: var(--fg-secondary);
  }

  .legend-dot {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: middle;
  }

  .legend-line {
    display: inline-block;
    width: 16px;
    height: 2px;
    margin-right: 6px;
    vertical-align: middle;
  }

  .quad-point { cursor: pointer; }

  /* Collapsible deep-dive drawers */
  .fold-stack {
    display: grid;
    gap: 10px;
  }

  details.fold {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
  }

  details.fold > summary {
    list-style: none;
    cursor: pointer;
    padding: 13px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--fg);
    user-select: none;
    transition: background-color 140ms ease-out;
  }

  details.fold > summary::-webkit-details-marker { display: none; }
  details.fold > summary:hover { background: #f8fafc; border-radius: var(--radius-md); }

  .fold-summary-main {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .fold-chevron {
    width: 16px;
    height: 16px;
    color: var(--muted);
    flex-shrink: 0;
    transition: transform 180ms ease-out;
  }

  details.fold[open] > summary .fold-chevron {
    transform: rotate(90deg);
    color: var(--accent);
  }

  .fold-tag {
    font-size: 0.76rem;
    font-weight: 500;
    color: var(--muted);
  }

  .fold-body {
    padding: 14px 18px 18px;
    border-top: 1px solid var(--border);
    display: grid;
    gap: 16px;
  }

  .fold-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 14px;
  }

  .radar-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .radar-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--fg-secondary);
    border-radius: 999px;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    cursor: pointer;
    transition: border-color 140ms ease-out, background-color 140ms ease-out, color 140ms ease-out;
  }

  .radar-chip:hover { border-color: var(--border-strong); color: var(--fg); }

  .radar-chip[aria-pressed="true"] {
    border-color: var(--chip-color, var(--accent));
    background: var(--surface-sub);
    color: var(--fg);
    font-weight: 600;
  }

  .radar-wrap {
    max-width: 620px;
    margin: 0 auto;
    width: 100%;
  }

  .quad-wrap {
    width: 100%;
  }

  .quad-wrap svg,
  .radar-wrap svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .bt-rank {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px 8px;
    font-size: 0.8125rem;
  }

  .bt-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: 4px;
    background: var(--surface-sub);
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--fg);
  }

  .bt-chip.is-top {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
  }

  .bt-sep { color: var(--muted); font-size: 0.75rem; }

  .meta-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 24px;
  }

  .meta-block h3 {
    margin: 0 0 8px;
    font-size: 0.84rem;
    font-weight: 650;
    color: var(--fg);
  }

  .formula-box {
    font-family: var(--font-mono);
    font-size: 0.76rem;
    line-height: 1.65;
    padding: 10px 12px;
    background: var(--surface-sub);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--fg);
    margin: 0 0 12px;
    overflow-x: auto;
  }

  .compact-list {
    margin: 0;
    padding-left: 16px;
    font-size: 0.8rem;
    color: var(--fg-secondary);
    display: grid;
    gap: 6px;
    line-height: 1.55;
  }

  .compact-list code {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--fg);
  }

  .copy-status { font-size: 0.8rem; color: var(--good); font-weight: 500; }

  footer {
    max-width: 1120px;
    margin: 0 auto;
    padding: 16px 24px 32px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px 18px;
    font-size: 0.78rem;
    color: var(--muted);
  }

  footer code { font-family: var(--font-mono); font-size: 0.73rem; }
  .footer-links { display: flex; flex-wrap: wrap; gap: 14px; }

  @media (max-width: 820px) {
    .meta-grid { grid-template-columns: 1fr; }
  }

  @media (max-width: 640px) {
    .topbar-inner { padding: 10px 14px; }
    main { padding: 14px 14px 44px; }
    footer { padding: 14px 14px 28px; }
    .brand h1 { font-size: 1.15rem; }
    .chart-card { padding: 12px 12px 10px; }
    .fold-body { padding: 12px 12px 14px; }
    .table-wrap { padding: 4px 6px; }
    table { min-width: 640px; }
    th, td { padding: 7px 7px; font-size: 0.8125rem; }
    .model-slug { font-size: 0.78rem; }
    .score-bar { display: none; }
  }
`;
