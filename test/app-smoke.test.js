import test from 'node:test';
import assert from 'node:assert/strict';
import {seedSchedule,seedPlayers} from '../src/seed.js';
test('application renders matchday, analytics and tactics with mocked realtime snapshots',async()=>{
  const elements=new Map();
  const element=id=>{
    if(!elements.has(id)){
      const el={value:'',dataset:{},textContent:'',innerText:'',classList:{add(){},remove(){},toggle(){}},scrollIntoView(){}};
      Object.defineProperty(el,'innerHTML',{get(){return this.html||'';},set(value){this.html=value;if(id==='tactics-match-select'||id==='matchday-select')this.value=value.match(/<option value="([^"]+)"/)?.[1]||'';}});
      elements.set(id,el);
    }
    return elements.get(id);
  };
  globalThis.document={getElementById:element,querySelectorAll:()=>[]};
  globalThis.window={scrollTo(){},fbOnValue(path,cb){
    const sources={scheduleData:seedSchedule,players:seedPlayers,rsvps:{},rsvpsByMatch:{},matchesById:{},playersById:{},matchPlayerStats:{},matchStatsById:{},publishedLineups:{}};
    cb({val:()=>sources[path]||null});return ()=>{};
  }};
  await import('../src/app.js');
  window.initRealtimeSync();window.onload();
  assert.match(element('matchday-content').innerHTML,/Starting seven/);
  assert.match(element('matchday-content').innerHTML,/No Response/);
  window.switchTab('analytics');
  assert.match(element('analytics-content').innerHTML,/Playoff projections/);
  window.switchTab('tactics');
  assert.match(element('pitch-tokens-container').innerHTML,/GK/);
  assert.match(element('tactics-unavailable-container').innerHTML,/None/);
});
