import test from 'node:test';
import assert from 'node:assert/strict';
import {teamFixtures,chooseMatch,availabilityGroups,selectedLineup} from '../src/matchday.js';
import {computeAnalytics,mergedStats} from '../src/analytics.js';
import {lineupExportData} from '../src/lineup-export.js';

const fixture=(id,date,opponent,homeScore,awayScore)=>({id,week:2,date,time:'7:30 PM',home:'Joga Bonito',away:opponent,homeScore,awayScore});
const schedule=[{week:2,date:'01.01.26',matches:[
  fixture('a','01.02.26','A',2,0), fixture('b','02.02.26','B',3,3),fixture('c','03.02.26','A',1,2),fixture('d','04.02.26','A',5,0)
]}];
const players=[{id:1,name:'Keeper',number:1,position:'GK'},{id:2,name:'Forward',number:9,position:'FWD'}];

test('matchday defaults to upcoming match, respects selection and handles past season',()=>{
  const fixtures=teamFixtures(schedule);
  assert.equal(chooseMatch(fixtures,null,new Date(2026,1,1)).id,'b');
  assert.equal(chooseMatch(fixtures,'a',new Date(2026,1,1)).id,'a');
  assert.equal(chooseMatch(fixtures,null,new Date(2027,0,1)).id,'d');
  assert.equal(chooseMatch([],null),null);
});

test('missing RSVP is not confirmed and coaches alone see saved drafts',()=>{
  assert.equal(availabilityGroups(players,{1:'going'}).unanswered.length,1);
  const draft={formation:'3-2-1',starters:[1,2],bench:[]};
  assert.equal(selectedLineup('a',false,{a:draft},{}).lineup,null);
  assert.equal(selectedLineup('a',true,{a:draft},{}).lineup.formation,'3-2-1');
  assert.equal(selectedLineup('a',false,{}, {a:draft}).label,'Published lineup');
});

test('analytics count only past scores and recorded appearances, not RSVP',()=>{
  const data=computeAnalytics(schedule,players,{a:{1:{goals:0,assists:1,participation:'played'},2:{goals:2,assists:0}},b:{1:{participation:'attended'},2:{goals:1,participation:'played'}},c:{1:{participation:'absent'}}},{a:{1:'going',2:'going'},b:{2:'going'}},new Date(2026,2,15));
  assert.equal(data.results.length,3);
  assert.equal(data.cleanSheets,1);
  assert.deepEqual(data.form.map(m=>m.outcome),['W','D','L']);
  assert.equal(data.opponents.find(o=>o.opponent==='A').played,2);
  const [keeper,forward]=data.players;
  assert.equal(keeper.apps,1);assert.equal(keeper.attended,2);assert.equal(keeper.absent,1);
  assert.equal(keeper.assistsPer,1);
  assert.equal(forward.goals,3);assert.equal(forward.goalsPer,1);assert.equal(forward.confirmed,2);assert.equal(forward.apps,1);
});

test('new attendance field does not erase legacy goals and assists',()=>{
  assert.deepEqual(mergedStats({2:{1:{goals:2,assists:1}}},{a:{1:{participation:'played'}}},{a:2}),{a:{1:{goals:2,assists:1,participation:'played'}}});
});

test('lineup export preserves role and player when pitch flips',()=>{
  const data=lineupExportData({opponent:'A',date:'01.02.26',time:'7:30 PM'},{formation:'2-3-1',flipped:true,starters:[1,2]},[{role:'GK',x:50,y:88},{role:'FWD',x:50,y:20}],players,'PUBLISHED');
  assert.deepEqual(data.slots.map(s=>[s.role,s.name,s.y]),[['GK','Keeper',12],['FWD','Forward',80]]);
});

test('lineup export retains actual portrait and zero jersey number',()=>{
  const data=lineupExportData({opponent:'A',date:'01.02.26',time:'7:30 PM'},{formation:'2-3-1',starters:[1,2],flipped:false},[{role:'GK',x:50,y:88},{role:'FWD',x:50,y:20}],[{id:1,name:'Keeper',number:0,photo:'./assets/avatars/14-taffarel.jpg'},{id:2,name:'Forward',number:'11',photo:'javascript:alert(1)'}],'PUBLISHED');
  assert.equal(data.slots[0].photo,'./assets/avatars/14-taffarel.jpg');
  assert.equal(data.slots[0].number,0);
  assert.equal(data.slots[1].photo,null);
});
