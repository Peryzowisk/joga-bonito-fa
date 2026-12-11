import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {ref,get,set,update,runTransaction} from 'firebase/database';
import {seedSchedule,seedPlayers} from '../src/seed.js';
import {importSchedule} from '../src/model.js';
const coachId='YLwmcJsGGTU766nGzLJTztJaZZT2';
const projectId='demo-joga-bonito';
const env=await initializeTestEnvironment({projectId:projectId+'-default-rtdb',database:{host:'127.0.0.1',port:9000,rules:fs.readFileSync(new URL('./database.rules.json',import.meta.url),'utf8')}});
const root='jogaBonitoFA/';
const fixtures=Object.values(importSchedule(seedSchedule)).filter(m=>m.home==='Joga Bonito'||m.away==='Joga Bonito');
const first=fixtures[0],second=fixtures[1];
const lineup={formation:'2-3-1',flipped:true,starters:[1,2,3,4,5,6,7],bench:[8]};
const path=(db,p)=>ref(db,root+p);
try {
  await env.withSecurityRulesDisabled(async context=>set(path(context.database(),''),{
    scheduleData:seedSchedule,players:seedPlayers,userPlayers:{player1:'1',player2:'2'},rsvps:{},matchPlayerStats:{}
  }));
  const guest=env.unauthenticatedContext().database();
  const coach=env.authenticatedContext(coachId).database();
  const coach2=env.authenticatedContext(coachId,{secondSession:true}).database();
  const p1=env.authenticatedContext('player1').database();
  const p2=env.authenticatedContext('player2').database();
  const unlinked=env.authenticatedContext('unlinked').database();
  for(const p of ['scheduleData','players','matchesById','playersById','rsvpsByMatch','publishedLineups','matchStatsById']) await assertSucceeds(get(path(guest,p)));
  await assertFails(get(path(guest,'lineupDrafts'))); await assertFails(get(path(p1,'lineupDrafts')));
  await assertSucceeds(get(path(coach,'lineupDrafts')));
  for(const legacy of ['scheduleData','players','matchPlayerStats','rsvps']) await assertFails(set(path(coach,legacy),{blocked:true}));
  await assertFails(set(path(p1,'rsvps/1/1'),'going'));
  await assertSucceeds(set(path(p1,'rsvpsByMatch/'+first.id+'/1'),'going'));
  await assertSucceeds(set(path(p1,'rsvpsByMatch/'+first.id+'/1'),'unanswered'));
  await assertSucceeds(set(path(p1,'rsvpsByMatch/'+first.id+'/1'),'going'));
  await assertFails(set(path(p1,'rsvpsByMatch/'+first.id+'/2'),'going'));
  await assertFails(set(path(unlinked,'rsvpsByMatch/'+first.id+'/1'),'going'));
  await assertFails(set(path(guest,'rsvpsByMatch/'+first.id+'/1'),'going'));
  await assertFails(set(path(p1,'rsvpsByMatch/'+first.id+'/1'),'invalid'));
  await assertSucceeds(set(path(p2,'rsvpsByMatch/'+second.id+'/2'),'maybe'));
  assert.equal((await get(path(guest,'rsvpsByMatch/'+first.id+'/1'))).val(),'going');
  await assertFails(set(path(p1,'lineupDrafts/'+first.id),lineup));
  await assertFails(set(path(p1,'publishedLineups/'+first.id),lineup));
  await assertSucceeds(set(path(coach,'lineupDrafts/'+first.id),lineup));
  await assertSucceeds(set(path(coach,'lineupDrafts/'+second.id),{...lineup,formation:'3-2-1',starters:[1,null,3,null,null,null,null]}));
  await assertFails(set(path(coach,'publishedLineups/'+second.id),{...lineup,starters:[1,2]}));
  await assertSucceeds(update(path(coach,''),{['lineupDrafts/'+first.id]:lineup,['publishedLineups/'+first.id]:lineup}));
  assert.deepEqual((await get(path(guest,'publishedLineups/'+first.id))).val().starters,lineup.starters);
  assert.equal((await get(path(coach,'lineupDrafts/'+second.id))).val().formation,'3-2-1');
  // Two sessions edit scores on the same record using the production transaction strategy.
  await Promise.all([
    assertSucceeds(runTransaction(path(coach,'matchesById/'+first.id),cur=>({...cur||first,homeScore:9}),{applyLocally:false})),
    assertSucceeds(runTransaction(path(coach2,'matchesById/'+first.id),cur=>({...cur||first,awayScore:8}),{applyLocally:false})),
    assertSucceeds(runTransaction(path(coach2,'matchesById/'+second.id),cur=>({...cur||second,awayScore:7}),{applyLocally:false}))
  ]);
  const score=(await get(path(guest,'matchesById/'+first.id))).val();
  assert.equal(score.homeScore,9);assert.equal(score.awayScore,8);
  assert.equal((await get(path(guest,'matchesById/'+second.id))).val().awayScore,7);
  await assertFails(set(path(p1,'matchesById/'+first.id),first));
  await Promise.all([assertSucceeds(runTransaction(path(coach,'playersById/1'),cur=>({...cur||seedPlayers[0],name:'Keeper'}))),assertSucceeds(runTransaction(path(coach2,'playersById/2'),cur=>({...cur||seedPlayers[1],name:'Defender'})))]);
  assert.equal((await get(path(guest,'playersById/1'))).val().name,'Keeper');
  assert.equal((await get(path(guest,'playersById/2'))).val().name,'Defender');
  await assertFails(set(path(p1,'playersById/1'),seedPlayers[0]));
  await Promise.all([assertSucceeds(update(path(coach,''),{['matchStatsById/'+first.id+'/1/goals']:2})),assertSucceeds(update(path(coach2,''),{['matchStatsById/'+first.id+'/1/participation']:'played'}))]);
  assert.deepEqual((await get(path(guest,'matchStatsById/'+first.id+'/1'))).val(),{goals:2,participation:'played'});
  await assertFails(set(path(p1,'matchStatsById/'+first.id+'/1/goals'),3));
  await assertFails(set(path(coach,'matchStatsById/'+first.id+'/1/goals'),-1));
  await assertFails(set(path(coach,'matchStatsById/'+first.id+'/1/participation'),'random'));
  await assertSucceeds(runTransaction(path(coach,'matchesById/'+first.id),cur=>({...cur,date:'01.06.27',week:8})));
  assert.equal((await get(path(guest,'rsvpsByMatch/'+first.id+'/1'))).val(),'going');
  assert.equal((await get(path(guest,'publishedLineups/'+first.id))).val().formation,'2-3-1');
  assert.equal((await get(path(guest,'matchStatsById/'+first.id+'/1/participation'))).val(),'played');
  console.log('PASS: emulator rules, coach/player/guest authorization, draft privacy, granular concurrent score/player/stat writes, and rescheduling identity.');
} finally {await env.cleanup();}
