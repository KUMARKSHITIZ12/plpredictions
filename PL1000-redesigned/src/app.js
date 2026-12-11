import { PREMIER_LEAGUE_TEAMS, FEATURED_FIXTURES } from './data/teams.js';
import { DEFAULT_SIMULATIONS, runMatchSimulations } from './engine/simulator.js';
import {
  createClubCrestSVG,
  renderConvergenceChart,
  renderGoalDistributionChart,
  renderScoreMatrix,
} from './ui/charts.js';

const state = {
  homeId: 'arsenal',
  awayId: 'man-city',
  tacticsOpen: false,
  options: {
    homeAdvantage: 1.14,
    formWeight: 1.0,
    chaosFactor: 0,
    homeAttackMod: 0,
    homeDefenseMod: 0,
    awayAttackMod: 0,
    awayDefenseMod: 0,
  },
  animationFrame: null,
};

const els = {
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeIcon: document.getElementById('theme-icon'),
  themeLabel: document.getElementById('theme-label'),
  featuredFixtures: document.getElementById('featured-fixtures'),
  randomMatchBtn: document.getElementById('random-match-btn'),
  homeSelect: document.getElementById('home-select'),
  awaySelect: document.getElementById('away-select'),
  homePanel: document.getElementById('home-panel'),
  awayPanel: document.getElementById('away-panel'),
  homeCrest: document.getElementById('home-crest'),
  awayCrest: document.getElementById('away-crest'),
  homeStadium: document.getElementById('home-stadium'),
  awayStadium: document.getElementById('away-stadium'),
  homeForm: document.getElementById('home-form'),
  awayForm: document.getElementById('away-form'),
  homeRatings: document.getElementById('home-ratings'),
  awayRatings: document.getElementById('away-ratings'),
  xgHomeVal: document.getElementById('xg-home-val'),
  xgAwayVal: document.getElementById('xg-away-val'),
  runSimBtn: document.getElementById('run-sim-btn'),
  swapBtn: document.getElementById('swap-teams-btn'),
  toggleTacticsBtn: document.getElementById('toggle-tactics-btn'),
  resetTacticsBtn: document.getElementById('reset-tactics-btn'),
  tacticsHeader: document.getElementById('tactics-header'),
  tacticsBody: document.getElementById('tactics-body'),
  tacticsSummary: document.getElementById('tactics-summary'),
  simCounter: document.getElementById('sim-counter'),
  statusText: document.getElementById('status-text'),
  verdictText: document.getElementById('verdict-text'),
  mostLikelyBadge: document.getElementById('most-likely-badge'),
  barHome: document.getElementById('bar-home'),
  barDraw: document.getElementById('bar-draw'),
  barAway: document.getElementById('bar-away'),
  labelHomeWin: document.getElementById('label-home-win'),
  labelAwayWin: document.getElementById('label-away-win'),
  pctHomeWin: document.getElementById('pct-home-win'),
  pctDraw: document.getElementById('pct-draw'),
  pctAwayWin: document.getElementById('pct-away-win'),
  cntHomeWin: document.getElementById('cnt-home-win'),
  cntDraw: document.getElementById('cnt-draw'),
  cntAwayWin: document.getElementById('cnt-away-win'),
  scoreMatrixContainer: document.getElementById('score-matrix-container'),
  topScorelines: document.getElementById('top-scorelines'),
  marketsGrid: document.getElementById('markets-grid'),
  goalDistChart: document.getElementById('goal-dist-chart'),
  convergenceChart: document.getElementById('convergence-chart'),
  notableMatches: document.getElementById('notable-matches'),
  sampleRuns: document.getElementById('sample-runs'),
};

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('pl1000-theme', theme);
  if (els.themeIcon && els.themeLabel) {
    const isDark = theme === 'dark';
    els.themeIcon.textContent = isDark ? '☀️' : '🌙';
    els.themeLabel.textContent = isDark ? 'Light' : 'Dark';
  }
}

function initTheme() {
  const saved = localStorage.getItem('pl1000-theme') || 'dark';
  applyTheme(saved);
}

