/**
 * PL1000 Widgets: Predicted Player of the Match, Top Scorers, and 2026-27 Table
 */

const TEAM_KEY_PLAYERS = {
  arsenal: [
    { name: 'Declan Rice', pos: 'MID', note: '6 assists • Midfield engine', weight: 1.15 },
    { name: 'Kai Havertz', pos: 'FWD', note: '4 goals • Aerial & box threat', weight: 1.05 },
    { name: 'Bukayo Saka', pos: 'FWD', note: '3 goals • Right-wing creator', weight: 1.0 },
  ],
  'aston-villa': [
    { name: 'Nicolas Jackson', pos: 'FWD', note: '6 goals • Clinical runner', weight: 1.15 },
    { name: 'John McGinn', pos: 'MID', note: '4 assists • Box-to-box leader', weight: 1.0 },
    { name: 'Johan Manzambi', pos: 'MID', note: '4 assists • Creative spark', weight: 0.95 },
  ],
  bournemouth: [
    { name: 'Evanilson', pos: 'FWD', note: '6G, 5A • Complete focal point', weight: 1.2 },
    { name: 'Marcus Tavernier', pos: 'MID', note: '6 goals • Set-piece & counter threat', weight: 1.1 },
    { name: 'Justin Kluivert', pos: 'MID', note: '3 goals • Direct ball carrier', weight: 0.95 },
  ],
  brentford: [
    { name: 'Keane Lewis-Potter', pos: 'FWD', note: '4 goals • Wide forward', weight: 1.1 },
    { name: 'Kevin Schade', pos: 'FWD', note: '4 goals • Pace in transition', weight: 1.05 },
    { name: 'Igor Thiago', pos: 'FWD', note: '3 goals • Target striker', weight: 0.98 },
  ],
  brighton: [
    { name: 'Pascal Groß', pos: 'MID', note: '4G, 4A • Tempo controller', weight: 1.15 },
    { name: 'Bart Verbruggen', pos: 'GK', note: '9 clean sheets • League leader', weight: 1.05 },
    { name: 'Yasin Ayari', pos: 'MID', note: '3 goals • Progressive midfielder', weight: 0.95 },
  ],
  chelsea: [
    { name: 'João Pedro', pos: 'FWD', note: '5G, 3A • Link-up & finishing', weight: 1.15 },
    { name: 'Morgan Rogers', pos: 'MID', note: '5 goals • Ball-carrying threat', weight: 1.1 },
    { name: 'Cole Palmer', pos: 'MID', note: '3G, 3A • Big-game playmaker', weight: 1.05 },
  ],
  coventry: [
    { name: 'Jack Rudoni', pos: 'MID', note: '4G, 3A • Chief creator', weight: 1.2 },
    { name: 'Haji Wright', pos: 'FWD', note: 'Direct goal threat', weight: 1.0 },
    { name: 'Milan van Ewijk', pos: 'DEF', note: 'Overlapping wing-back', weight: 0.9 },
  ],
  'crystal-palace': [
    { name: 'Jean-Philippe Mateta', pos: 'FWD', note: '3 goals • Hold-up striker', weight: 1.1 },
    { name: 'Jørgen Strand Larsen', pos: 'FWD', note: '3 goals • Box presence', weight: 1.05 },
    { name: 'Daichi Kamada', pos: 'MID', note: '3 assists • Chance creator', weight: 0.95 },
  ],
  everton: [
    { name: 'Thierno Barry', pos: 'FWD', note: '7 goals • 44% of team goals', weight: 1.25 },
    { name: 'Kiernan Dewsbury-Hall', pos: 'MID', note: '4 goals • Late box runs', weight: 1.0 },
    { name: 'Jordan Pickford', pos: 'GK', note: 'Shot-stopping anchor', weight: 0.95 },
  ],
  fulham: [
    { name: 'Rodrigo Muniz', pos: 'FWD', note: '4 goals • Physical No. 9', weight: 1.15 },
    { name: 'Calvin Bassey', pos: 'DEF', note: '962 passes • Defensive rock', weight: 1.0 },
    { name: 'Antonee Robinson', pos: 'DEF', note: 'Left-flank overlaps', weight: 0.95 },
  ],
  hull: [
    { name: 'Oli McBurnie', pos: 'FWD', note: '6G, 3A • Aerial talisman', weight: 1.2 },
    { name: 'Mohamed Belloumi', pos: 'FWD', note: '4G, 3A • Electric winger', weight: 1.1 },
    { name: 'Konstantinos Tzolakis', pos: 'GK', note: '5 clean sheets • Key saves', weight: 0.95 },
  ],
  ipswich: [
    { name: 'Leif Davis', pos: 'DEF', note: '3 goals • Set-piece specialist', weight: 1.15 },
    { name: 'Julio Enciso', pos: 'MID', note: '3 assists • Creative spark', weight: 1.05 },
    { name: 'Emersonn', pos: 'FWD', note: '3 goals • Pressing forward', weight: 0.95 },
  ],
  leeds: [
    { name: 'Dominic Calvert-Lewin', pos: 'FWD', note: '8 goals • 2nd in Golden Boot', weight: 1.25 },
    { name: 'Noah Okafor', pos: 'FWD', note: '4 goals • Counter-attack speed', weight: 1.0 },
    { name: 'James Trafford', pos: 'GK', note: '5 clean sheets • Shot stopper', weight: 0.95 },
  ],
  liverpool: [
    { name: 'Alexander Isak', pos: 'FWD', note: '7 goals • Clinical finisher', weight: 1.2 },
    { name: 'Florian Wirtz', pos: 'MID', note: '3G, 5A • Creative hub', weight: 1.12 },
    { name: 'Bradley Barcola', pos: 'FWD', note: '4 assists • Wide threat', weight: 1.0 },
  ],
  'man-city': [
    { name: 'Erling Haaland', pos: 'FWD', note: '12 goals • Golden Boot leader', weight: 1.35 },
    { name: 'Rayan Cherki', pos: 'MID', note: '5 goals • Tight-space magic', weight: 1.05 },
    { name: 'Joško Gvardiol', pos: 'DEF', note: '4 assists • Attacking defender', weight: 0.95 },
  ],
  'man-utd': [
    { name: 'Bruno Fernandes', pos: 'MID', note: '5G, 4A • Captain & creator', weight: 1.2 },
    { name: 'Bryan Mbeumo', pos: 'FWD', note: '4 goals • Cutting inside', weight: 1.05 },
    { name: 'Matheus Cunha', pos: 'FWD', note: '3 goals • Ball carrier', weight: 0.95 },
  ],
  newcastle: [
    { name: 'Harvey Barnes', pos: 'FWD', note: '6 goals • Sharp finisher', weight: 1.2 },
    { name: 'Bruno Guimarães', pos: 'MID', note: 'Midfield controller', weight: 1.05 },
    { name: 'Anthony Gordon', pos: 'FWD', note: 'Relentless wide runner', weight: 0.95 },
  ],
  'nottm-forest': [
    { name: 'Morgan Gibbs-White', pos: 'MID', note: '3G, 4A • Playmaking core', weight: 1.2 },
    { name: 'Liam Delap', pos: 'FWD', note: '3 goals • Powerful runner', weight: 1.05 },
    { name: 'Xaver Schlager', pos: 'MID', note: '2 assists • Ball winner', weight: 0.9 },
  ],
  sunderland: [
    { name: 'Enzo Le Fée', pos: 'MID', note: '3 goals • Technical playmaker', weight: 1.15 },
    { name: 'Brian Brobbey', pos: 'FWD', note: '3 goals • Physical striker', weight: 1.1 },
    { name: 'Robin Roefs', pos: 'GK', note: '5 clean sheets • Last line', weight: 0.95 },
  ],
  tottenham: [
    { name: 'James Maddison', pos: 'MID', note: '3 goals • Chief creator', weight: 1.15 },
    { name: 'Mohammed Kudus', pos: 'FWD', note: '3 assists • 1v1 dribbler', weight: 1.1 },
    { name: 'Micky van de Ven', pos: 'DEF', note: 'Recovery pace & passing', weight: 0.95 },
  ],
};

