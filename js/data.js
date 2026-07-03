/**
 * Data Loader — fetches JSON files
 */
const DataLoader = {
  cache: {},

  async load(name) {
    if (this.cache[name]) return this.cache[name];
    try {
      const res = await fetch(`data/${name}.json`);
      if (!res.ok) throw new Error(`Failed to load ${name}.json: ${res.status}`);
      const data = await res.json();
      this.cache[name] = data;
      return data;
    } catch (err) {
      console.error(`DataLoader error: ${err.message}`);
      return null;
    }
  },

  async getWorldCups() {
    const data = await this.load('world-cups');
    return data ? data.tournaments : [];
  },

  async getPlayers() {
    const data = await this.load('players');
    return data ? data.players : [];
  },

  async getMatches() {
    const data = await this.load('matches');
    return data ? data.matches : [];
  },

  async getHonors() {
    const data = await this.load('honors');
    return data || { honors: [], stats: {} };
  },

  /** Build head-to-head from world cup data */
  async getHeadToHead() {
    const tournaments = await this.getWorldCups();
    const map = {};
    tournaments.forEach(t => {
      t.matches.forEach(m => {
        if (m.brazilScore === null) return; // skip upcoming
        const opp = m.opponent;
        if (!map[opp]) map[opp] = { opponent: opp, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 };
        map[opp].played++;
        map[opp].goalsFor += m.brazilScore;
        map[opp].goalsAgainst += m.opponentScore;
        if (m.brazilScore > m.opponentScore) map[opp].wins++;
        else if (m.brazilScore < m.opponentScore) map[opp].losses++;
        else map[opp].draws++;
      });
    });
    return Object.values(map).sort((a, b) => b.played - a.played);
  }
};

export default DataLoader;