function getTeam(id) {
  return PREMIER_LEAGUE_TEAMS.find((t) => t.id === id) || PREMIER_LEAGUE_TEAMS[0];
}

function populateTeamSelects() {
  const optionsHtml = PREMIER_LEAGUE_TEAMS.map(
    (team) => `<option value="${team.id}">${team.name}</option>`
  ).join('');
  els.homeSelect.innerHTML = optionsHtml;
  els.awaySelect.innerHTML = optionsHtml;
  els.homeSelect.value = state.homeId;
  els.awaySelect.value = state.awayId;
}

function renderFeaturedFixtures() {
  els.featuredFixtures.innerHTML = FEATURED_FIXTURES.map((f, idx) => {
    const active = f.homeId === state.homeId && f.awayId === state.awayId;
    const home = getTeam(f.homeId);
    const away = getTeam(f.awayId);
    return `
      <button class="fixture-chip ${active ? 'active' : ''}" data-idx="${idx}" type="button">
        ${home.shortName} vs ${away.shortName} &middot; ${f.label}
      </button>
    `;
  }).join('');

  els.featuredFixtures.querySelectorAll('.fixture-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fixture = FEATURED_FIXTURES[Number(btn.dataset.idx)];
      state.homeId = fixture.homeId;
      state.awayId = fixture.awayId;
      els.homeSelect.value = state.homeId;
      els.awaySelect.value = state.awayId;
      executeSimulation(true);
    });
  });
}

function renderTeamPanel(team, side) {
  const isHome = side === 'home';
  const panel = isHome ? els.homePanel : els.awayPanel;
  const crestEl = isHome ? els.homeCrest : els.awayCrest;
  const stadiumEl = isHome ? els.homeStadium : els.awayStadium;
  const formEl = isHome ? els.homeForm : els.awayForm;
  const ratingsEl = isHome ? els.homeRatings : els.awayRatings;

  panel.style.setProperty('--team-color', team.primaryColor);
  crestEl.innerHTML = createClubCrestSVG(team, 44);
  stadiumEl.textContent = isHome ? team.stadium : `Away (${team.shortName})`;

  formEl.innerHTML = team.form
    .map((r) => `<span class="form-pill form-${r}">${r}</span>`)
    .join('');

  const atkMod = isHome ? state.options.homeAttackMod : state.options.awayAttackMod;
  const defMod = isHome ? state.options.homeDefenseMod : state.options.awayDefenseMod;

  ratingsEl.innerHTML = `
    <div class="rating-box"><span>ATK</span><strong>${team.attack + atkMod}</strong></div>
    <div class="rating-box"><span>MID</span><strong>${team.midfield}</strong></div>
    <div class="rating-box"><span>DEF</span><strong>${team.defense + defMod}</strong></div>
    <div class="rating-box"><span>xG/90</span><strong>${team.xgFor.toFixed(2)}</strong></div>
  `;
}

function updateTacticsUI() {
  const o = state.options;
  document.getElementById('val-home-adv').textContent = `+${Math.round((o.homeAdvantage - 1) * 100)}%`;
  document.getElementById('val-form-weight').textContent = `${Math.round(o.formWeight * 100)}%`;
  document.getElementById('val-chaos').textContent =
    o.chaosFactor === 0 ? 'Standard' : o.chaosFactor <= 0.12 ? 'Elevated' : 'High';
  document.getElementById('val-h-atk').textContent = `${o.homeAttackMod >= 0 ? '+' : ''}${o.homeAttackMod}`;
  document.getElementById('val-h-def').textContent = `${o.homeDefenseMod >= 0 ? '+' : ''}${o.homeDefenseMod}`;
  document.getElementById('val-a-atk').textContent = `${o.awayAttackMod >= 0 ? '+' : ''}${o.awayAttackMod}`;
  document.getElementById('val-a-def').textContent = `${o.awayDefenseMod >= 0 ? '+' : ''}${o.awayDefenseMod}`;

  const customized =
    o.homeAdvantage !== 1.14 ||
    o.formWeight !== 1.0 ||
    o.chaosFactor !== 0 ||
    o.homeAttackMod !== 0 ||
    o.homeDefenseMod !== 0 ||
    o.awayAttackMod !== 0 ||
    o.awayDefenseMod !== 0;

  els.tacticsSummary.textContent = customized
    ? 'Custom scenario active'
    : 'Default Premier League calibration';
  els.tacticsSummary.style.color = customized ? 'var(--accent-home)' : 'var(--text-muted)';
}