const TOP_SCORERS = [
  { rank: 1, name: 'Erling Haaland', team: 'Man City', teamId: 'man-city', goals: 12, assists: 1 },
  { rank: 2, name: 'Dominic Calvert-Lewin', team: 'Leeds United', teamId: 'leeds', goals: 8, assists: 1 },
  { rank: 3, name: 'Alexander Isak', team: 'Liverpool', teamId: 'liverpool', goals: 7, assists: 2 },
  { rank: 3, name: 'Thierno Barry', team: 'Everton', teamId: 'everton', goals: 7, assists: 0 },
  { rank: 5, name: 'Evanilson', team: 'Bournemouth', teamId: 'bournemouth', goals: 6, assists: 5 },
  { rank: 5, name: 'Oli McBurnie', team: 'Hull City', teamId: 'hull', goals: 6, assists: 3 },
  { rank: 5, name: 'Nicolas Jackson', team: 'Aston Villa', teamId: 'aston-villa', goals: 6, assists: 1 },
  { rank: 5, name: 'Harvey Barnes', team: 'Newcastle', teamId: 'newcastle', goals: 6, assists: 1 },
  { rank: 5, name: 'Marcus Tavernier', team: 'Bournemouth', teamId: 'bournemouth', goals: 6, assists: 1 },
  { rank: 10, name: 'Bruno Fernandes', team: 'Man Utd', teamId: 'man-utd', goals: 5, assists: 4 },
];

