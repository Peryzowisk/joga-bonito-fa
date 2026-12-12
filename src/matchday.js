import {playerAvatarMarkup} from './player-avatar.js';
import {TEAM_SHIELD_URL} from './team-brand.js';
import {RSVP, rsvpStatus, normalizeLineup} from './model.js';
import {parseMatchDateTime} from './schedule-view.js';

export function teamFixtures(schedule, team='Joga Bonito') {
  return schedule.flatMap(w => w.matches.filter(m=>m.home===team || m.away===team).map(m=>{
    const date=m.date || w.date;
    return {...m, week:m.week ?? w.week, date, opponent:m.home===team?m.away:m.home,
      kickoff:parseMatchDateTime(date,m.time)};
  })).filter(m=>Number.isFinite(m.kickoff.getTime())).sort((a,b)=>a.kickoff-b.kickoff);
}
export function chooseMatch(fixtures, selected, now=new Date()) {
  return fixtures.find(m=>m.id===selected) || fixtures.find(m=>m.kickoff.getTime()+3600000>=now.getTime()) || fixtures.at(-1) || null;
}
export function availabilityGroups(players, responses={}) {
  return Object.fromEntries(Object.keys(RSVP).map(status=>[status,players.filter(p=>rsvpStatus(responses[p.id])===status)]));
}
export function selectedLineup(id, isCoach, drafts, published) {
  const draft=isCoach && drafts[id];
  const lineup=draft || published[id];
  return lineup ? {lineup:normalizeLineup(lineup),label:draft?'Saved coach lineup':'Published lineup'} : {lineup:null,label:'Lineup not yet selected'};
}

export function renderMatchday({schedule, players, responses, drafts, published, coach, formations, esc}) {
  const select=document.getElementById('matchday-select');
  const root=document.getElementById('matchday-content');
  if(!select || !root) return;
  const fixtures=teamFixtures(schedule), match=chooseMatch(fixtures,select.dataset.selection);
  select.innerHTML=fixtures.map(m=>`<option value="${esc(m.id)}">Week ${m.week} · ${esc(m.opponent)} · ${esc(m.date)}</option>`).join('');
  if(!match) {root.innerHTML='<p class="text-slate-400">No fixtures available.</p>';return;}
  select.value=match.id;
  const rsvps=responses[match.id] || {};
  const groups=availabilityGroups(players,rsvps);
  const {lineup,label}=selectedLineup(match.id,coach,drafts,published);
  const roles=formations[lineup?.formation] || formations['2-3-1'];
  const badges={going:'text-emerald-400',maybe:'text-amber-400',no:'text-rose-400',unanswered:'text-slate-400'};
  const now=new Date();
  const timing=match.kickoff>now?'Upcoming fixture':match.kickoff.getTime()+3600000>=now.getTime()?'Matchday':'Past fixture';
  const names=group=>group.length?group.map(p=>esc(p.name)).join(', '):'None';
  root.innerHTML=`
    <div class="rounded-3xl overflow-hidden border border-emerald-800/60 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-5 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider"><span class="text-yellow-400">${timing} · Week ${match.week}</span><span class="text-slate-300">${esc(match.date)} · ${esc(match.time)}</span></div>
      <div class="grid grid-cols-3 items-center gap-2 text-center my-7">
        <div><img data-team-shield src="${TEAM_SHIELD_URL}" alt="Joga Bonito FA official shield" class="mx-auto mb-2 w-14 h-14 sm:w-20 sm:h-20 object-contain"><div class="font-black text-white text-sm sm:text-xl">Joga Bonito</div></div>
        <div class="text-slate-300"><div class="text-xs uppercase tracking-wide">Kickoff</div><div class="text-xl sm:text-3xl font-black text-white">${esc(match.time)}</div><div class="text-xs mt-1">${match.home==='Joga Bonito'?'Home':'Away'}</div></div>
        <div><div class="mx-auto mb-2 w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-slate-800 border border-slate-600 flex items-center justify-center text-xl sm:text-2xl font-black text-slate-200">${esc(match.opponent.split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase())}</div><div class="font-black text-white text-sm sm:text-xl">${esc(match.opponent)}</div></div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">${Object.keys(groups).map(status=>`<div class="rounded-xl bg-slate-950/70 border border-slate-800 p-3"><div class="text-xs text-slate-400 font-semibold">${RSVP[status]}</div><div class="text-2xl font-black ${badges[status]}">${groups[status].length}</div></div>`).join('')}</div>
    </div>
    <div class="grid lg:grid-cols-2 gap-4">
      <section class="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3"><div class="flex items-center justify-between gap-2"><h3 class="font-black text-white">Availability</h3><span class="text-xs ${groups.going.length>=7?'text-emerald-400':'text-amber-400'} font-bold">${groups.going.length>=7?'Seven confirmed':'Need '+(7-groups.going.length)+' more'}</span></div>
      ${Object.keys(groups).map(status=>`<div class="bg-slate-950 rounded-xl p-3 border border-slate-800"><p class="font-bold text-xs ${badges[status]}">${RSVP[status]} · ${groups[status].length}</p><p class="text-xs text-slate-300 mt-1 leading-relaxed">${names(groups[status])}</p></div>`).join('')}
      <button onclick="openMatchdayHub()" class="w-full rounded-xl bg-yellow-500 text-slate-950 font-black text-xs py-3">Manage availability</button></section>
      <section class="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"><div class="flex justify-between items-center gap-2"><h3 class="font-black text-white">Starting seven</h3><span class="text-xs text-yellow-400 font-bold">${lineup?esc(lineup.formation):'Pending'}</span></div><p class="text-xs text-slate-400">${label}</p>
        <div class="space-y-1">${roles.map((pos,i)=>{const p=lineup && players.find(p=>String(p.id)===String(lineup.starters[i])); return `<div class="flex items-center gap-2 bg-slate-950 p-2 rounded-lg min-w-0"><span class="text-[10px] font-black w-8 shrink-0 text-center rounded-md py-1 ${pos.role==='GK'?'bg-sky-500/20 text-sky-300':'bg-emerald-500/10 text-emerald-300'}">${pos.role}</span>${p?playerAvatarMarkup(p,esc,{role:pos.role}):'<span class="player-avatar player-avatar-row player-avatar-empty" aria-hidden="true">–</span>'}<span class="text-xs font-semibold flex-1 min-w-0 break-words ${p?'text-white':'text-slate-500'}">${p?esc(p.name):'Not selected'}</span>${p?`<span class="text-[10px] shrink-0 ${badges[rsvpStatus(rsvps[p.id])] }">${RSVP[rsvpStatus(rsvps[p.id])]}</span>`:''}</div>`;}).join('')}</div>
        <button onclick="openMatchdayTactics()" class="w-full rounded-xl bg-slate-800 text-white font-bold text-xs py-3">Open tactics board</button>
      </section>
    </div>`;
}
