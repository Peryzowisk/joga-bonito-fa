import test from 'node:test';
import assert from 'node:assert/strict';
import {rsvpStatus,confirmedCount,initialLineup,pitchPosition,normalizeLineup,mergeSchedule,mergePlayers} from '../src/model.js';
import {standings} from '../src/standings.js';
import {seedSchedule} from '../src/seed.js';

const players=[{id:1, position:'GK'},{id:2,position:'DEF'},{id:3,position:'MID'},{id:4,position:'FWD'},{id:5,position:'MID'}];

test('four RSVP states; only explicit confirmation counts',()=>{
  assert.equal(rsvpStatus(undefined),'unanswered');
  assert.equal(rsvpStatus('invalid'),'unanswered');
  assert.equal(confirmedCount(players,{1:'going',2:'maybe',3:'no',4:'unanswered'}),1);
});

test('default tactics include only confirmed players and preserve GK role',()=>{
  const state=initialLineup(players,{1:'going',2:'going',3:'maybe',4:'no'});
  assert.deepEqual(state.starters,[1,2,null,null,null,null,null]);
  assert.deepEqual(state.bench,[3,4,5]);
  assert.equal(initialLineup(players,{2:'going'}).starters[0],null);
});

test('flip is reversible and preserves role',()=>{
  const gk={role:'GK',x:50,y:88};
  assert.deepEqual(pitchPosition(gk,true),{role:'GK',x:50,y:12});
  assert.deepEqual(pitchPosition(pitchPosition(gk,true),true),gk);
});

test('Firebase sparse arrays round trip into seven slots',()=>{
  assert.deepEqual(normalizeLineup({formation:'3-1-2',flipped:true,starters:{0:1,4:3},bench:{0:2}}),{
    formation:'3-1-2',flipped:true,starters:[1,null,null,null,3,null,null],bench:[2]});
});

test('rescheduling keeps stable match identity and does not duplicate the match',()=>{
  const original=seedSchedule[0].matches[0];
  const moved={...original,week:15,date:'02.23.27'};
  const schedule=mergeSchedule(seedSchedule,{[original.id]:moved});
  assert.equal(schedule.flatMap(w=>w.matches).filter(m=>m.id===original.id).length,1);
  assert.equal(schedule.find(w=>w.week===15).matches.find(m=>m.id===original.id).id, original.id);
  assert.equal(new Set(schedule.flatMap(w=>w.matches).map(m=>m.id)).size,seedSchedule.flatMap(w=>w.matches).length);
});

test('granular overlays leave unrelated players untouched',()=>{
  assert.deepEqual(mergePlayers(players,{2:{...players[1],position:'MID'}}).map(p=>p.position),['GK','MID','MID','FWD','MID']);
});

test('standings accept zero and skip incomplete scores',()=>{
  const table=standings([{week:1,matches:[{home:'Joga Bonito',away:'Rice Lake CF',homeScore:0,awayScore:0},
    {home:'Joga Bonito',away:'Beercelona',homeScore:1,awayScore:''}]}]);
  const jb=table.find(t=>t.team==='Joga Bonito');
  assert.equal(jb.gp,1); assert.equal(jb.pts,1); assert.equal(jb.gf,0);
});