const PL_TABLE = [
  { pos: 1, id: 'arsenal', name: 'Arsenal', p: 14, w: 9, d: 4, l: 1, gf: 21, ga: 11, gd: 10, pts: 31, form: ['W', 'W', 'D', 'D', 'D'] },
  { pos: 2, id: 'man-city', name: 'Manchester City', p: 14, w: 8, d: 3, l: 3, gf: 27, ga: 17, gd: 10, pts: 27, form: ['L', 'D', 'W', 'W', 'D'] },
  { pos: 3, id: 'liverpool', name: 'Liverpool', p: 14, w: 7, d: 4, l: 3, gf: 21, ga: 15, gd: 6, pts: 25, form: ['W', 'W', 'W', 'D', 'L'] },
  { pos: 4, id: 'brighton', name: 'Brighton & Hove Albion', p: 14, w: 7, d: 3, l: 4, gf: 26, ga: 10, gd: 16, pts: 24, form: ['W', 'L', 'L', 'D', 'D'] },
  { pos: 5, id: 'leeds', name: 'Leeds United', p: 14, w: 6, d: 5, l: 3, gf: 19, ga: 12, gd: 7, pts: 23, form: ['W', 'W', 'W', 'L', 'W'] },
  { pos: 6, id: 'brentford', name: 'Brentford', p: 14, w: 5, d: 7, l: 2, gf: 26, ga: 13, gd: 13, pts: 22, form: ['L', 'W', 'W', 'D', 'D'] },
  { pos: 7, id: 'chelsea', name: 'Chelsea', p: 14, w: 7, d: 1, l: 6, gf: 27, ga: 24, gd: 3, pts: 22, form: ['L', 'L', 'W', 'W', 'W'] },
  { pos: 8, id: 'bournemouth', name: 'AFC Bournemouth', p: 14, w: 6, d: 4, l: 4, gf: 20, ga: 17, gd: 3, pts: 22, form: ['W', 'W', 'W', 'D', 'L'] },
  { pos: 9, id: 'hull', name: 'Hull City', p: 14, w: 5, d: 6, l: 3, gf: 19, ga: 14, gd: 5, pts: 21, form: ['L', 'D', 'W', 'W', 'W'] },
  { pos: 10, id: 'tottenham', name: 'Tottenham Hotspur', p: 14, w: 5, d: 5, l: 4, gf: 16, ga: 13, gd: 3, pts: 20, form: ['L', 'W', 'W', 'W', 'D'] },
  { pos: 11, id: 'aston-villa', name: 'Aston Villa', p: 14, w: 4, d: 7, l: 3, gf: 21, ga: 23, gd: -2, pts: 19, form: ['D', 'D', 'D', 'D', 'W'] },
  { pos: 12, id: 'newcastle', name: 'Newcastle United', p: 14, w: 5, d: 4, l: 5, gf: 18, ga: 20, gd: -2, pts: 19, form: ['D', 'D', 'W', 'W', 'L'] },
  { pos: 13, id: 'everton', name: 'Everton', p: 14, w: 4, d: 6, l: 4, gf: 16, ga: 19, gd: -3, pts: 18, form: ['W', 'L', 'D', 'D', 'D'] },
  { pos: 14, id: 'coventry', name: 'Coventry City', p: 14, w: 5, d: 0, l: 9, gf: 16, ga: 27, gd: -11, pts: 15, form: ['L', 'W', 'L', 'W', 'L'] },
  { pos: 15, id: 'nottm-forest', name: 'Nottingham Forest', p: 14, w: 3, d: 5, l: 6, gf: 13, ga: 18, gd: -5, pts: 14, form: ['W', 'L', 'D', 'D', 'D'] },
  { pos: 16, id: 'fulham', name: 'Fulham', p: 14, w: 2, d: 7, l: 5, gf: 15, ga: 18, gd: -3, pts: 13, form: ['D', 'D', 'D', 'L', 'D'] },
  { pos: 17, id: 'ipswich', name: 'Ipswich Town', p: 14, w: 3, d: 3, l: 8, gf: 18, ga: 28, gd: -10, pts: 12, form: ['L', 'L', 'D', 'L', 'L'] },
  { pos: 18, id: 'sunderland', name: 'Sunderland', p: 14, w: 3, d: 3, l: 8, gf: 10, ga: 21, gd: -11, pts: 12, form: ['W', 'D', 'L', 'L', 'W'] },
  { pos: 19, id: 'man-utd', name: 'Manchester United', p: 14, w: 2, d: 5, l: 7, gf: 18, ga: 30, gd: -12, pts: 11, form: ['D', 'L', 'L', 'L', 'W'] },
  { pos: 20, id: 'crystal-palace', name: 'Crystal Palace', p: 14, w: 2, d: 2, l: 10, gf: 18, ga: 35, gd: -17, pts: 8, form: ['L', 'L', 'L', 'L', 'D'] },
];

