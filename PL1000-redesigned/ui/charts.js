/**
 * Pure SVG and DOM chart renderers for the 1,000-simulation dashboard.
 */

export function createClubCrestSVG(team, size = 48) {
  const primary = team.primaryColor;
  const secondary = team.secondaryColor;
  // Ensure readable text contrast on the crest banner
  const lightPrimaries = new Set(['#FDB913', '#6CABDD']);
  const textColor = lightPrimaries.has(primary.toUpperCase()) ? '#0b101b' : '#ffffff';

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M32 4L54 12V30C54 44.5 44.4 55.2 32 60C19.6 55.2 10 44.5 10 30V12L32 4Z"
        fill="${primary}" stroke="${secondary}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 9L49 15.5V30C49 41.6 41.4 50.3 32 54.4C22.6 50.3 15 41.6 15 30V15.5L32 9Z"
        fill="none" stroke="${secondary}" stroke-opacity="0.35" stroke-width="1.5"/>
      <text x="32" y="37" text-anchor="middle" fill="${textColor}"
        font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="14" letter-spacing="0.5">
        ${team.shortName}
      </text>
    </svg>
  `;
}

/**
 * Renders the 6x6 Scoreline Heatmap Matrix (0-5 goals).
 */
export function renderScoreMatrix(container, scoreMatrix, homeTeam, awayTeam) {
  let maxPct = 0;
  for (const row of scoreMatrix) {
    for (const cell of row) {
      if (cell.pct > maxPct) maxPct = cell.pct;
    }
  }
  maxPct = Math.max(maxPct, 1);

  let html = `
    <div class="matrix-axis-top">
      <span class="axis-label">${awayTeam.shortName} Goals (Away) &rarr;</span>
    </div>
    <div class="matrix-wrap">
      <div class="matrix-axis-left">
        <span>${homeTeam.shortName} Goals &darr;</span>
      </div>
      <div class="matrix-grid" role="grid" aria-label="Scoreline probability matrix">
        <div class="matrix-corner">H \\ A</div>
        ${[0, 1, 2, 3, 4, 5].map((a) => `<div class="matrix-header">${a}</div>`).join('')}
  `;

  scoreMatrix.forEach((row, h) => {
    html += `<div class="matrix-header">${h}</div>`;
    row.forEach((cell) => {
      const intensity = Math.min(1, cell.pct / maxPct);
      const isTop = cell.pct === maxPct && cell.count > 0;
      const outcomeClass =
        cell.homeGoals > cell.awayGoals
          ? 'cell-home'
          : cell.homeGoals === cell.awayGoals
          ? 'cell-draw'
          : 'cell-away';

      const alpha = (0.08 + intensity * 0.72).toFixed(2);
      const bgStyle =
        outcomeClass === 'cell-home'
          ? `rgba(0, 255, 135, ${alpha})`
          : outcomeClass === 'cell-draw'
          ? `rgba(148, 163, 184, ${alpha})`
          : `rgba(56, 189, 248, ${alpha})`;

      const textContrast = intensity > 0.52 ? '#07111a' : '#e2e8f0';

      html += `
        <div class="matrix-cell ${outcomeClass} ${isTop ? 'is-peak' : ''}"
             style="background:${bgStyle}; color:${textContrast};"
             title="${homeTeam.shortName} ${cell.homeGoals} - ${cell.awayGoals} ${awayTeam.shortName}: ${cell.count} / 1,000 (${cell.pct.toFixed(1)}%)">
          <span class="cell-score">${cell.homeGoals}-${cell.awayGoals}</span>
          <span class="cell-pct">${cell.pct.toFixed(1)}%</span>
        </div>
      `;
    });
  });

  html += `
      </div>
    </div>
    <div class="matrix-legend">
      <span><i class="dot dot-home"></i> ${homeTeam.shortName} Win</span>
      <span><i class="dot dot-draw"></i> Draw</span>
      <span><i class="dot dot-away"></i> ${awayTeam.shortName} Win</span>
    </div>
  `;

  container.innerHTML = html;
}

/**
 * Renders Goal Distribution Histogram (0 to 7+ goals) as crisp SVG.
 */
export function renderGoalDistributionChart(container, histograms, homeTeam, awayTeam) {
  const labels = ['0', '1', '2', '3', '4', '5', '6', '7+'];
  const maxVal = Math.max(
    25,
    ...histograms.home,
    ...histograms.away
  );
  const yCeiling = Math.ceil(maxVal / 10) * 10;

  const width = 520;
  const height = 220;
  const pad = { top: 18, right: 16, bottom: 34, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const groupW = plotW / labels.length;
  const barW = Math.min(18, groupW * 0.34);

  const yTicks = [0, yCeiling * 0.25, yCeiling * 0.5, yCeiling * 0.75, yCeiling];

  let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Goal distribution chart">`;

  // Horizontal grid lines
  yTicks.forEach((tick) => {
    const y = pad.top + plotH - (tick / yCeiling) * plotH;
    svg += `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="10">${Math.round(tick)}%</text>
    `;
  });

  // Bars
  labels.forEach((label, idx) => {
    const cx = pad.left + idx * groupW + groupW / 2;
    const hPct = histograms.home[idx];
    const aPct = histograms.away[idx];

    const hH = (hPct / yCeiling) * plotH;
    const aH = (aPct / yCeiling) * plotH;
    const hY = pad.top + plotH - hH;
    const aY = pad.top + plotH - aH;

    svg += `
      <rect x="${cx - barW - 2}" y="${hY}" width="${barW}" height="${Math.max(1, hH)}" rx="3" fill="#00ff87" opacity="0.9">
        <title>${homeTeam.shortName} ${label} goals: ${hPct.toFixed(1)}%</title>
      </rect>
      <rect x="${cx + 2}" y="${aY}" width="${barW}" height="${Math.max(1, aH)}" rx="3" fill="#38bdf8" opacity="0.9">
        <title>${awayTeam.shortName} ${label} goals: ${aPct.toFixed(1)}%</title>
      </rect>
      <text x="${cx}" y="${height - 12}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="600">${label}</text>
    `;
  });

  svg += `</svg>`;

  container.innerHTML = `
    <div class="chart-legend-row">
      <span><i class="dot dot-home"></i> ${homeTeam.name}</span>
      <span><i class="dot dot-away"></i> ${awayTeam.name}</span>
    </div>
    ${svg}
  `;
}