function formatVerdict(homeTeam, awayTeam, probs) {
  const diff = probs.homeWin - probs.awayWin;
  if (Math.abs(diff) < 4) {
    return `Too close to call: ${homeTeam.name} vs ${awayTeam.name} projects as a tight contest`;
  }
  if (diff > 22) {
    return `${homeTeam.name} strongly favored to win at ${homeTeam.stadium}`;
  }
  if (diff > 0) {
    return `${homeTeam.name} hold the edge at ${homeTeam.stadium}`;
  }
  if (diff < -22) {
    return `${awayTeam.name} strongly favored away from home`;
  }
  return `${awayTeam.name} hold a slight away edge over ${homeTeam.name}`;
}

function renderResults(result, homeTeam, awayTeam) {
  const { probabilities: p, counts, averages, model, topScorelines, scoreMatrix, goalHistograms, convergence, notableMatches } = result;

  els.xgHomeVal.textContent = model.lambdaHome.toFixed(2);
  els.xgAwayVal.textContent = model.lambdaAway.toFixed(2);

  els.verdictText.textContent = formatVerdict(homeTeam, awayTeam, p);
  const topScore = topScorelines[0];
  els.mostLikelyBadge.textContent = topScore
    ? `Most Likely: ${topScore.score} (${topScore.pct.toFixed(1)}%)`
    : 'Most Likely: 1-1';

  els.barHome.style.width = `${p.homeWin}%`;
  els.barDraw.style.width = `${p.draw}%`;
  els.barAway.style.width = `${p.awayWin}%`;

  els.labelHomeWin.textContent = `${homeTeam.name} Win`;
  els.labelAwayWin.textContent = `${awayTeam.name} Win`;

  els.pctHomeWin.textContent = `${p.homeWin.toFixed(1)}%`;
  els.pctDraw.textContent = `${p.draw.toFixed(1)}%`;
  els.pctAwayWin.textContent = `${p.awayWin.toFixed(1)}%`;

  els.cntHomeWin.textContent = `${counts.homeWins.toLocaleString()} of 1,000 simulations`;
  els.cntDraw.textContent = `${counts.draws.toLocaleString()} of 1,000 simulations`;
  els.cntAwayWin.textContent = `${counts.awayWins.toLocaleString()} of 1,000 simulations`;

  renderScoreMatrix(els.scoreMatrixContainer, scoreMatrix, homeTeam, awayTeam);
  renderGoalDistributionChart(els.goalDistChart, goalHistograms, homeTeam, awayTeam);
  renderConvergenceChart(els.convergenceChart, convergence, homeTeam, awayTeam);

  els.topScorelines.innerHTML = topScorelines.slice(0, 6).map((item, idx) => {
    const tag =
      item.outcome === 'home'
        ? `${homeTeam.shortName} Win`
        : item.outcome === 'draw'
        ? 'Draw'
        : `${awayTeam.shortName} Win`;
    return `
      <div class="score-row">
        <div class="score-row-left">
          <span class="score-badge">${item.score}</span>
          <span style="font-size:0.78rem; color:var(--text-secondary);">#${idx + 1} &middot; ${tag}</span>
        </div>
        <div class="score-row-right">
          <strong>${item.pct.toFixed(1)}%</strong>
          <span>${item.count} runs</span>
        </div>
      </div>
    `;
  }).join('');

  const marketItems = [
    { label: 'Over 2.5 Goals', value: `${p.over25.toFixed(1)}%`, pct: p.over25 },
    { label: 'Both Teams to Score (BTTS)', value: `${p.btts.toFixed(1)}%`, pct: p.btts },
    { label: 'Over 1.5 Goals', value: `${p.over15.toFixed(1)}%`, pct: p.over15 },
    { label: 'Over 3.5 Goals', value: `${p.over35.toFixed(1)}%`, pct: p.over35 },
    { label: `${homeTeam.shortName} Clean Sheet`, value: `${p.homeCleanSheet.toFixed(1)}%`, pct: p.homeCleanSheet },
    { label: `${awayTeam.shortName} Clean Sheet`, value: `${p.awayCleanSheet.toFixed(1)}%`, pct: p.awayCleanSheet },
    { label: `${homeTeam.shortName} or Draw (1X)`, value: `${(p.homeWin + p.draw).toFixed(1)}%`, pct: p.homeWin + p.draw },
    { label: 'Avg Goals / Match', value: averages.totalGoals.toFixed(2), pct: Math.min(100, (averages.totalGoals / 4.5) * 100) },
  ];

  els.marketsGrid.innerHTML = marketItems
    .map(
      (m) => `
      <div class="market-item">
        <div class="market-top">
          <span>${m.label}</span>
          <strong>${m.value}</strong>
        </div>
        <div class="mini-bar"><div style="width:${m.pct.toFixed(1)}%"></div></div>
      </div>
    `
    )
    .join('');

  const formatNotable = (title, match) => {
    if (!match) {
      return `
        <div class="notable-card">
          <div class="notable-label">${title}</div>
          <div class="notable-score">&mdash;</div>
          <div class="notable-sim">Did not occur in 1,000 runs</div>
        </div>
      `;
    }
    return `
      <div class="notable-card">
        <div class="notable-label">${title}</div>
        <div class="notable-score tabular">${homeTeam.shortName} ${match.homeGoals} &ndash; ${match.awayGoals} ${awayTeam.shortName}</div>
        <div class="notable-sim">Occurred in Simulation #${match.sim}</div>
      </div>
    `;
  };

  els.notableMatches.innerHTML = [
    formatNotable(`Biggest ${homeTeam.shortName} Win`, notableMatches.biggestHomeWin),
    formatNotable('Highest-Scoring Thriller', notableMatches.highestScoring),
    formatNotable(`Biggest ${awayTeam.shortName} Win`, notableMatches.biggestAwayWin),
  ].join('');

  els.sampleRuns.innerHTML = notableMatches.sampleRuns
    .map((run) => {
      const outcomeLabel =
        run.homeGoals > run.awayGoals
          ? `${homeTeam.shortName} W`
          : run.homeGoals === run.awayGoals
          ? 'Draw'
          : `${awayTeam.shortName} W`;

      const eventText = run.events.length
        ? run.events
            .map((e) => `${e.minute}' ${e.team === 'home' ? homeTeam.shortName : awayTeam.shortName}`)
            .join(', ')
        : 'Goalless stalemate';

      return `
        <div class="sample-run-card">
          <div class="sample-run-top">
            <span>Sim #${run.sim}</span>
            <span>${outcomeLabel}</span>
          </div>
          <div class="sample-run-score tabular">${homeTeam.shortName} ${run.homeGoals} &ndash; ${run.awayGoals} ${awayTeam.shortName}</div>
          <div class="sample-run-events">${eventText}</div>
        </div>
      `;
    })
    .join('');
}