function injectStyles() {
  if (document.getElementById('pl-widgets-style')) return;
  const style = document.createElement('style');
  style.id = 'pl-widgets-style';
  style.textContent = `
    .motm-hero {
      display: flex; align-items: center; justify-content: space-between; gap: 14px;
      padding: 16px; border-radius: 14px; margin-bottom: 14px;
      background: linear-gradient(135deg, rgba(0, 229, 160, 0.14), rgba(50, 197, 255, 0.08));
      border: 1px solid rgba(0, 229, 160, 0.35);
    }
    .motm-badge {
      display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.06em;
      text-transform: uppercase; color: #00E5A0; margin-bottom: 4px;
    }
    .motm-name { font-size: 20px; font-weight: 800; line-height: 1.2; }
    .motm-sub { font-size: 12.5px; opacity: 0.78; margin-top: 3px; }
    .motm-rating-box {
      text-align: center; min-width: 72px; padding: 8px 10px; border-radius: 12px;
      background: rgba(8, 13, 24, 0.55); border: 1px solid rgba(255, 255, 255, 0.1);
    }
    html[data-theme="light"] .motm-rating-box { background: rgba(255, 255, 255, 0.85); border-color: rgba(15, 23, 42, 0.12); }
    .motm-rating { font-size: 22px; font-weight: 800; color: #00E5A0; line-height: 1.1; }
    .motm-rating-lbl { font-size: 10px; text-transform: uppercase; opacity: 0.7; margin-top: 2px; }

    .motm-list, .scorers-list { display: flex; flex-direction: column; gap: 8px; }
    .motm-row, .scorer-row {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 12px; border-radius: 10px;
      background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.07);
    }
    html[data-theme="light"] .motm-row, html[data-theme="light"] .scorer-row {
      background: rgba(15, 23, 42, 0.03); border-color: rgba(15, 23, 42, 0.08);
    }
    .scorer-row.is-active { border-color: rgba(50, 197, 255, 0.5); background: rgba(50, 197, 255, 0.08); }
    .row-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .rank-pill {
      width: 24px; height: 24px; border-radius: 7px; display: grid; place-items: center;
      font-size: 12px; font-weight: 700; background: rgba(255, 255, 255, 0.08); flex-shrink: 0;
    }
    .rank-pill.gold { background: rgba(250, 204, 21, 0.2); color: #FACC15; }
    html[data-theme="light"] .rank-pill { background: rgba(15, 23, 42, 0.08); }
    .player-title { font-weight: 700; font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .player-meta { font-size: 11.5px; opacity: 0.7; }
    .stat-pill {
      font-weight: 800; font-size: 13px; padding: 4px 10px; border-radius: 999px;
      background: rgba(0, 229, 160, 0.14); color: #00E5A0; white-space: nowrap;
    }
    .stat-pill.cyan { background: rgba(50, 197, 255, 0.15); color: #32C5FF; }
    html[data-theme="light"] .stat-pill { color: #047857; background: rgba(4, 120, 87, 0.12); }
    html[data-theme="light"] .stat-pill.cyan { color: #0369A1; background: rgba(3, 105, 161, 0.12); }

    .pl-table-wrap { overflow-x: auto; }
    .pl-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .pl-table th {
      text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em;
      opacity: 0.65; padding: 10px 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .pl-table td { padding: 9px 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    html[data-theme="light"] .pl-table th { border-bottom-color: rgba(15, 23, 42, 0.12); }
    html[data-theme="light"] .pl-table td { border-bottom-color: rgba(15, 23, 42, 0.06); }
    .pl-table th.num, .pl-table td.num { text-align: center; }
    .pl-table tr.is-home { background: rgba(0, 229, 160, 0.12); }
    .pl-table tr.is-away { background: rgba(50, 197, 255, 0.12); }
    .pos-cell { font-weight: 700; position: relative; padding-left: 12px !important; }
    .pos-cell::before {
      content: ''; position: absolute; left: 0; top: 5px; bottom: 5px; width: 3px; border-radius: 3px;
    }
    .zone-ucl .pos-cell::before { background: #00E5A0; }
    .zone-uel .pos-cell::before { background: #32C5FF; }
    .zone-rel .pos-cell::before { background: #EF4444; }
    .team-tag {
      font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 999px; margin-left: 6px;
      text-transform: uppercase;
    }
    .tag-home { background: rgba(0, 229, 160, 0.2); color: #00E5A0; }
    .tag-away { background: rgba(50, 197, 255, 0.2); color: #32C5FF; }
    html[data-theme="light"] .tag-home { color: #047857; }
    html[data-theme="light"] .tag-away { color: #0369A1; }
    .mini-form { display: inline-flex; gap: 4px; }
    .mf-dot {
      width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center;
      font-size: 10px; font-weight: 800; color: #fff;
    }
    .mf-W { background: #10B981; }
    .mf-D { background: #64748B; }
    .mf-L { background: #EF4444; }
    .table-legend {
      display: flex; flex-wrap: wrap; gap: 14px; margin-top: 12px; font-size: 11.5px; opacity: 0.78;
    }
    .legend-item { display: inline-flex; align-items: center; gap: 6px; }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; }
  `;
  document.head.appendChild(style);
}

