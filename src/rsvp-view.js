import {confirmedCount,rsvpStatus} from './model.js';
    export function renderDashboardRSVPTracker(scheduleData,players,matchRSVPs,esc) {
      const container = document.getElementById('dashboard-rsvp-list');
      if (!container) return;

      const jbMatches = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (m.home === 'Joga Bonito' || m.away === 'Joga Bonito') {
            jbMatches.push({ week: w.week, date: w.date, match: m });
          }
        });
      });

      container.innerHTML = jbMatches.map(item => {
        const week = item.week;
        const m = item.match;
        const opponent = m.home === 'Joga Bonito' ? m.away : m.home;
        const rsvps = matchRSVPs[m.id] || {};
        const goingCount = confirmedCount(players,rsvps);

        return `
          <div class="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-900 pb-2.5">
              <div>
                <span class="text-[10px] bg-yellow-500/10 text-yellow-400 font-bold px-2 py-0.5 rounded border border-yellow-500/20">Week ${week} • ${esc(item.date)} (${esc(m.time)})</span>
                <h4 class="text-sm font-black text-white mt-1">Joga Bonito vs ${esc(opponent)}</h4>
              </div>
              <span class="text-xs bg-emerald-500/10 text-emerald-400 font-bold px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <i class="fa-solid fa-users"></i> Confirmed: ${goingCount} / 7+
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              ${players.map(p => {
                const pStatus = rsvpStatus(rsvps[p.id]);
                return `
                  <div class="bg-slate-900 border border-slate-800 p-2 rounded-xl flex items-center justify-between text-xs">
                    <span class="font-bold text-white truncate max-w-[100px]">${esc(p.name)}</span>
                    <div class="flex flex-wrap items-center gap-1">
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'going')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'going' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">Confirmed</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'maybe')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'maybe' ? 'bg-yellow-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">Maybe</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'no')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'no' ? 'bg-red-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">Unavailable</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'unanswered')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'unanswered' ? 'bg-slate-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">No Response</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }


    export function renderHubFixtures(scheduleData,players,matchRSVPs,esc) {
      const container = document.getElementById('hub-fixtures-list');
      if (!container) return;
      const jbFixtures = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (m.home === 'Joga Bonito' || m.away === 'Joga Bonito') {
            jbFixtures.push({ week: w.week, date: w.date, match: m });
          }
        });
      });

      container.innerHTML = jbFixtures.map(item => {
        const w = item.week;
        const m = item.match;
        const opponent = m.home === 'Joga Bonito' ? m.away : m.home;
        const isHome = m.home === 'Joga Bonito';
        const rsvps = matchRSVPs[m.id] || {};
        const goingCount = confirmedCount(players,rsvps);

        return `
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span class="text-xs bg-yellow-400 text-slate-950 font-black px-2.5 py-1 rounded-md">Week ${w} • ${esc(item.date)}</span>
                <h3 class="text-lg font-black text-white mt-1.5">Joga Bonito ${isHome ? 'vs' : '@'} ${esc(opponent)}</h3>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs bg-emerald-500/10 text-emerald-400 font-bold px-3 py-1.5 rounded-xl border border-emerald-500/20">
                  <i class="fa-solid fa-user-check"></i> ${goingCount} Confirmed
                </span>
                <button onclick="openMatchStatsModal(${w})" class="bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition-all shadow">
                  <i class="fa-solid fa-futbol"></i> Log Match Stats
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              ${players.map(p => {
                const status = rsvpStatus(rsvps[p.id]);
                return `
                  <div class="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs">
                    <span class="font-bold text-white">${esc(p.name)}</span>
                    <div class="flex flex-wrap items-center gap-1">
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'going')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'going' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Confirmed</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'maybe')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'maybe' ? 'bg-yellow-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Maybe</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'no')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'no' ? 'bg-red-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Unavailable</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'unanswered')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'unanswered' ? 'bg-slate-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">No Response</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }
  
