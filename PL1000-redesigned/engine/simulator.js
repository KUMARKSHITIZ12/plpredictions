/**
 * 1,000-Match Monte Carlo Football Simulation Engine.
 *
 * Uses a Poisson goal-generation model calibrated with:
 * - Team Attack, Midfield, and Defense ratings
 * - Baseline xG For / xG Against relative to Premier League average (~1.48 goals/team)
 * - Recent 5-match form multiplier
 * - Configurable Home Advantage boost
 * - Optional Dixon-Coles low-score draw correlation adjustment
 */

const LEAGUE_AVG_GOALS = 1.48;
export const DEFAULT_SIMULATIONS = 1000;

/**
 * Converts a form array (e.g., ['W', 'D', 'W', 'L', 'W']) into a multiplier around 1.0.
 */
export function computeFormMultiplier(form = []) {
  if (!form.length) return 1.0;
  const pointsMap = { W: 3, D: 1, L: 0 };
  const weights = [0.12, 0.16, 0.20, 0.24, 0.28]; // Most recent match weighted highest
  let weightedPts = 0;
  let totalWeight = 0;

  form.forEach((res, idx) => {
    const w = weights[idx] ?? 0.2;
    weightedPts += (pointsMap[res] ?? 1) * w;
    totalWeight += w;
  });

  const avgPts = weightedPts / totalWeight; // 0.0 to 3.0 (neutral ~1.4)
  // Maps roughly from 0.91 (all losses) to 1.09 (all wins)
  return 0.91 + (avgPts / 3.0) * 0.18;
}

/**
 * Computes expected goals (lambda) for Home and Away sides before simulation.
 */
export function computeExpectedGoals(homeTeam, awayTeam, options = {}) {
  const {
    homeAdvantage = 1.14, // ~14% Premier League home attacking boost
    formWeight = 1.0,
    homeAttackMod = 0,
    homeDefenseMod = 0,
    awayAttackMod = 0,
    awayDefenseMod = 0,
    chaosFactor = 0, // 0 = standard, up to 0.25 adds per-match variance
  } = options;

  const hAtk = Math.max(45, Math.min(99, homeTeam.attack + homeAttackMod));
  const hMid = Math.max(45, Math.min(99, homeTeam.midfield));
  const hDef = Math.max(45, Math.min(99, homeTeam.defense + homeDefenseMod));

  const aAtk = Math.max(45, Math.min(99, awayTeam.attack + awayAttackMod));
  const aMid = Math.max(45, Math.min(99, awayTeam.midfield));
  const aDef = Math.max(45, Math.min(99, awayTeam.defense + awayDefenseMod));

  // Blend explicit xG stats with tactical ratings
  const hAttackStrength = ((homeTeam.xgFor / LEAGUE_AVG_GOALS) * 0.55) + ((hAtk / 78) * 0.45);
  const aDefenseWeakness = ((awayTeam.xgAgainst / LEAGUE_AVG_GOALS) * 0.55) + ((78 / aDef) * 0.45);

  const aAttackStrength = ((awayTeam.xgFor / LEAGUE_AVG_GOALS) * 0.55) + ((aAtk / 78) * 0.45);
  const hDefenseWeakness = ((homeTeam.xgAgainst / LEAGUE_AVG_GOALS) * 0.55) + ((78 / hDef) * 0.45);

  // Midfield control nudge (possession & chance creation)
  const midDiff = (hMid - aMid) * 0.0045;

  const rawHomeForm = computeFormMultiplier(homeTeam.form);
  const rawAwayForm = computeFormMultiplier(awayTeam.form);
  const homeFormMult = 1 + (rawHomeForm - 1) * formWeight;
  const awayFormMult = 1 + (rawAwayForm - 1) * formWeight;

  // Away side gets mild inverse of home advantage
  const awayPenalty = 1 / Math.sqrt(homeAdvantage);

  let lambdaHome = LEAGUE_AVG_GOALS * hAttackStrength * aDefenseWeakness * homeAdvantage * homeFormMult * (1 + midDiff);
  let lambdaAway = LEAGUE_AVG_GOALS * aAttackStrength * hDefenseWeakness * awayPenalty * awayFormMult * (1 - midDiff);

  // Clamp to realistic football boundaries
  lambdaHome = Math.max(0.28, Math.min(4.2, lambdaHome));
  lambdaAway = Math.max(0.22, Math.min(3.9, lambdaAway));

  return {
    lambdaHome,
    lambdaAway,
    chaosFactor,
    homeFormMult,
    awayFormMult,
  };
}

