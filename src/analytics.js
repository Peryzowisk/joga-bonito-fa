import {teamFixtures} from './matchday.js';
import {hasScore} from './standings.js';
import {rsvpStatus} from './model.js';
export const PARTICIPATION={unknown:'Not recorded',played:'Played',attended:'Attended, did not play',absent:'Absent'};
export function mergedStats(legacy, keyed, originalWeekById) {
  const result={};
  for(const [id,week] of Object.entries(originalWeekById)) result[id]=Object.fromEntries(Object.entries(legacy[week]||{}).map(([p,s])=>[p,{...s}]));
  for(const [id,stats] of Object.entries(keyed)){
    result[id] ||= {};
    for(const [playerId,record] of Object.entries(stats||{})) result[id][playerId]={...result[id][playerId],...record};
  }
  return result;
}
export function computeAnalytics(schedule, players, stats, rsvps, now=new Date()) {
  const fixtures=teamFixtures(schedule);
  const results=fixtures.filter(m=>m.kickoff<=now && hasScore(m)).map(m=>{
    const gf=Number(m.home==='Joga Bonito'?m.homeScore:m.awayScore),ga=Number(m.home==='Joga Bonito'?m.awayScore:m.homeScore);
    return {...m,gf,ga,outcome:gf>ga?'W':gf===ga?'D':'L'};
  }).filter(m=>Number.isInteger(m.gf)&&m.gf>=0&&Number.isInteger(m.ga)&&m.ga>=0);
  const past=fixtures.filter(m=>m.kickoff<=now);
  const opponents={};
  for(const m of results) {
    const o=opponents[m.opponent] ||= {opponent:m.opponent,played:0,W:0,D:0,L:0,gf:0,ga:0};
    o.played++;o[m.outcome]++;o.gf+=m.gf;o.ga+=m.ga;
  }
  const playerStats=players.map(p=>{
    let goals=0,assists=0,apps=0,attended=0,absent=0,confirmed=0,goalsInApps=0,assistsInApps=0;
    for(const m of past) {
      const s=stats[m.id]?.[p.id];
      if(rsvpStatus(rsvps[m.id]?.[p.id])==='going') confirmed++;
      if(!s) continue;
      const g=Number(s.goals)||0,a=Number(s.assists)||0;
      goals+=g;assists+=a;
      if(s.participation==='played') {apps++;attended++;goalsInApps+=g;assistsInApps+=a;}
      else if(s.participation==='attended') attended++;
      else if(s.participation==='absent') absent++;
    }
    return {...p,goals,assists,apps,attended,absent,recorded:attended+absent,confirmed,
      goalsPer:apps?goalsInApps/apps:null,assistsPer:apps?assistsInApps/apps:null};
  });
  return {results,form:results.slice(-5),cleanSheets:results.filter(m=>m.ga===0).length,
    opponents:Object.values(opponents).sort((a,b)=>a.opponent.localeCompare(b.opponent)),players:playerStats,pastCount:past.length};
}