function animateSimCounter(target = DEFAULT_SIMULATIONS) {
  if (state.animationFrame) cancelAnimationFrame(state.animationFrame);
  const start = performance.now();
  const duration = 380;

  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    els.simCounter.textContent = `${current.toLocaleString()} / 1,000 sims`;
    if (progress < 1) {
      state.animationFrame = requestAnimationFrame(step);
    } else {
      els.simCounter.textContent = `1,000 / 1,000 completed`;
    }
  };
  state.animationFrame = requestAnimationFrame(step);
}

function triggerButtonAnimation() {
  els.runSimBtn.classList.remove('is-running');
  void els.runSimBtn.offsetWidth;
  els.runSimBtn.classList.add('is-running');
}

function executeSimulation(animate = true) {
  const homeTeam = getTeam(state.homeId);
  const awayTeam = getTeam(state.awayId);

  renderFeaturedFixtures();
  renderTeamPanel(homeTeam, 'home');
  renderTeamPanel(awayTeam, 'away');
  updateTacticsUI();

  const t0 = performance.now();
  const result = runMatchSimulations(homeTeam, awayTeam, state.options, DEFAULT_SIMULATIONS);
  const elapsedMs = Math.max(1, Math.round(performance.now() - t0));

  renderResults(result, homeTeam, awayTeam);
  els.statusText.textContent = `1,000 simulations completed in ${elapsedMs}ms`;
  if (animate) {
    triggerButtonAnimation();
    animateSimCounter(DEFAULT_SIMULATIONS);
  }
}