/**
 * Knuth algorithm for sampling from a Poisson(lambda) distribution.
 */
function samplePoisson(lambda, rng = Math.random) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k += 1;
    p *= rng();
  } while (p > L);
  return k - 1;
}

/**
 * Generates a realistic pair of match goals using Poisson sampling +
 * subtle match-day tempo/variance and Dixon-Coles low-score correlation.
 */
function simulateSingleMatch(lambdaHome, lambdaAway, chaosFactor, rng = Math.random) {
  // Match-day variance (weather, red card possibility, tactical surprise)
  const varianceScale = 0.08 + chaosFactor;
  const matchTempo = 1 + (rng() - 0.5) * varianceScale;
  const homeDay = lambdaHome * matchTempo * (1 + (rng() - 0.5) * varianceScale);
  const awayDay = lambdaAway * matchTempo * (1 + (rng() - 0.5) * varianceScale);

  let homeGoals = samplePoisson(Math.max(0.15, homeDay), rng);
  let awayGoals = samplePoisson(Math.max(0.15, awayDay), rng);

  // Mild Dixon-Coles adjustment: football slightly favors 0-0 / 1-1 draws over independent Poisson
  if (homeGoals === 1 && awayGoals === 0 && rng() < 0.035) {
    awayGoals = 1;
  } else if (homeGoals === 0 && awayGoals === 1 && rng() < 0.035) {
    homeGoals = 1;
  }

  // Generate minute markers for goals (purely illustrative for sample match timeline)
  const events = [];
  for (let i = 0; i < homeGoals; i++) {
    events.push({ team: 'home', minute: Math.floor(rng() * 93) + 1 });
  }
  for (let i = 0; i < awayGoals; i++) {
    events.push({ team: 'away', minute: Math.floor(rng() * 93) + 1 });
  }
  events.sort((a, b) => a.minute - b.minute);

  return { homeGoals, awayGoals, events };
}

/**
 * Runs N (default 1,000) Monte Carlo simulations and aggregates complete analytics.
 */
