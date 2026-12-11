import {confirmedCount,rsvpStatus} from './model.js';
import {playerAvatarMarkup} from './player-avatar.js';
    export function renderHubFixtures(scheduleData,players,matchRSVPs,esc) {
      const container = document.getElementById('hub-fixtures-list');
      if (!container) return;
      const jbFixtures = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (m.home === 'Joga Bonito' || m.away === 'Joga Bonito') {
            jbFixtures.push({ week: w.week, date: m.date || w.date, match: m });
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
          <div id="hub-match-${esc(m.id)}" class="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm scroll-mt-24">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span class="text-xs bg-yellow-400 text-slate-950 font-black px-2.5 py-1 rounded-md">Week ${w} • ${esc(item.date)}</span>
                <h3 class="text-lg font-black text-white mt-1.5">Joga Bonito ${isHome ? 'vs' : '@'} ${esc(opponent)}</h3>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs bg-emerald-500/10 text-emerald-400 font-bold px-3 py-1.5 rounded-xl border border-emerald-500/20">
                  <i class="fa-solid fa-user-check"></i> ${goingCount} Confirmed
                </span>
                <button onclick="openMatchStatsModal('${esc(m.id)}')" class="bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition-all shadow">
                  <i class="fa-solid fa-futbol"></i> Log Match Stats
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
              ${players.map(p => {
                const status = rsvpStatus(rsvps[p.id]);
                return `
                  <div class="hub-player-card bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-3 text-xs">
                    <div class="flex items-center gap-3 min-w-0">
                      ${playerAvatarMarkup(p,esc)}
                      <div class="min-w-0">
                        <p class="font-bold text-white break-words">${esc(p.name)}</p>
                        <p class="text-[10px] text-slate-400">${esc(p.position)}</p>
                      </div>
                    </div>
                    <div class="grid grid-cols-2 gap-1">
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'going')" class="px-2 py-2 rounded-lg font-extrabold text-[11px] text-center ${status === 'going' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Confirmed</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'maybe')" class="px-2 py-2 rounded-lg font-extrabold text-[11px] text-center ${status === 'maybe' ? 'bg-yellow-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Maybe</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'no')" class="px-2 py-2 rounded-lg font-extrabold text-[11px] text-center ${status === 'no' ? 'bg-red-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Unavailable</button>
                      <button onclick="setPlayerRSVP('${esc(m.id)}', ${p.id}, 'unanswered')" class="px-2 py-2 rounded-lg font-extrabold text-[11px] text-center ${status === 'unanswered' ? 'bg-slate-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">No Response</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }
  