/**
 * Renders the Monte Carlo Convergence Chart (Sims 1 -> 1,000).
 */
export function renderConvergenceChart(container, convergence, homeTeam, awayTeam) {
  const width = 520;
  const height = 220;
  const pad = { top: 18, right: 20, bottom: 34, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxN = convergence[convergence.length - 1]?.n || 1000;

  const toX = (n) => pad.left + (n / maxN) * plotW;
  const toY = (pct) => pad.top + plotH - (pct / 100) * plotH;

  const buildPath = (key) =>
    convergence
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.n).toFixed(1)} ${toY(pt[key]).toFixed(1)}`)
      .join(' ');

  const yTicks = [0, 25, 50, 75, 100];
  const xTicks = [1, 250, 500, 750, 1000];

  let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Monte Carlo convergence chart">`;

  yTicks.forEach((tick) => {
    const y = toY(tick);
    svg += `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="10">${tick}%</text>
    `;
  });

  xTicks.forEach((tick) => {
    const x = toX(tick);
    svg += `
      <line x1="${x}" y1="${pad.top}" x2="${x}" y2="${pad.top + plotH}" stroke="rgba(148,163,184,0.08)" />
      <text x="${x}" y="${height - 12}" text-anchor="middle" fill="#94a3b8" font-size="10">#${tick}</text>
    `;
  });

  svg += `
    <path d="${buildPath('homePct')}" fill="none" stroke="#00ff87" stroke-width="2.4" stroke-linecap="round" />
    <path d="${buildPath('drawPct')}" fill="none" stroke="#94a3b8" stroke-width="2.0" stroke-linecap="round" stroke-dasharray="4 3" />
    <path d="${buildPath('awayPct')}" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" />
  `;

  const last = convergence[convergence.length - 1];
  if (last) {
    svg += `
      <circle cx="${toX(last.n)}" cy="${toY(last.homePct)}" r="4" fill="#00ff87" />
      <circle cx="${toX(last.n)}" cy="${toY(last.drawPct)}" r="3.5" fill="#94a3b8" />
      <circle cx="${toX(last.n)}" cy="${toY(last.awayPct)}" r="4" fill="#38bdf8" />
    `;
  }

  svg += `</svg>`;

  container.innerHTML = `
    <div class="chart-legend-row">
      <span><i class="dot dot-home"></i> ${homeTeam.shortName} Win (${last ? last.homePct.toFixed(1) : 0}%)</span>
      <span><i class="dot dot-draw"></i> Draw (${last ? last.drawPct.toFixed(1) : 0}%)</span>
      <span><i class="dot dot-away"></i> ${awayTeam.shortName} Win (${last ? last.awayPct.toFixed(1) : 0}%)</span>
    </div>
    ${svg}
  `;
}