export function runMatchSimulations(homeTeam, awayTeam, options = {}, count = DEFAULT_SIMULATIONS) {
  const { lambdaHome, lambdaAway, chaosFactor } = computeExpectedGoals(homeTeam, awayTeam, options);

  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let totalHomeGoals = 0;
  let totalAwayGoals = 0;
  let bttsCount = 0;
  let over15 = 0;
  let over25 = 0;
  let over35 = 0;
  let homeCleanSheets = 0;
  let awayCleanSheets = 0;

  const scoreCounts = new Map();
  const homeGoalHist = Array(8).fill(0); // 0..6, 7+
  const awayGoalHist = Array(8).fill(0);
  const convergence = []; // Sampled every 25 sims + sim #1 and #1000
  const notableMatches = {
    biggestHomeWin: null,
    biggestAwayWin: null,
    highestScoring: null,
    sampleRuns: [],
  };

  for (let i = 1; i <= count; i++) {
    const { homeGoals, awayGoals, events } = simulateSingleMatch(lambdaHome, lambdaAway, chaosFactor);

    totalHomeGoals += homeGoals;
    totalAwayGoals += awayGoals;

    if (homeGoals > awayGoals) homeWins++;
    else if (homeGoals === awayGoals) draws++;
    else awayWins++;

    if (homeGoals > 0 && awayGoals > 0) bttsCount++;
    const totalGoals = homeGoals + awayGoals;
    if (totalGoals >= 2) over15++;
    if (totalGoals >= 3) over25++;
    if (totalGoals >= 4) over35++;
    if (awayGoals === 0) homeCleanSheets++;
    if (homeGoals === 0) awayCleanSheets++;

    homeGoalHist[Math.min(7, homeGoals)]++;
    awayGoalHist[Math.min(7, awayGoals)]++;

    const scoreKey = `${homeGoals}-${awayGoals}`;
    scoreCounts.set(scoreKey, (scoreCounts.get(scoreKey) || 0) + 1);

    // Track notable individual simulations
    const margin = homeGoals - awayGoals;
    if (
      margin > 0 &&
      (!notableMatches.biggestHomeWin ||
        margin > notableMatches.biggestHomeWin.margin ||
        (margin === notableMatches.biggestHomeWin.margin && totalGoals > notableMatches.biggestHomeWin.totalGoals))
    ) {
      notableMatches.biggestHomeWin = { sim: i, homeGoals, awayGoals, margin, totalGoals, events };
    }
    if (
      margin < 0 &&
      (!notableMatches.biggestAwayWin ||
        -margin > -notableMatches.biggestAwayWin.margin ||
        (-margin === -notableMatches.biggestAwayWin.margin && totalGoals > notableMatches.biggestAwayWin.totalGoals))
    ) {
      notableMatches.biggestAwayWin = { sim: i, homeGoals, awayGoals, margin, totalGoals, events };
    }
    if (!notableMatches.highestScoring || totalGoals > notableMatches.highestScoring.totalGoals) {
      notableMatches.highestScoring = { sim: i, homeGoals, awayGoals, margin, totalGoals, events };
    }
    if (i <= 12) {
      notableMatches.sampleRuns.push({ sim: i, homeGoals, awayGoals, events });
    }

    if (i === 1 || i % 25 === 0 || i === count) {
      convergence.push({
        n: i,
        homePct: (homeWins / i) * 100,
        drawPct: (draws / i) * 100,
        awayPct: (awayWins / i) * 100,
      });
    }
  }

  // Sort scorelines by frequency
  const topScorelines = Array.from(scoreCounts.entries())
    .map(([score, freq]) => {
      const [h, a] = score.split('-').map(Number);
      return {
        score,
        homeGoals: h,
        awayGoals: a,
        count: freq,
        pct: (freq / count) * 100,
        outcome: h > a ? 'home' : h === a ? 'draw' : 'away',
      };
    })
    .sort((x, y) => y.count - x.count);

  // Build 0..5 x 0..5 matrix
  const matrixSize = 6;
  const scoreMatrix = [];
  for (let h = 0; h < matrixSize; h++) {
    const row = [];
    for (let a = 0; a < matrixSize; a++) {
      const freq = scoreCounts.get(`${h}-${a}`) || 0;
      row.push({
        homeGoals: h,
        awayGoals: a,
        count: freq,
        pct: (freq / count) * 100,
      });
    }
    scoreMatrix.push(row);
  }

  return {
    simulations: count,
    model: {
      lambdaHome,
      lambdaAway,
    },
    counts: {
      homeWins,
      draws,
      awayWins,
    },
    probabilities: {
      homeWin: (homeWins / count) * 100,
      draw: (draws / count) * 100,
      awayWin: (awayWins / count) * 100,
      btts: (bttsCount / count) * 100,
      over15: (over15 / count) * 100,
      over25: (over25 / count) * 100,
      over35: (over35 / count) * 100,
      homeCleanSheet: (homeCleanSheets / count) * 100,
      awayCleanSheet: (awayCleanSheets / count) * 100,
    },
    averages: {
      homeGoals: totalHomeGoals / count,
      awayGoals: totalAwayGoals / count,
      totalGoals: (totalHomeGoals + totalAwayGoals) / count,
    },
    topScorelines,
    scoreMatrix,
    goalHistograms: {
      home: homeGoalHist.map((c) => (c / count) * 100),
      away: awayGoalHist.map((c) => (c / count) * 100),
    },
    convergence,
    notableMatches,
  };
}
