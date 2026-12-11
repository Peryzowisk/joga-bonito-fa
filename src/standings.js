export function hasScore(m) {
  return m.homeScore !== undefined && m.homeScore !== null && m.homeScore !== '' &&
         m.awayScore !== undefined && m.awayScore !== null && m.awayScore !== '';
}

export function computeTeamForm(scheduleData, teamName) {
      const matchResults = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (hasScore(m)) {
            if (m.home === teamName || m.away === teamName) {
              const isHome = m.home === teamName;
              const teamScore = isHome ? m.homeScore : m.awayScore;
              const oppScore = isHome ? m.awayScore : m.homeScore;
              let outcome = teamScore > oppScore ? 'W' : (teamScore < oppScore ? 'L' : 'D');
              matchResults.push({ week: w.week, date: w.date, teamScore, oppScore, outcome });
            }
          }
        });
      });
      matchResults.sort((a, b) => a.week - b.week);
      return matchResults.slice(-5);
    }

      const LEAGUE_TEAMS = ["Beercelona", "Wrexham A.F.C.", "Rice Lake CF", "Poskin Jets", "Guardians U18B", "Sharknado",
                      "Dangerous Noodlez", "JV Team", "Joga Bonito", "Left Bench FC", "RLCF B", "The MonSTARS (VSA)"];
export const PLAYOFF_SPOTS = 8;   // ASSUMPTION: change to the number of teams that qualify once the league confirms it

export function standings(scheduleData) {
  const statsMap = {};
  LEAGUE_TEAMS.forEach(t => {
    statsMap[t] = { team: t, gp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] };
  });

  scheduleData.forEach(w => {
    (w.matches || []).forEach(m => {
      if (!m || !hasScore(m)) return;
      if (statsMap[m.home]) { statsMap[m.home].gp++; statsMap[m.home].gf += m.homeScore; statsMap[m.home].ga += m.awayScore; }
      if (statsMap[m.away]) { statsMap[m.away].gp++; statsMap[m.away].gf += m.awayScore; statsMap[m.away].ga += m.homeScore; }
      if (m.homeScore > m.awayScore) { if (statsMap[m.home]) statsMap[m.home].w++; if (statsMap[m.away]) statsMap[m.away].l++; }
      else if (m.homeScore < m.awayScore) { if (statsMap[m.away]) statsMap[m.away].w++; if (statsMap[m.home]) statsMap[m.home].l++; }
      else { if (statsMap[m.home]) statsMap[m.home].d++; if (statsMap[m.away]) statsMap[m.away].d++; }
    });
  });

  Object.values(statsMap).forEach(s => {
    s.gd = s.gf - s.ga;
    s.pts = (s.w * 3) + s.d;
    s.form = computeTeamForm(scheduleData, s.team);
  });

  const table = LEAGUE_TEAMS.map(t => statsMap[t]).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
  return table;
}
