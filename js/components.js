/**
 * UI Components — renders each page section
 */
import DataLoader from './data.js';

const MONTHS = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return { day: d.getDate(), month: MONTHS[d.getMonth()] };
}

function statusBadge(m) {
  if (m.brazilScore === null) return '<span class="status-badge upcoming">Em Breve</span>';
  if (m.brazilScore > m.opponentScore) return '<span class="status-badge win">V</span>';
  if (m.brazilScore < m.opponentScore) return '<span class="status-badge loss">D</span>';
  return '<span class="status-badge draw">E</span>';
}

function scoreClass(m) {
  if (m.brazilScore === null) return '';
  if (m.brazilScore > m.opponentScore) return '';
  if (m.brazilScore < m.opponentScore) return 'loss';
  return 'draw';
}

/** Helper: convert 2026-01-01 to dd/mm */
function fmtDM(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

/* ========== HOME PAGE ========== */
export async function renderHome() {
  const [tournaments, matches] = await Promise.all([
    DataLoader.getWorldCups(),
    DataLoader.getMatches()
  ]);
  const stats = computeStats(tournaments);
  const liveTournament = tournaments.find(t => t.isLive);

  return `
    <section class="hero">
      <h1>🇧🇷 <span>Seleção</span> Brasileira</h1>
      <p>A história da maior seleção de futebol do mundo</p>
      <div class="stars">🏆🏆🏆🏆🏆</div>
    </section>

    ${liveTournament ? renderLiveBanner(liveTournament) : ''}

    <div class="container">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-value">${stats.championships}</div>
          <div class="stat-label">Títulos Mundiais</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-value">${stats.totalMatches}</div>
          <div class="stat-label">Jogos em Copas</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">⚽</div>
          <div class="stat-value">${stats.goalsFor}</div>
          <div class="stat-label">Gols Marcados</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-value">${stats.winRate}%</div>
          <div class="stat-label">Aproveitamento</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-value">${stats.worldCupTopScorer?.goals || 0}</div>
          <div class="stat-label">Maior Artilheiro (Copas)</div>
        </div>
      </div>

      <h2 class="section-title"><span class="icon">📅</span> Últimos Jogos</h2>
      <div class="recent-matches">
        ${matches.slice(0, 5).map(m => `
          <div class="match-card">
            <span class="match-date">${fmtDM(m.date)}</span>
            <div class="match-teams">🇧🇷 Brasil <span style="color:#6B7280">vs</span> ${m.opponent}</div>
            <span class="match-score">${m.score}</span>
            <span class="match-comp">${m.competition}</span>
            ${statusBadge(m)}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderLiveBanner(t) {
  const next = t.upcomingMatch;
  const completed = t.matches.filter(m => m.status === 'completed');
  const lastMatch = completed[completed.length - 1];
  return `
    <div class="live-banner">
      <div>
        <span class="live-tag">🔴 AO VIVO</span>
        <div style="margin-top:8px;font-size:0.9rem;color:#9CA3AF;">Copa do Mundo 2026</div>
        <div style="font-weight:800;font-size:1.1rem;">${t.result}</div>
      </div>
      <div class="match-info">
        <div class="team"><div class="flag">🇧🇷</div><div class="name">Brasil</div></div>
        <div class="vs">${lastMatch ? lastMatch.score : '—'}</div>
        <div class="team"><div class="flag">🏴󠁧󠁢󠁳󠁣󠁴󠁿</div><div class="name">Grupo C</div></div>
      </div>
      <div class="match-meta">
        <strong>Próximo Jogo</strong>
        ${next.date} — ${fmtDM(next.date)}<br>
        🇧🇷 vs 🇯🇵 ${next.opponent}<br>
        <small>${next.stage} · ${next.venue}</small>
      </div>
    </div>
  `;
}

function computeStats(tournaments) {
  let totalMatches = 0, wins = 0, draws = 0, losses = 0, goalsFor = 0, goalsAgainst = 0;
  const h = {};
  tournaments.forEach(t => {
    t.matches.forEach(m => {
      if (m.brazilScore === null) return;
      totalMatches++;
      goalsFor += m.brazilScore;
      goalsAgainst += m.opponentScore;
      if (m.brazilScore > m.opponentScore) wins++;
      else if (m.brazilScore < m.opponentScore) losses++;
      else draws++;
      m.goals.forEach(g => {
        h[g.player] = (h[g.player] || 0) + 1;
      });
    });
  });
  const topScorer = Object.entries(h).sort((a, b) => b[1] - a[1])[0];
  return {
    championships: tournaments.filter(t => t.isChampion).length,
    totalMatches, wins, draws, losses, goalsFor, goalsAgainst,
    winRate: totalMatches ? Math.round((wins / totalMatches) * 100) : 0,
    worldCupTopScorer: topScorer ? { name: topScorer[0], goals: topScorer[1] } : null
  };
}

/* ========== WORLD CUP PAGE ========== */
export async function renderWorldCup() {
  const tournaments = await DataLoader.getWorldCups();
  // Sort: live first, then reverse chronological
  const sorted = [...tournaments].sort((a, b) => {
    if (a.isLive) return -1;
    if (b.isLive) return 1;
    return b.year - a.year;
  });

  return `
    <div class="container">
      <h2 class="section-title"><span class="icon">🏆</span> História em Copas do Mundo</h2>
      <div class="timeline">
        ${sorted.map(t => `
          <div class="timeline-item ${t.isChampion ? 'champion' : ''} ${t.isLive ? 'live' : ''}">
            <div class="timeline-dot"></div>
            <div class="timeline-card ${t.isChampion ? 'champion-card' : ''} ${t.isLive ? 'live-card' : ''}" onclick="this.classList.toggle('open')">
              <div class="timeline-header">
                <span>
                  <span class="year">${t.year}</span>
                  ${t.isLive ? '<span class="live-tag" style="margin-left:8px;">AO VIVO</span>' : ''}
                </span>
                <span class="result ${t.isChampion ? 'champion' : ''}">${t.stage}</span>
                <span class="host">${t.host}</span>
              </div>
              ${t.coach ? `<div style="font-size:0.8rem;color:#9CA3AF;margin-top:4px;">Técnico: ${t.coach} · ${t.group || ''}</div>` : ''}
              ${t.groupRecord ? `
                <div style="font-size:0.8rem;color:#9CA3AF;margin-top:2px;">
                  Grupo: ${t.qualification} · ${t.groupRecord.played}J ${t.groupRecord.won}V ${t.groupRecord.drawn}E ${t.groupRecord.lost}D · GP ${t.groupRecord.goalsFor} GC ${t.groupRecord.goalsAgainst}
                </div>
              ` : ''}
              <div class="timeline-matches">
                ${t.matches.map(m => `
                  <div class="tmatch">
                    <span class="tstage">${m.stage}</span>
                    <span class="topp">${fmtDM(m.date)} · ${m.opponent}</span>
                    <span class="tscore ${scoreClass(m)}">${m.score}</span>
                    ${m.status ? `<span class="tstatus ${m.status}">${m.status === 'completed' ? '✅' : '⏳'}</span>` : ''}
                    ${m.goals.length ? `<span class="tgoals">⚽ ${m.goals.map(g => g.player + " " + g.minute + "'").join(', ')}</span>` : ''}
                    ${m.note ? `<span class="tnote">📝 ${m.note}</span>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/* ========== PLAYERS PAGE ========== */
export async function renderPlayers() {
  const players = await DataLoader.getPlayers();
  const sorted = [...players].sort((a, b) => b.goals - a.goals);
  return `
    <div class="container">
      <h2 class="section-title"><span class="icon">⭐</span> Craques da Seleção</h2>
      <div class="players-grid">
        ${sorted.map(p => `
          <div class="player-card">
            <div class="player-header">
              <span class="player-name">${p.name}</span>
              <span class="player-position">${p.position}</span>
            </div>
            <div class="player-stats">
              <div class="pstat"><div class="val">${p.appearances}</div><div class="lbl">Jogos</div></div>
              <div class="pstat"><div class="val">${p.goals}</div><div class="lbl">Gols</div></div>
              <div class="pstat"><div class="val">${p.worldCups.length}</div><div class="lbl">Copas</div></div>
              <div class="pstat"><div class="val">${p.worldCupGoals}</div><div class="lbl">Gols em Copa</div></div>
            </div>
            <div class="player-cups">Copas: <span>${p.worldCups.join(', ')}</span></div>
            ${p.titles.length ? `<div style="font-size:0.75rem;color:#FEDF00;margin-bottom:8px;">${p.titles.join(' · ')}</div>` : ''}
            <div class="player-note">${p.note}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/* ========== SCHEDULE PAGE ========== */
export async function renderSchedule() {
  const matches = await DataLoader.getMatches();
  const upcoming = matches.filter(m => m.status === 'upcoming');
  const completed = matches.filter(m => m.status === 'completed').reverse();

  return `
    <div class="container">
      ${upcoming.length ? `
        <h2 class="section-title"><span class="icon">⏳</span> Próximos Jogos</h2>
        <div class="schedule-list">
          ${upcoming.map(m => {
            const d = formatDate(m.date);
            return `
              <div class="schedule-card upcoming-card">
                <div class="sdate">
                  <div class="day">${d.day}</div>
                  <div class="month">${d.month}</div>
                </div>
                <div class="sinfo">
                  <div class="steams">🇧🇷 Brasil vs ${m.opponent}</div>
                  <div class="scomp">${m.competition}</div>
                  <div style="font-size:0.8rem;color:#9CA3AF;">📍 ${m.venue}</div>
                </div>
                <div class="sscore" style="color:#9CA3AF;">vs</div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <h2 class="section-title mt-20"><span class="icon">📋</span> Jogos Realizados</h2>
      <div class="schedule-list">
        ${completed.map(m => {
          const d = formatDate(m.date);
          return `
            <div class="schedule-card">
              <div class="sdate">
                <div class="day">${d.day}</div>
                <div class="month">${d.month}</div>
              </div>
              <div class="sinfo">
                <div class="steams">🇧🇷 Brasil ${m.score} ${m.opponent}</div>
                <div class="scomp">${m.competition}</div>
                <div style="font-size:0.8rem;color:#9CA3AF;">📍 ${m.venue}</div>
              </div>
              <div class="sscore">${m.score}</div>
              ${statusBadge(m)}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/* ========== HEAD TO HEAD PAGE ========== */
export async function renderH2H() {
  const records = await DataLoader.getHeadToHead();
  return `
    <div class="container">
      <h2 class="section-title"><span class="icon">🤝</span> Confrontos em Copas do Mundo</h2>
      <div style="overflow-x:auto;">
        <table class="h2h-table">
          <thead>
            <tr>
              <th>Adversário</th>
              <th>Jogos</th>
              <th>Vitórias</th>
              <th>Empates</th>
              <th>Derrotas</th>
              <th>GP</th>
              <th>GC</th>
              <th>Aprov.</th>
            </tr>
          </thead>
          <tbody>
            ${records.map(r => {
              const pct = Math.round((r.wins / r.played) * 100);
              return `
                <tr>
                  <td style="font-weight:600;">${r.opponent}</td>
                  <td>${r.played}</td>
                  <td class="record-win">${r.wins}</td>
                  <td class="record-draw">${r.draws}</td>
                  <td class="record-loss">${r.losses}</td>
                  <td>${r.goalsFor}</td>
                  <td>${r.goalsAgainst}</td>
                  <td style="color:${pct >= 50 ? 'var(--green-light)' : '#EF4444'};font-weight:700;">${pct}%</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ========== HONORS PAGE ========== */
export async function renderHonors() {
  const { honors, stats } = await DataLoader.getHonors();
  return `
    <div class="container">
      <h2 class="section-title"><span class="icon">🏅</span> Sala de Troféus</h2>
      <div class="honors-grid">
        ${honors.map(h => `
          <div class="honor-card">
            <div class="h-icon">${h.icon}</div>
            <div class="h-title">${h.title}</div>
            <div class="h-count">${h.count}x</div>
            <div class="h-years">${h.years.join(' · ')}</div>
            ${h.note ? `<div style="font-size:0.75rem;color:#9CA3AF;margin-top:4px;">${h.note}</div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