function wireEvents() {
  if (els.themeToggleBtn) {
    els.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  els.homeSelect.addEventListener('change', (e) => {
    if (e.target.value === state.awayId) {
      state.awayId = state.homeId;
      els.awaySelect.value = state.awayId;
    }
    state.homeId = e.target.value;
    executeSimulation(true);
  });

  els.awaySelect.addEventListener('change', (e) => {
    if (e.target.value === state.homeId) {
      state.homeId = state.awayId;
      els.homeSelect.value = state.homeId;
    }
    state.awayId = e.target.value;
    executeSimulation(true);
  });

  els.swapBtn.addEventListener('click', () => {
    const prevHome = state.homeId;
    state.homeId = state.awayId;
    state.awayId = prevHome;
    els.homeSelect.value = state.homeId;
    els.awaySelect.value = state.awayId;
    executeSimulation(true);
  });

  els.runSimBtn.addEventListener('click', () => {
    executeSimulation(true);
  });

  els.randomMatchBtn.addEventListener('click', () => {
    const i = Math.floor(Math.random() * PREMIER_LEAGUE_TEAMS.length);
    let j = Math.floor(Math.random() * PREMIER_LEAGUE_TEAMS.length);
    if (j === i) j = (i + 1) % PREMIER_LEAGUE_TEAMS.length;
    state.homeId = PREMIER_LEAGUE_TEAMS[i].id;
    state.awayId = PREMIER_LEAGUE_TEAMS[j].id;
    els.homeSelect.value = state.homeId;
    els.awaySelect.value = state.awayId;
    executeSimulation(true);
  });

  const toggleDrawer = () => {
    state.tacticsOpen = !state.tacticsOpen;
    els.tacticsBody.classList.toggle('hidden', !state.tacticsOpen);
  };

  els.toggleTacticsBtn.addEventListener('click', toggleDrawer);
  els.tacticsHeader.addEventListener('click', (e) => {
    if (e.target === els.resetTacticsBtn) return;
    toggleDrawer();
  });

  const sliderBindings = [
    ['mod-home-adv', 'homeAdvantage', parseFloat],
    ['mod-form-weight', 'formWeight', parseFloat],
    ['mod-chaos', 'chaosFactor', parseFloat],
    ['mod-h-atk', 'homeAttackMod', (v) => parseInt(v, 10)],
    ['mod-h-def', 'homeDefenseMod', (v) => parseInt(v, 10)],
    ['mod-a-atk', 'awayAttackMod', (v) => parseInt(v, 10)],
    ['mod-a-def', 'awayDefenseMod', (v) => parseInt(v, 10)],
  ];

  sliderBindings.forEach(([id, key, parser]) => {
    document.getElementById(id).addEventListener('input', (e) => {
      state.options[key] = parser(e.target.value);
      executeSimulation(false);
    });
  });

  els.resetTacticsBtn.addEventListener('click', () => {
    state.options = {
      homeAdvantage: 1.14,
      formWeight: 1.0,
      chaosFactor: 0,
      homeAttackMod: 0,
      homeDefenseMod: 0,
      awayAttackMod: 0,
      awayDefenseMod: 0,
    };
    document.getElementById('mod-home-adv').value = '1.14';
    document.getElementById('mod-form-weight').value = '1.0';
    document.getElementById('mod-chaos').value = '0';
    document.getElementById('mod-h-atk').value = '0';
    document.getElementById('mod-h-def').value = '0';
    document.getElementById('mod-a-atk').value = '0';
    document.getElementById('mod-a-def').value = '0';
    executeSimulation(true);
  });
}

// Initialize app
initTheme();
populateTeamSelects();
wireEvents();
executeSimulation(true);