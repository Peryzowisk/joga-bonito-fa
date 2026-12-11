    export function renderSchedule(scheduleData,isAdminAuthenticated,esc) {
      const container = document.getElementById('schedule-container');
      const filter = document.getElementById('schedule-filter')?.value || 'jb';
      if (!container) return;

      container.innerHTML = scheduleData.map(w => {
        let matchesToDisplay = w.matches;
        if (filter === 'jb') {
          matchesToDisplay = w.matches.filter(m => m.home === 'Joga Bonito' || m.away === 'Joga Bonito');
          if (matchesToDisplay.length === 0) return '';
        } else if (filter === 'cross') {
          matchesToDisplay = w.matches.filter(m => m.isCross);
          if (matchesToDisplay.length === 0) return '';
        }

        return `
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div class="flex items-center gap-2">
                  <h3 class="font-extrabold text-base text-white">Week ${w.week}</h3>
                  <span class="text-xs bg-slate-800 text-yellow-400 font-bold px-2 py-0.5 rounded border border-slate-700">${esc(w.date)}</span>
                </div>
                <p class="text-xs text-slate-400 mt-0.5">${esc(w.note)}</p>
              </div>
            </div>

            <div class="space-y-2.5">
              ${matchesToDisplay.map((m) => {
                const isJB = (m.home === 'Joga Bonito' || m.away === 'Joga Bonito');
                return `
                  <div class="bg-slate-950 border ${isJB ? 'border-yellow-500/40 bg-yellow-500/[0.02]' : 'border-slate-800'} rounded-xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span class="text-[10px] font-bold bg-slate-900 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">Slot ${m.slot} • ${esc(m.date || w.date)} • ${esc(m.time)}</span>

                    <div class="flex items-center justify-center gap-3 w-full sm:w-auto my-2 sm:my-0">
                      <span class="text-xs sm:text-sm font-bold text-white text-right w-36 truncate">${esc(m.home)}</span>
                      
                      <div class="flex items-center gap-1.5 shrink-0">
                        <input type="number" min="0" value="${m.homeScore ?? ''}" ${isAdminAuthenticated ? `onchange="updateMatchScore('${esc(m.id)}', 'homeScore', this.value)"` : 'readonly'} id="home-score-${w.week}-${m.slot}" class="w-10 bg-slate-900 border border-slate-700 text-center text-xs font-black text-white rounded-lg py-1 ${isAdminAuthenticated ? '' : 'opacity-75 cursor-not-allowed'}">
                        <span class="text-slate-500 font-bold">:</span>
                        <input type="number" min="0" value="${m.awayScore ?? ''}" ${isAdminAuthenticated ? `onchange="updateMatchScore('${esc(m.id)}', 'awayScore', this.value)"` : 'readonly'} id="away-score-${w.week}-${m.slot}" class="w-10 bg-slate-900 border border-slate-700 text-center text-xs font-black text-white rounded-lg py-1 ${isAdminAuthenticated ? '' : 'opacity-75 cursor-not-allowed'}">
                      </div>

                      <span class="text-xs sm:text-sm font-bold text-white text-left w-36 truncate">${esc(m.away)}</span>
                    </div>

                    ${isJB ? `
                      <button onclick="openMatchStatsModal('${esc(m.id)}')" class="bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0">
                        <i class="fa-solid fa-futbol"></i> Log Stats
                      </button>
                    ` : '<div class="w-20"></div>'}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }


export function parseMatchDateTime(dateStr, timeStr) {
  if(typeof dateStr!=='string'||typeof timeStr!=='string')return new Date(NaN);
  const [mm, dd, yy] = dateStr.split('.').map(Number);          // "11.10.26"
  const t = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);            // "7:30 PM"
  if(!t||![mm,dd,yy].every(Number.isInteger)||mm<1||mm>12||dd<1||dd>31||Number(t[1])<1||Number(t[1])>12||Number(t[2])>59)return new Date(NaN);
  let hours = parseInt(t[1]) % 12;
  if (t[3].toUpperCase() === 'PM') hours += 12;
  return new Date(2000 + yy, mm - 1, dd, hours, parseInt(t[2]));
}

