const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');

const today = new Date(2026, 11, 11);
const teams = ['Joga Bonito', 'Beercelona', 'JV Team'];

test('unanswered RSVPs are not confirmed attendance', () => {
  const players = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
  assert.deepEqual(core.summarizeRSVPs(players, { 1: 'going', 2: 'maybe', 3: 'no' }),
    { going: 1, maybe: 1, no: 1, unanswered: 1 });
  assert.deepEqual(core.orderPlayersForMatch(players, { 1: 'going', 2: 'maybe', 3: 'no' }),
    { going: [1], maybe: [2], unanswered: [4], no: [3] });
});

test('scores must be whole numbers from zero to 99 or blank', () => {
  for (const [input, expected] of [['', null], [null, null], ['0', 0], ['12', 12], [9, 9]]) {
    assert.equal(core.validatedScoreInput(input), expected);
  }
  for (const input of ['-1', '-0.5', '1.4', '5goals', '100', Infinity, {}, '01']) {
    assert.throws(() => core.validatedScoreInput(input), RangeError);
  }
  assert.equal(core.hasValidScores({homeScore: 2, awayScore: 0}), true);
  assert.equal(core.hasValidScores({homeScore: 2, awayScore: null}), false);
});

test('future results and explicitly nonfinal scores do not count', () => {
  const schedule = [
    { week: 1, date: '12.08.26', matches: [{home:'Joga Bonito',away:'Beercelona',homeScore:2,awayScore:1}] },
    { week: 2, date: '12.15.26', matches: [{home:'Joga Bonito',away:'JV Team',homeScore:0,awayScore:4}] },
    { week: 3, date: '12.10.26', matches: [{home:'Beercelona',away:'JV Team',homeScore:8,awayScore:0,status:'scheduled'}] },
  ];
  const results = core.computeStandings(schedule, teams, today);
  const jb = results.find(t => t.team === 'Joga Bonito');
  assert.equal(jb.gp, 1);
  assert.equal(jb.pts, 3);
  assert.equal(jb.gf, 2);
  assert.equal(results.find(t => t.team === 'JV Team').gp, 0);
  assert.equal(results[0].team, 'Joga Bonito');
});

test('standings handle zero-zero draws, incomplete scores, and no games', () => {
  const schedule = [
    {week: 1, date: '12.08.26', matches: [
      { home:'Joga Bonito', away:'Beercelona', homeScore:0, awayScore:0 },
      { home:'JV Team', away:'Joga Bonito', homeScore:2, awayScore:'' },
    ]}
  ];
  const result = core.computeStandings(schedule, teams, today);
  assert.equal(result.find(t=>t.team==='Joga Bonito').pts, 1);
  assert.equal(result.find(t=>t.team==='Joga Bonito').gp, 1);
  assert.equal(result.find(t=>t.team==='JV Team').gp, 0);
});

test('calendar date parsing rejects invalid dates', () => {
  assert.equal(core.parseMatchDate('02.30.27'), null);
  assert.equal(core.parseMatchDate('13.01.27'), null);
  assert.equal(core.parseMatchDate('01.12.27').getFullYear(), 2027);
  assert.equal(core.playedByDate('12.15.26', today), false);
  assert.equal(core.playedByDate('12.11.26', today), true);
});

test('schedule validation detects duplicate teams, byes and future results', () => {
  const schedule = [{
    week: 9, date: '01.12.27', byes: ['Joga Bonito'],
    matches: [
      { slot:1, home:'Joga Bonito', away:'JV Team',homeScore:2,awayScore:1 },
      { slot:1, home:'JV Team', away:'Beercelona' },
    ],
  }];
  const issues = core.validateSchedule(schedule, teams, today);
  assert.ok(issues.some(x=>/Future-dated result/.test(x.message)));
  assert.ok(issues.some(x=>/Duplicate kickoff slot/.test(x.message)));
  assert.ok(issues.some(x=>/Team scheduled more than once/.test(x.message)));
  assert.ok(issues.some(x=>/game and a bye/.test(x.message)));
});
