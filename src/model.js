export const RSVP = Object.freeze({ going: 'Confirmed', maybe: 'Maybe', no: 'Unavailable', unanswered: 'No Response' });
export function rsvpStatus(value) { return Object.hasOwn(RSVP, value ?? '') ? value : 'unanswered'; }
export function confirmedCount(players, responses) { return players.filter(p => rsvpStatus(responses[p.id]) === 'going').length; }
export function initialLineup(players, responses) {
  const confirmed = players.filter(p => rsvpStatus(responses[p.id]) === 'going');
  const keeper = confirmed.find(p => p.position === 'GK');
  const starters = [keeper?.id ?? null, ...confirmed.filter(p => p !== keeper && p.position !== 'GK').slice(0,6).map(p => p.id)];
  while (starters.length < 7) starters.push(null);
  return { starters, bench: players.filter(p => !starters.includes(p.id)).map(p => p.id), formation: '2-3-1', flipped: false };
}
export function pitchPosition(pos, flipped) { return { ...pos, x: flipped ? 100-pos.x : pos.x, y: flipped ? 100-pos.y : pos.y }; }
export function normalizeLineup(lineup) {
  return { formation: lineup.formation, flipped: !!lineup.flipped,
    starters: Array.from({length:7}, (_, i) => lineup.starters?.[i] ?? null), bench: Object.values(lineup.bench || {}) };
}
export function list(value) { return Object.values(value || {}).filter(Boolean); }
// Legacy IDs are assigned only at import; keep the id when moving a fixture.
export function importSchedule(weeks) {
  return Object.fromEntries(list(weeks).flatMap(w => list(w.matches).map(m => {
    const id = m.id || 'winter26-w'+w.week+'-s'+m.slot;
    return [id, {...m, id, week:w.week, date:w.date, note:w.note}];
  })));
}
export function mergeSchedule(weeks, records) {
  const groups = new Map(list(weeks).map(w => [w.week, {...w, matches:[]}]));
  for (const m of Object.values({...importSchedule(weeks), ...records})) {
    if (!groups.has(m.week)) groups.set(m.week, {week:m.week, date:m.date, note:m.note, matches:[], byes:[]});
    groups.get(m.week).matches.push(m);
  }
  return [...groups.values()].sort((a,b)=>a.week-b.week).map(w=>({...w,matches:w.matches.sort((a,b)=>a.slot-b.slot)}));
}
export function mergePlayers(legacy, records) { return Object.values({...Object.fromEntries(list(legacy).map(p=>[p.id,p])), ...records}); }
