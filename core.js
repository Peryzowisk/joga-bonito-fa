/* Shared, dependency-free data rules for the website and Node regression tests. */
(function (root, factory) {
  'use strict';
  const rules = factory();
  if (root) root.JogaCore = rules;
  if (typeof module === 'object' && module.exports) module.exports = rules;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RSVP_STATUSES = ['going', 'maybe', 'no'];

  function rsvpStatus(value) {
    return RSVP_STATUSES.includes(value) ? value : 'unanswered';
  }

  function summarizeRSVPs(players, responses) {
    const counts = { going: 0, maybe: 0, no: 0, unanswered: 0 };
    (players || []).forEach(player => {
      counts[rsvpStatus(responses && responses[player.id])] += 1;
    });
    return counts;
  }

  function orderPlayersForMatch(players, responses) {
    const groups = { going: [], maybe: [], unanswered: [], no: [] };
    (players || []).forEach(player => {
      groups[rsvpStatus(responses && responses[player.id])].push(player.id);
    });
    return groups;
  }

  // Empty inputs represent unentered scores; malformed or out-of-range scores are invalid.
  function parseScore(value) {
    if (value === '' || value === null || value === undefined) return null;
    if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value <= 99 ? value : NaN;
    if (typeof value !== 'string' || !/^(0|[1-9]\d?)$/.test(value.trim())) return NaN;
    return Number(value.trim());
  }

  function validatedScoreInput(value) {
    const parsed = parseScore(value);
    if (Number.isNaN(parsed)) throw new RangeError('Enter a whole-number score between 0 and 99.');
    return parsed;
  }

  function hasValidScores(match) {
    if (!match) return false;
    return Number.isInteger(parseScore(match.homeScore)) && Number.isInteger(parseScore(match.awayScore));
  }

  // The schedule uses MM.DD.YY; reject invalid calendar dates rather than normalizing them.
  function parseMatchDate(value) {
    const parts = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(String(value || ''));
    if (!parts) return null;
    const month = Number(parts[1]), day = Number(parts[2]);
    const year = Number(parts[3]) + (parts[3].length === 2 ? 2000 : 0);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  function playedByDate(value, now) {
    const matchDate = parseMatchDate(value);
    if (!matchDate) return false;
    const t = now instanceof Date ? now : new Date();
    const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return matchDate.getTime() <= today.getTime();
  }

  function isCountableResult(match, date, now) {
    if (!hasValidScores(match) || !playedByDate(date, now)) return false;
    // Honor explicit non-final states. Old records have no status and retain their results.
    return !match.status || match.status === 'final' || match.status === 'completed';
  }

  function computeStandings(schedule, teams, now) {
    const stats = Object.create(null);
    (teams || []).forEach(team => {
      stats[team] = { team, gp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] };
    });
    (schedule || []).forEach(week => {
      (week.matches || []).forEach(match => {
        if (!stats[match.home] || !stats[match.away] || !isCountableResult(match, week.date, now)) return;
        const home = stats[match.home], away = stats[match.away];
        const hs = parseScore(match.homeScore), as = parseScore(match.awayScore);
        home.gp++; away.gp++;
        home.gf += hs; home.ga += as;
        away.gf += as; away.ga += hs;
        const homeOutcome = hs > as ? 'W' : hs < as ? 'L' : 'D';
        const awayOutcome = hs > as ? 'L' : hs < as ? 'W' : 'D';
        if (homeOutcome === 'W') { home.w++; away.l++; }
        else if (homeOutcome === 'L') { away.w++; home.l++; }
        else { home.d++; away.d++; }
        home.form.push({ week: week.week, date: week.date, teamScore: hs, oppScore: as, outcome: homeOutcome });
        away.form.push({ week: week.week, date: week.date, teamScore: as, oppScore: hs, outcome: awayOutcome });
      });
    });
    Object.values(stats).forEach(s => {
      s.gd = s.gf - s.ga;
      s.pts = s.w * 3 + s.d;
      s.form.sort((a, b) => a.week - b.week);
      s.form = s.form.slice(-5);
    });
    return Object.values(stats).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.team.localeCompare(b.team));
  }

  // A validator is also useful for checking proposed fixture edits before publication.
  function validateSchedule(schedule, teams, now) {
    const issues = [];
    const allowed = new Set(teams || []);
    const report = (severity, week, message) => issues.push({ severity, week, message });
    (schedule || []).forEach(week => {
      const seenTeams = new Set(), seenSlots = new Set();
      if (!parseMatchDate(week.date)) report('error', week.week, 'Invalid week date.');
      (week.matches || []).forEach(match => {
        if (!match || !match.home || !match.away || match.home === match.away)
          report('error', week.week, 'Match requires two different teams.');
        if (!allowed.has(match.home) || !allowed.has(match.away))
          report('error', week.week, 'Unknown team in fixture.');
        if (seenSlots.has(match.slot)) report('error', week.week, 'Duplicate kickoff slot ' + match.slot + '.');
        seenSlots.add(match.slot);
        for (const name of [match.home, match.away]) {
          if (seenTeams.has(name)) report('error', week.week, 'Team scheduled more than once: ' + name + '.');
          seenTeams.add(name);
        }
        const hs = parseScore(match.homeScore), as = parseScore(match.awayScore);
        if (Number.isNaN(hs) || Number.isNaN(as)) report('error', week.week, 'Invalid score at slot ' + match.slot + '.');
        if ((hs === null) !== (as === null))
          report('warning', week.week, 'Partial score at slot ' + match.slot + '.');
        if (hasValidScores(match) && !playedByDate(week.date, now))
          report('warning', week.week, 'Future-dated result at slot ' + match.slot + ' is excluded from standings.');
      });
      (week.byes || []).forEach(team => {
        if (!allowed.has(team)) report('error', week.week, 'Unknown bye team: ' + team + '.');
        if (seenTeams.has(team)) report('error', week.week, 'Team has a game and a bye: ' + team + '.');
        seenTeams.add(team);
      });
    });
    return issues;
  }

  return {
    rsvpStatus, summarizeRSVPs, orderPlayersForMatch,
    parseScore, validatedScoreInput, hasValidScores, parseMatchDate,
    playedByDate, isCountableResult, computeStandings, validateSchedule
  };
});