function getSelectedIds() {
  const homeEl = document.getElementById('home-select');
  const awayEl = document.getElementById('away-select');
  return {
    homeId: homeEl?.value || 'arsenal',
    awayId: awayEl?.value || 'man-city',
    homeName: homeEl?.options?.[homeEl.selectedIndex]?.text || 'Home',
    awayName: awayEl?.options?.[awayEl.selectedIndex]?.text || 'Away',
  };
}

function renderMOTM() {
  const container = document.getElementById('motm-container');
  if (!container) return;

  const { homeId, awayId, homeName, awayName } = getSelectedIds();
  const homeWinPct = parseFloat(document.getElementById('pct-home-win')?.textContent) || 40;
  const awayWinPct = parseFloat(document.getElementById('pct-away-win')?.textContent) || 35;
  const homeXg = parseFloat(document.getElementById('xg-home-val')?.textContent) || 1.5;
  const awayXg = parseFloat(document.getElementById('xg-away-val')?.textContent) || 1.3;

  const homePlayers = (TEAM_KEY_PLAYERS[homeId] || []).map((p, i) => ({
    ...p,
    team: homeName,
    side: 'HOME',
    score: (homeWinPct * 0.65 + homeXg * 18) * p.weight * (1 - i * 0.14),
  }));
  const awayPlayers = (TEAM_KEY_PLAYERS[awayId] || []).map((p, i) => ({
    ...p,
    team: awayName,
    side: 'AWAY',
    score: (awayWinPct * 0.65 + awayXg * 18) * p.weight * (1 - i * 0.14),
  }));

  const combined = [...homePlayers, ...awayPlayers].sort((a, b) => b.score - a.score).slice(0, 4);
  const totalScore = combined.reduce((sum, p) => sum + p.score, 0) || 1;
  const top = combined[0];
  if (!top) return;

  const topChance = ((top.score / totalScore) * 100).toFixed(1);
  const topRating = Math.min(9.4, 7.6 + (top.score / totalScore) * 3.1).toFixed(1);

  container.innerHTML = `
    <div class="motm-hero">
      <div>
        <span class="motm-badge">★ Projected Player of the Match</span>
        <div class="motm-name">${top.name}</div>
        <div class="motm-sub">${top.team} • ${top.pos} • ${top.note}</div>
      </div>
      <div class="motm-rating-box tabular">
        <div class="motm-rating">${topRating}</div>
        <div class="motm-rating-lbl">Est. Rating</div>
      </div>
    </div>
    <div class="motm-list tabular">
      ${combined
        .map((p, idx) => {
          const pct = ((p.score / totalScore) * 100).toFixed(1);
          return `
            <div class="motm-row">
              <div class="row-left">
                <span class="rank-pill ${idx === 0 ? 'gold' : ''}">${idx + 1}</span>
                <div>
                  <div class="player-title">${p.name} <span class="player-meta">(${p.pos})</span></div>
                  <div class="player-meta">${p.team} •${p.note}</div>
                </div>
              </div>
              <span class="stat-pill ${p.side === 'AWAY' ? 'cyan' : ''}">${pct}%</span>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderTopScorers() {
  const container = document.getElementById('top-scorers-container');
  if (!container) return;

  const { homeId, awayId } = getSelectedIds();
  container.innerHTML = `
    <div class="scorers-list tabular">
      ${TOP_SCORERS.slice(0, 6)
        .map((p) => {
          const isActive = p.teamId === homeId || p.teamId === awayId;
          return `
            <div class="scorer-row ${isActive ? 'is-active' : ''}">
              <div class="row-left">
                <span class="rank-pill ${p.rank === 1 ? 'gold' : ''}">${p.rank}</span>
                <div>
                  <div class="player-title">${p.name}</div>
                  <div class="player-meta">${p.team} •${p.assists} assists</div>
                </div>
              </div>
              <span class="stat-pill">${p.goals} Goals</span>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderPLTable() {
  const container = document.getElementById('pl-table-container');
  if (!container) return;

  const { homeId, awayId } = getSelectedIds();
  const rows = PL_TABLE.map((t) => {
    const zoneClass = t.pos <= 4 ? 'zone-ucl' : t.pos === 5 ? 'zone-uel' : t.pos >= 18 ? 'zone-rel' : '';
    const matchClass = t.id === homeId ? 'is-home' : t.id === awayId ? 'is-away' : '';
    const tag =
      t.id === homeId
        ? '<span class="team-tag tag-home">Home</span>'
        : t.id === awayId
        ? '<span class="team-tag tag-away">Away</span>'
        : '';
    const gdText = t.gd > 0 ? `+${t.gd}` : `${t.gd}`;
    const formHtml = t.form.map((r) => `<span class="mf-dot mf-${r}">${r}</span>`).join('');

    return `
      <tr class="${zoneClass} ${matchClass}">
        <td class="pos-cell">${t.pos}</td>
        <td><strong>${t.name}</strong>${tag}</td>
        <td class="num">${t.p}</td>
        <td class="num">${t.w}</td>
        <td class="num">${t.d}</td>
        <td class="num">${t.l}</td>
        <td class="num">${t.gf}</td>
        <td class="num">${t.ga}</td>
        <td class="num">${gdText}</td>
        <td class="num"><strong>${t.pts}</strong></td>
        <td class="num"><div class="mini-form">${formHtml}</div></td>
      </tr>
    `;
  }).join('');

  container.innerHTML = `
    <div class="pl-table-wrap tabular">
      <table class="pl-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Club</th>
            <th class="num">P</th>
            <th class="num">W</th>
            <th class="num">D</th>
            <th class="num">L</th>
            <th class="num">GF</th>
            <th class="num">GA</th>
            <th class="num">GD</th>
            <th class="num">Pts</th>
            <th class="num">Last 5</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="table-legend">
      <span class="legend-item"><span class="legend-dot" style="background:#00E5A0"></span>Champions League (1–4)</span>
      <span class="legend-item"><span class="legend-dot" style="background:#32C5FF"></span>Europa League (5)</span>
      <span class="legend-item"><span class="legend-dot" style="background:#EF4444"></span>Relegation (18–20)</span>
    </div>
  `;
}

function updateAllWidgets() {
  renderMOTM();
  renderTopScorers();
  renderPLTable();
}

function initWidgets() {
  injectStyles();
  setTimeout(updateAllWidgets, 150);

  ['home-select', 'away-select'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => setTimeout(updateAllWidgets, 60));
  });

  const verdictEl = document.getElementById('pct-home-win');
  if (verdictEl) {
    new MutationObserver(() => updateAllWidgets()).observe(verdictEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWidgets);
} else {
  initWidgets();
}
