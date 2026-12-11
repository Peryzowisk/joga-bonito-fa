/* Pure Firebase schema and migration utilities; safe for browser and Node tests. */
(function (root, factory) {
  'use strict';
  const api=factory();
  if (root) root.JogaRecords=api;
  if (typeof module === 'object' && module.exports) module.exports=api;
})(typeof globalThis==='undefined'?this:globalThis,function(){
  'use strict';
  const entries=(v)=>v && typeof v==='object' ? Object.entries(v).filter(([,item])=>item && typeof item==='object') : [];
  const validKey=(value)=>typeof value==='string' && /^[A-Za-z0-9_-]{1,100}$/.test(value);
  const newMatchId=()=>typeof crypto!=='undefined' && crypto.randomUUID ?
    'match_'+crypto.randomUUID().replace(/-/g,'') : 'match_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,12);
  const legacyMatchId=(week,slot)=>'legacy_w'+Number(week)+'_s'+Number(slot);

  function findMatchPath(scheduleRoot,weekNumber,slotNumber) {
    for(const [weekKey,week] of entries(scheduleRoot)) {
      if(Number(week.week)!==Number(weekNumber)) continue;
      for(const [matchKey,match] of entries(week.matches)) {
        if(Number(match.slot)===Number(slotNumber)) return {
          path:'scheduleData/'+weekKey+'/matches/'+matchKey,
          weekKey,matchKey,match,week
        };
      }
    }
    return null;
  }

  function assignMatchIds(original,createId=newMatchId) {
    if(!original || typeof original!=='object') return original;
    const copy=structuredClone(original);
    const used=new Set();
    for(const [,week] of entries(copy)) for(const [,match] of entries(week.matches)) {
      const existing=match.id || match.matchId;
      if(validKey(existing) && !used.has(existing)) { match.id=existing; used.add(existing); }
      else {
        let id=legacyMatchId(week.week,match.slot);
        if(!validKey(id)||used.has(id)) do { id=createId(); } while(!validKey(id)||used.has(id));
        match.id=id;used.add(id);
      }
    }
    return copy;
  }

  function matchById(scheduleRoot,id) {
    if(!validKey(id)) return null;
    for(const [weekKey,week] of entries(scheduleRoot)) for(const [matchKey,match] of entries(week.matches)) {
      if(match.id===id) return {week,weekKey,match,matchKey};
    }
    return null;
  }

  function readRSVP(newRows,legacyRows,match,week,playerId) {
    const matchId=match && (match.id || match.matchId);
    const newer=matchId && newRows && newRows[matchId];
    const id=String(playerId);
    const raw=newer && Object.prototype.hasOwnProperty.call(newer,id) ? newer[id] :
      (!newer || !newer._migrated) && legacyRows && legacyRows[week] && legacyRows[week][id];
    return ['going','maybe','no'].includes(raw)?raw:'unanswered';
  }

  function migrateResponses(current,legacy) {
    const value=current && typeof current==='object'?{...current}:{};
    if(value._migrated) return value;
    for (const [playerId,status] of Object.entries(legacy||{})) {
      if (['going','maybe','no'].includes(status) && !Object.prototype.hasOwnProperty.call(value,playerId)) {
        value[playerId]=status;
      }
    }
    value._migrated=true;
    return value;
  }
  function responseMap(newRows,legacyRows,match,week,players) {
    const result={};
    (players||[]).forEach(p=>{const status=readRSVP(newRows,legacyRows,match,week,p.id);if(status!=='unanswered')result[p.id]=status;});
    return result;
  }

  function validLineup(payload,playerIds) {
    if(!payload || typeof payload!=='object') return false;
    const validPlayers=new Set((playerIds||[]).map(String));
    if(!Array.isArray(payload.starters)||payload.starters.length!==7||!Array.isArray(payload.bench)) return false;
    const all=[...payload.starters,...payload.bench].filter(x=>x!==null);
    return all.every(id=>validPlayers.has(String(id))) && new Set(all.map(String)).size===all.length &&
      typeof payload.formation==='string' &&
      ['normal','flipped'].includes(payload.orientation);
  }

  function dbPathForPlayer(id) {
    const str=String(id);
    if(!validKey(str)) throw new Error('Invalid player ID.');
    return 'players/'+str;
  }

  return {entries,validKey,newMatchId,legacyMatchId,findMatchPath,assignMatchIds,matchById,
    readRSVP,responseMap,migrateResponses,validLineup,dbPathForPlayer};
});
