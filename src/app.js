import {renderSchedule as renderScheduleView} from './schedule-view.js';
import {renderHubFixtures as renderHub} from './rsvp-view.js';
import {seedPlayers,seedSchedule} from './seed.js';
import { RSVP,rsvpStatus,initialLineup,pitchPosition,normalizeLineup,importSchedule,mergeSchedule,mergePlayers } from './model.js';
import { standings } from './standings.js';
import {teamFixtures,renderMatchday} from './matchday.js';
import {mergedStats,PARTICIPATION} from './analytics.js';
import {renderAnalytics} from './analytics-view.js';
import {lineupExportData,downloadLineupImage} from './lineup-export.js';

    // --- Data Store & State ---
    let activeTab = 'dashboard';
    let isAdminAuthenticated = false;
    let authUser = null, linkedPlayerId = null, authState = 'guest', unsubUser = null, profileShownFor = null;
    const serverCache = {};

    let players=structuredClone(seedPlayers), scheduleData=structuredClone(seedSchedule);
    let matchPlayerStats={}, stableMatchStats={}, matchRSVPs={};
    let legacySchedule = scheduleData;
    let legacyPlayers = players;
    let matchRecords = {}, playerRecords = {}, publishedLineups = {}, savedLineups = {}, legacyRSVPs = {}, stableRSVPs = {};
    const originalWeekById = Object.fromEntries(Object.values(importSchedule(scheduleData)).filter(m=>m.home==='Joga Bonito'||m.away==='Joga Bonito').map(m=>[m.id,m.week]));
    scheduleData = mergeSchedule(legacySchedule, matchRecords);
    const allMatchStats=()=>mergedStats(matchPlayerStats,stableMatchStats,originalWeekById);
    function refreshAnalytics(){renderAnalytics(scheduleData,players,allMatchStats(),matchRSVPs,esc);}
    function refreshRSVPs() {
      matchRSVPs = Object.fromEntries(Object.keys(originalWeekById).map(id => [id, {...legacyRSVPs[originalWeekById[id]], ...stableRSVPs[id]}]));
      for (const [id, responses] of Object.entries(stableRSVPs)) matchRSVPs[id] = {...matchRSVPs[id], ...responses};
      renderDashboardRSVPTracker(); renderHubFixtures(); refreshAnalytics();
      if (activeTab === 'tactics') renderTacticsBoardForMatch();
    }
    function refreshSchedule() {
      scheduleData = mergeSchedule(legacySchedule, matchRecords);
      renderSchedule(); computeStandings(); renderDashboardRSVPTracker(); renderHubFixtures(); refreshAnalytics(); populateTacticsMatchSelector();
      if (activeTab === 'tactics') renderTacticsBoardForMatch();
    }
    function refreshPlayers() {
      players = mergePlayers(legacyPlayers, playerRecords);
      recalculatePlayerOverallTotals(); renderAuthUI(); refreshRSVPs();
    }
    let formationsData = {
      '3-2-1': [
        { role: 'GK', x: 50, y: 88 },
        { role: 'CB', x: 25, y: 65 },
        { role: 'CB', x: 50, y: 70 },
        { role: 'CB', x: 75, y: 65 },
        { role: 'CM', x: 35, y: 40 },
        { role: 'CM', x: 65, y: 40 },
        { role: 'ST', x: 50, y: 20 }
      ],
      '2-3-1': [
        { role: 'GK', x: 50, y: 88 },
        { role: 'DEF', x: 32, y: 68 },
        { role: 'DEF', x: 68, y: 68 },
        { role: 'MID', x: 20, y: 42 },
        { role: 'MID', x: 50, y: 45 },
        { role: 'MID', x: 80, y: 42 },
        { role: 'FWD', x: 50, y: 20 }
      ],
      '3-1-2': [
        { role: 'GK', x: 50, y: 88 },
        { role: 'DEF', x: 25, y: 68 },
        { role: 'DEF', x: 50, y: 72 },
        { role: 'DEF', x: 75, y: 68 },
        { role: 'MID', x: 50, y: 45 },
        { role: 'FWD', x: 35, y: 22 },
        { role: 'FWD', x: 65, y: 22 }
      ],
      '1-4-1': [
        { role: 'GK', x: 50, y: 88 },
        { role: 'DEF', x: 50, y: 75 },
        { role: 'MID', x: 18, y: 45 },
        { role: 'MID', x: 38, y: 40 },
        { role: 'MID', x: 62, y: 40 },
        { role: 'MID', x: 82, y: 45 },
        { role: 'FWD', x: 50, y: 20 }
      ],
      '2-2-2': [
        { role: 'GK', x: 50, y: 88 },
        { role: 'DEF', x: 32, y: 70 },
        { role: 'DEF', x: 68, y: 70 },
        { role: 'MID', x: 35, y: 45 },
        { role: 'MID', x: 65, y: 45 },
        { role: 'FWD', x: 35, y: 20 },
        { role: 'FWD', x: 65, y: 20 }
      ]
    };

    let tacticsState = {};
    const dirtyLineups = new Set();
    let tacticsUndoStack = [];
    let tacticsRedoStack = [];
    let selectedPitchSlot = null;

    // --- Firebase Real-Time Syncing (public data) ---


    function esc(v) {
      return String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function friendlyError(e) {
      const c = (e && e.code) || '';
      const m = (e && e.message) || '';
      if (/permission_denied|permission denied/i.test(c + ' ' + m)) return 'Permission denied: your account is not allowed to do that.';
      if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(c)) return 'Incorrect email or password.';
      if (c === 'auth/too-many-requests') return 'Too many attempts. Wait a few minutes or reset your password.';
      if (c === 'auth/network-request-failed') return 'Network problem. Check your connection and try again.';
      if (c === 'auth/invalid-email') return 'Enter a valid email address.';
      if (c === 'auth/user-disabled') return 'This account has been disabled. Ask your coach.';
      return 'Something went wrong (' + (c || m || 'unknown error') + ').';
    }

    function listen(path, apply) {
      return window.fbOnValue(path, (snap) => { serverCache[path] = snap.val(); apply(snap.val()); },
        (e) => showToast('Could not load ' + path + ': ' + friendlyError(e)));
    }

    function initRealtimeSync() {
      listen('rsvps', v => { legacyRSVPs = v || {}; refreshRSVPs(); });
      listen('rsvpsByMatch', v => { stableRSVPs = v || {}; refreshRSVPs(); });
      listen('scheduleData', v => { if(v) legacySchedule = v; refreshSchedule(); });
      listen('matchesById', v => { matchRecords = v || {}; refreshSchedule(); });
      listen('players', v => { if(v) legacyPlayers = v; refreshPlayers(); });
      listen('playersById', v => { playerRecords = v || {}; refreshPlayers(); });
      listen('publishedLineups', v => { publishedLineups = v || {}; renderDashboardRSVPTracker(); if (!isAdminAuthenticated) tacticsState = {}; if(activeTab==='tactics') renderTacticsBoardForMatch(); });

      listen('matchStatsById', v => {stableMatchStats=v||{}; recalculatePlayerOverallTotals();});
      listen('matchPlayerStats', (v) => { matchPlayerStats = v || {}; recalculatePlayerOverallTotals(); });
    }

    async function saveRemote(path, data, okMsg, onOk) {
      try { await window.fbSet(path, data); if(onOk) onOk(); showToast(okMsg); return true; }
      catch(e) { showToast('Not saved: ' + friendlyError(e)); return false; }
    }
    async function saveRecord(path, patch, fallback, okMsg, onOk) {
      try {
        await window.fbTransaction(path, current => ({...(current || fallback), ...patch}));
        if(onOk) onOk(); showToast(okMsg); return true;
      } catch(e) { showToast('Not saved: ' + friendlyError(e)); return false; }
    }

    // --- Authentication & player profile ---
    function myPlayer() {
      return linkedPlayerId === null ? null : (players.find((p) => String(p.id) === linkedPlayerId) || null);
    }

    let unsubDrafts = null;
    window.onAuthChange = function (user, isCoach) {
      if (unsubUser) { unsubUser(); unsubUser = null; }          // drop the previous account's listener
      authUser = user; isAdminAuthenticated = isCoach; linkedPlayerId = null; profileShownFor = null;
      if(unsubDrafts) unsubDrafts();
      savedLineups = {}; tacticsState = {}; dirtyLineups.clear(); onTacticsMatchChange();
      if(isCoach) unsubDrafts=listen('lineupDrafts', v => {
        savedLineups=v||{}; renderDashboardRSVPTracker();
        for(const id of Object.keys(tacticsState)) if(!dirtyLineups.has(id)) delete tacticsState[id];
        if(activeTab==='tactics') renderTacticsBoardForMatch();
      });
      authState = !user ? 'guest' : (isCoach ? 'coach' : 'loading');
      closeModal('modal-profile');
      if (user && !isCoach) {
        const uid = user.uid;
        unsubUser = window.fbOnValue('userPlayers/' + uid, (snap) => {
          if (!authUser || authUser.uid !== uid) return;
          linkedPlayerId = snap.exists() ? String(snap.val()) : null;
          authState = linkedPlayerId ? 'linked' : 'unlinked';
          renderAuthUI();
        }, (e) => {
          if (!authUser || authUser.uid !== uid) return;
          linkedPlayerId = null; authState = 'unlinked'; renderAuthUI();
          showToast('Could not read your player link: ' + friendlyError(e));
        });
      }
      renderAuthUI();
    };

    function renderAuthUI() {
      const roleEl = document.getElementById('user-role-indicator');
      const btn = document.getElementById('admin-auth-btn');
      const addBtn = document.getElementById('add-player-btn');
      const profBtn = document.getElementById('my-profile-btn');
      const p = myPlayer();
      let txt = 'Viewing as: Guest (log in to set your availability)';
      let cls = 'text-[11px] text-emerald-400 font-medium';
      if (authState === 'coach') { txt = 'Viewing as: COACH (Full Access)'; cls = 'text-[11px] text-yellow-400 font-bold'; }
      else if (authState === 'loading') txt = 'Signing in...';
      else if (authState === 'linked') txt = 'Signed in as ' + (p ? p.name : 'player ' + linkedPlayerId);
      else if (authState === 'unlinked') { txt = 'Account not linked to a player yet. Ask your coach.'; cls = 'text-[11px] text-amber-400 font-medium'; }
      roleEl.className = cls; roleEl.innerText = txt;
      btn.innerHTML = authUser
        ? '<i class="fa-solid fa-right-from-bracket text-[11px]"></i><span>Logout</span>'
        : '<i class="fa-solid fa-lock text-[11px]"></i><span>Login</span>';
      addBtn.classList.toggle('hidden', !isAdminAuthenticated);
      profBtn.classList.toggle('hidden', !(authState === 'linked' && p));
      renderSchedule(); renderRoster(); renderDashboardRSVPTracker();
      if(activeTab==='tactics') renderTacticsBoardForMatch();
      document.querySelectorAll('[data-coach-lineup]').forEach(el=>el.disabled=!isAdminAuthenticated);
      if (authState === 'linked' && p && profileShownFor !== authUser.uid) { profileShownFor = authUser.uid; openMyProfile(); }
    }

    function openMyProfile() {
      const p = myPlayer();
      if (!p) { showToast('Your player profile is not loaded yet.'); return; }
      document.getElementById('profile-body').innerHTML = `
        <div class="flex items-center gap-3">
          <img src="${esc(p.photo)}" class="w-16 h-16 rounded-xl object-cover border border-slate-700" onerror="this.src='https://placehold.co/150x150/1e293b/ffffff?text=JB'">
          <div>
            <span class="text-xs bg-yellow-400 text-slate-950 font-black px-1.5 py-0.5 rounded">#${esc(p.number)}</span>
            <h4 class="font-bold text-white text-lg mt-1">${esc(p.name)}</h4>
            <p class="text-xs text-slate-400 font-semibold">${esc(p.position)} • ${esc(p.status)}</p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2 text-center">
          <div class="bg-slate-950 p-2 rounded-xl border border-slate-800"><span class="block text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Goals</span><span class="text-lg font-black text-white">${Number(p.goals) || 0}</span></div>
          <div class="bg-slate-950 p-2 rounded-xl border border-slate-800"><span class="block text-[10px] font-bold text-blue-400 uppercase tracking-wider">Assists</span><span class="text-lg font-black text-white">${Number(p.assists) || 0}</span></div>
        </div>`;
      openModal('modal-profile');
    }

    function requestAdminAccess() {
      if (authUser) window.fbLogout().catch((e) => showToast(friendlyError(e)));
      else openModal('modal-admin-pin');
    }

    async function verifyPinCode() {
      const email = document.getElementById('admin-email-input').value.trim();
      const pw = document.getElementById('admin-pin-input').value;
      const btn = document.getElementById('login-submit-btn');
      if (!email || !pw) { showToast('Enter your email and password.'); return; }
      btn.disabled = true; btn.innerText = 'Signing in...';
      try {
        await window.fbLogin(email, pw);
        closeModal('modal-admin-pin');
        document.getElementById('admin-pin-input').value = '';
        showToast('Signed in.');
      } catch (e) {
        showToast(friendlyError(e));
      } finally {
        btn.disabled = false; btn.innerText = 'Login';
      }
    }

    async function resetPassword() {
      const email = document.getElementById('admin-email-input').value.trim();
      if (!email) { showToast('Type your email first, then tap the link again.'); return; }
      try {
        await window.fbReset(email);
        showToast('If this email has an account, a password email is on its way.');
      } catch (e) {
        showToast(friendlyError(e));
      }
    }

    function verifyAdminAction(callback) {
      if (isAdminAuthenticated) callback();
      else if (authUser) showToast('Only the coach can do that.');
      else openModal('modal-admin-pin');
    }

    // --- Initialization on Load ---
    window.onload = function() {
      recalculatePlayerOverallTotals();
      renderDashboardRSVPTracker();
      populateTacticsMatchSelector();
      renderTacticsBoardForMatch();
      renderHubFixtures();
      renderSchedule();
      computeStandings();
    };

    // --- Navigation ---
    function switchTab(tabId) {
      activeTab = tabId;
      document.querySelectorAll('.tab-view').forEach(el => el.classList.add('hidden'));
      document.getElementById(`view-${tabId}`).classList.remove('hidden');

      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.className = "nav-btn px-3 py-2 rounded-lg text-xs font-bold transition-all text-slate-300 hover:text-white hover:bg-slate-800";
      });
      const activeNav = document.getElementById(`nav-${tabId}`);
      if (activeNav) activeNav.className = "nav-btn px-3 py-2 rounded-lg text-xs font-bold transition-all bg-yellow-500 text-slate-950 shadow";

      document.querySelectorAll('.mob-nav-btn').forEach(btn => {
        btn.className = "mob-nav-btn px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap text-slate-300 hover:bg-slate-800";
      });
      const activeMobNav = document.getElementById(`mob-nav-${tabId}`);
      if (activeMobNav) activeMobNav.className = "mob-nav-btn px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap bg-yellow-500 text-slate-950";

      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (tabId === 'standings') computeStandings();
      if (tabId === 'analytics') refreshAnalytics();
      if (tabId === 'schedule') renderSchedule();
      if (tabId === 'hub') renderHubFixtures();
      if (tabId === 'dashboard') { renderDashboardRSVPTracker(); }
      if (tabId === 'tactics') {
        populateTacticsMatchSelector();
        renderTacticsBoardForMatch();
      }
    }

    function openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
    }

    function closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (modal) {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
      }
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      const msgEl = document.getElementById('toast-msg');
      if (toast && msgEl) {
        msgEl.innerText = msg;
        toast.classList.remove('translate-y-20', 'opacity-0');
        setTimeout(() => {
          toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
      }
    }

    // --- Roster & Stats ---
    function recalculatePlayerOverallTotals() {
      players.forEach(p => {
        p.goals = 0;
        p.assists = 0;
      });

      Object.values(allMatchStats()).forEach(weekStats => {
        if (!weekStats) return;
        Object.entries(weekStats).forEach(([pId, stat]) => {
          if (!stat) return;
          const player = players.find(p => p.id == pId);
          if (player) {
            player.goals += stat.goals || 0;
            player.assists += stat.assists || 0;
          }
        });
      });

      refreshAnalytics();
      renderRoster();
    }

    function renderRoster() {
      const grid = document.getElementById('roster-grid');
      if (!grid) return;

      grid.innerHTML = players.map(p => `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3 relative group">
          <div class="flex items-center space-x-3">
            <img src="${esc(p.photo)}" class="w-14 h-14 rounded-xl object-cover border border-slate-700" onerror="this.src='https://placehold.co/150x150/1e293b/ffffff?text=JB'">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs bg-yellow-400 text-slate-950 font-black px-1.5 py-0.5 rounded">#${esc(p.number)}</span>
                <h4 class="font-bold text-white text-base">${esc(p.name)}</h4>
              </div>
              <p class="text-xs text-slate-400 font-semibold mt-0.5">${esc(p.position)} • <span class="${p.status === 'Active' ? 'text-emerald-400' : 'text-red-400'}">${esc(p.status)}</span></p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-center">
            <div class="bg-slate-950 p-2 rounded-xl border border-slate-800">
              <span class="block text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Goals</span>
              <span class="text-lg font-black text-white">${p.goals || 0}</span>
            </div>
            <div class="bg-slate-950 p-2 rounded-xl border border-slate-800">
              <span class="block text-[10px] font-bold text-blue-400 uppercase tracking-wider">Assists</span>
              <span class="text-lg font-black text-white">${p.assists || 0}</span>
            </div>
          </div>
          ${isAdminAuthenticated ? `
            <div class="flex flex-wrap justify-end gap-2 pt-1">
              <button onclick="editPlayer(${p.id})" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-yellow-400 font-bold rounded-lg transition-colors flex items-center gap-1">
                <i class="fa-solid fa-pen-to-square"></i> Edit
              </button>
            </div>
      ` : ''}
        </div>
      `).join('');
    }

    function editPlayer(id) {
      verifyAdminAction(() => {
        const p = players.find(x => x.id === id);
        if (!p) return;
        document.getElementById('player-edit-id').value = p.id;
        document.getElementById('player-name-input').value = p.name;
        document.getElementById('player-pos-input').value = p.position;
        document.getElementById('player-number-input').value = p.number;
        document.getElementById('player-status-input').value = p.status;
        document.getElementById('player-photo-input').value = p.photo || '';
        openModal('modal-add-player');
      });
    }

    function savePlayer() {
      const id = document.getElementById('player-edit-id').value;
      const name = document.getElementById('player-name-input').value.trim();
      const position = document.getElementById('player-pos-input').value;
      const number = document.getElementById('player-number-input').value;
      const status = document.getElementById('player-status-input').value;
      const photo = document.getElementById('player-photo-input').value.trim();

      if (!name) { showToast('Please enter a player name'); return; }

      if (!isAdminAuthenticated || !Object.hasOwn(serverCache,'players') || !Object.hasOwn(serverCache,'playersById')) { showToast('Wait for the roster to load.'); return; }
      const existing = players.find(p => String(p.id) === id);
      if(existing && !serverCache.players && !playerRecords[id] && !confirm('This is a sample player. Save this player to the database?')) return;
      const playerId = existing?.id ?? Number(crypto.getRandomValues(new Uint32Array(2)).join('').slice(0,15));
      const patch = {id:playerId, name, position, number:number || '0', status, photo:photo || 'https://placehold.co/150x150/1e293b/ffffff?text='+encodeURIComponent(name.charAt(0))};
      saveRecord('playersById/'+playerId, patch, existing || {}, 'Player saved.', () => closeModal('modal-add-player'));

    }

    // --- Match Stats (Coach Only) ---
    let matchStatsBaseline={};
    function openMatchStatsModal(id) {
      verifyAdminAction(() => {
        const match=teamFixtures(scheduleData).find(m=>m.id===id);
        if(!match || match.kickoff>new Date()){showToast('Record participation after kickoff.');return;}
        document.getElementById('stats-match-id').value=id;
        document.getElementById('stats-match-info').innerText='Week '+match.week+' • vs '+match.opponent+' • '+match.date;
        const current=allMatchStats()[id]||{};
        matchStatsBaseline=structuredClone(current);
        document.getElementById('match-stats-players-list').innerHTML=players.map(p=>{
          const stat=current[p.id]||{};
          return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2"><p class="font-bold text-white text-xs">${esc(p.name)} · #${esc(p.number)}</p><div class="flex flex-wrap gap-3 items-center"><label class="text-xs text-slate-400">Participation <select id="stats-participation-${p.id}" class="bg-slate-900 text-white rounded-lg p-1.5">${Object.entries(PARTICIPATION).map(([v,label])=>`<option value="${v}" ${stat.participation===v?'selected':''}>${label}</option>`).join('')}</select></label><label class="text-xs text-slate-400">Goals <input id="stats-goals-${p.id}" type="number" min="0" value="${Number(stat.goals)||0}" class="w-12 bg-slate-900 text-white p-1 rounded"></label><label class="text-xs text-slate-400">Assists <input id="stats-assists-${p.id}" type="number" min="0" value="${Number(stat.assists)||0}" class="w-12 bg-slate-900 text-white p-1 rounded"></label></div></div>`;
        }).join('');
        openModal('modal-match-stats');
      });
    }

    async function saveMatchStats() {
      const id=document.getElementById('stats-match-id').value;
      if(!id || !isAdminAuthenticated) return;
      const match=teamFixtures(scheduleData).find(m=>m.id===id);
      if(!match || match.kickoff>new Date()) return;
      if(!Object.hasOwn(serverCache,'matchStatsById') || !Object.hasOwn(serverCache,'matchPlayerStats')){showToast('Wait for match statistics to load.');return;}
      const changes={}; const prior=matchStatsBaseline;
      for(const p of players){
        if(!document.getElementById('stats-goals-'+p.id))continue;
        const goals=Number(document.getElementById('stats-goals-'+p.id).value);
        const assists=Number(document.getElementById('stats-assists-'+p.id).value);
        const participation=document.getElementById('stats-participation-'+p.id).value;
        if(!Number.isInteger(goals)||goals<0||!Number.isInteger(assists)||assists<0||!Object.hasOwn(PARTICIPATION,participation)){showToast('Check participation and scores.');return;}
        if((goals||assists)&&['attended','absent'].includes(participation)){showToast(p.name+': goals and assists require a playing appearance.');return;}
        const old=prior[p.id]||{};
        const path='matchStatsById/'+id+'/'+p.id+'/';
        if(goals!==(Number(old.goals)||0)) changes[path+'goals']=goals;
        if(assists!==(Number(old.assists)||0)) changes[path+'assists']=assists;
        if(participation!==(old.participation||'unknown')) changes[path+'participation']=participation;
      }
      if(!Object.keys(changes).length){closeModal('modal-match-stats');return;}
      try{await window.fbUpdate(changes);showToast('Match participation saved.');closeModal('modal-match-stats');}
      catch(e){showToast('Not saved: '+friendlyError(e));}
    }

    // --- RSVPs (own availability only; enforced again by database rules) ---
    async function setPlayerRSVP(week, playerId, status) {
      if (!authUser) { showToast('Log in to set your availability.'); openModal('modal-admin-pin'); return; }
      if (!isAdminAuthenticated) {
        if (authState === 'loading') { showToast('Still signing in... try again in a moment.'); return; }
        if (linkedPlayerId === null) { showToast('Your account is not linked to a player yet. Ask your coach.'); return; }
        if (String(playerId) !== linkedPlayerId) { showToast('You can only change your own availability.'); return; }
      }
      if (!Object.hasOwn(RSVP,status) || !scheduleData.some(w=>w.matches.some(m=>m.id===week && (m.home==='Joga Bonito'||m.away==='Joga Bonito')))) return;
      await saveRemote('rsvpsByMatch/' + week + '/' + playerId, status, 'Availability saved.', () => {
        renderDashboardRSVPTracker(); renderHubFixtures(); refreshAnalytics();
        if (activeTab === 'tactics') renderTacticsBoardForMatch();
      });
    }


    function renderDashboardRSVPTracker(){renderMatchday({schedule:scheduleData,players,responses:matchRSVPs,drafts:savedLineups,published:publishedLineups,coach:isAdminAuthenticated,formations:formationsData,esc});}
    function selectMatchday(id){document.getElementById('matchday-select').dataset.selection=id;renderDashboardRSVPTracker();}
    function openMatchdayHub(){const id=document.getElementById('matchday-select').value;switchTab('hub');document.getElementById('hub-match-'+id)?.scrollIntoView({behavior:'smooth',block:'start'});}
    function openMatchdayTactics(){const id=document.getElementById('matchday-select').value;switchTab('tactics');document.getElementById('tactics-match-select').value=id;onTacticsMatchChange();}

    // --- Schedule & Scores Rendering ---
    function renderSchedule(){ renderScheduleView(scheduleData,isAdminAuthenticated,esc); }
    function updateMatchScore(id, field, raw) {
      verifyAdminAction(() => {
        if(!Object.hasOwn(serverCache,'scheduleData') || !Object.hasOwn(serverCache,'matchesById')) { showToast('Wait for the schedule to load.'); return; }
        const match = scheduleData.flatMap(w=>w.matches).find(m=>m.id===id);
        if (!match || !['homeScore','awayScore'].includes(field)) return;
        const value = raw === '' ? '' : Number(raw);
        if (value !== '' && (!Number.isInteger(value) || value < 0)) { showToast('Enter a nonnegative whole score.'); return; }
        saveRecord('matchesById/'+id, {[field]:value}, match, 'Match score saved.');
      });
    }

    // --- Standings ---
    // A match counts only when both scores are filled in
function computeStandings() {
  const table = standings(scheduleData);
  renderStandingsTable('league-standings-body', table);
  const rankEl = document.getElementById('dash-divb-rank');
  if (rankEl) rankEl.innerText = '#' + (table.findIndex(s => s.team === 'Joga Bonito') + 1);
}

    function renderStandingsTable(tbodyId, sortedList) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;

  const formColors = {
    W: 'bg-emerald-600 text-white',
    D: 'bg-amber-500 text-slate-950',
    L: 'bg-rose-600 text-white'
  };

  tbody.innerHTML = sortedList.map((s, idx) => {
    const rank = idx + 1;

    const isJB = s.team === 'Joga Bonito';

    const formHtml = s.form.length
      ? `<div class="flex items-center justify-center gap-1">
          ${s.form.map(f => `
            <span title="Wk ${f.week}: ${f.teamScore}-${f.oppScore}"
                  class="w-5 h-5 rounded inline-flex items-center justify-center text-[10px] font-black ${formColors[f.outcome]}">
              ${f.outcome}
            </span>`).join('')}
        </div>`
      : '-';

    return `
      <tr class="${isJB ? 'bg-yellow-500/10 font-bold text-yellow-300' : ''} border-b border-slate-800/60">
        <td class="p-3.5 text-center font-black text-slate-400">${rank}</td>
        <td class="p-3.5 font-bold text-white">${esc(s.team)}</td>
        <td class="p-3.5 text-center text-slate-300">${s.gp}</td>
        <td class="p-3.5 text-center text-slate-300">${s.w}</td>
        <td class="p-3.5 text-center text-slate-300">${s.d}</td>
        <td class="p-3.5 text-center text-slate-300">${s.l}</td>
        <td class="p-3.5 text-center text-slate-300">${s.gf}</td>
        <td class="p-3.5 text-center text-slate-300">${s.ga}</td>
        <td class="p-3.5 text-center font-bold ${s.gd > 0 ? 'text-emerald-400' : (s.gd < 0 ? 'text-red-400' : 'text-slate-400')}">${s.gd > 0 ? '+' + s.gd : s.gd}</td>
        <td class="p-3.5 text-center font-black text-white bg-slate-950/40">${s.pts}</td>
        <td class="p-3.5 text-center">${formHtml}</td>
      </tr>
    `;
  }).join('');
}

    // --- Tactics Board & Free Swapping Engine ---
    function populateTacticsMatchSelector() {
      const select = document.getElementById('tactics-match-select');
      if (!select) return;

      const jbMatches = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (m.home === 'Joga Bonito' || m.away === 'Joga Bonito') {
            const opp = m.home === 'Joga Bonito' ? m.away : m.home;
            jbMatches.push({ id:m.id, week: w.week, date: w.date, label: `Week ${w.week} (${esc(w.date)}) vs ${esc(opp)}` });
          }
        });
      });

      const prior = select.value;
      select.innerHTML = jbMatches.map(item => `<option value="${esc(item.id)}">${item.label}</option>`).join('');
      if (jbMatches.some(m=>m.id===prior)) select.value=prior;
      else if(prior) onTacticsMatchChange();
    }

    function getCurrentTacticsWeek() {
      const select = document.getElementById('tactics-match-select');
      return select?.value || '';
    }

    function getOrCreateTacticsState(week) {
      if (!tacticsState[week] || !dirtyLineups.has(week)) {
        const saved = isAdminAuthenticated ? savedLineups[week] || publishedLineups[week] : publishedLineups[week];
        tacticsState[week] = saved ? normalizeLineup(saved) : initialLineup(players, matchRSVPs[week] || {});
      }
      return tacticsState[week];
    }

    function saveTacticsStateSnapshot(week) {
      dirtyLineups.add(week);
      const current = tacticsState[week];
      if (!current) return;
      tacticsUndoStack.push(JSON.parse(JSON.stringify(current)));
      tacticsRedoStack = [];
    }

    function undoTactics() {
      if (!isAdminAuthenticated) return;
      if (tacticsUndoStack.length === 0) { showToast("Nothing to undo"); return; }
      const week = getCurrentTacticsWeek();
      dirtyLineups.add(week);
      tacticsRedoStack.push(JSON.parse(JSON.stringify(tacticsState[week])));
      tacticsState[week] = tacticsUndoStack.pop();
      renderTacticsBoardForMatch();
      showToast("Undone");
    }

    function redoTactics() {
      if (!isAdminAuthenticated) return;
      if (tacticsRedoStack.length === 0) { showToast("Nothing to redo"); return; }
      const week = getCurrentTacticsWeek();
      dirtyLineups.add(week);
      tacticsUndoStack.push(JSON.parse(JSON.stringify(tacticsState[week])));
      tacticsState[week] = tacticsRedoStack.pop();
      renderTacticsBoardForMatch();
      showToast("Redone");
    }

    function onTacticsMatchChange() {
      tacticsUndoStack = [];
      tacticsRedoStack = [];
      selectedPitchSlot = null; draggedBenchPlayerId=null;
      renderTacticsBoardForMatch();
    }

    function setFormation(formKey) {
      if (!isAdminAuthenticated || !formationsData[formKey]) return;
      const id=getCurrentTacticsWeek(); const state=getOrCreateTacticsState(id);
      saveTacticsStateSnapshot(id); state.formation=formKey;
      renderTacticsBoardForMatch();
    }

    function resetTacticsBoard() {
      if (!isAdminAuthenticated) return;
      const week = getCurrentTacticsWeek();
      saveTacticsStateSnapshot(week);
      tacticsState[week] = initialLineup(players, matchRSVPs[week] || {});
      selectedPitchSlot = null;
      renderTacticsBoardForMatch();
      showToast("Lineup reset to default RSVPs.");
    }

    function swapPitchSides() {
      if (!isAdminAuthenticated) return;
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      saveTacticsStateSnapshot(week);
      state.flipped = !state.flipped;
      renderTacticsBoardForMatch();
      showToast("Pitch sides swapped.");
    }

    function renderTacticsBoardForMatch() {
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      const rsvps = matchRSVPs[week] || {};
      const formKey = formationsData[state.formation] ? state.formation : '2-3-1';
      document.getElementById('formation-select').value = formKey;
      const posList = formationsData[formKey].map(pos=>pitchPosition(pos,state.flipped));

      const starterCount = state.starters.filter(id => id !== null && rsvpStatus(rsvps[id]) === 'going').length;
      const counterEl = document.getElementById('tactics-status-counter');
      const warningEl = document.getElementById('tactics-warning-badge');

      const stateLabel=document.getElementById('lineup-state');
      if(stateLabel) stateLabel.textContent = isAdminAuthenticated ? (dirtyLineups.has(week)?'Unsaved changes':savedLineups[week]?'Saved draft':publishedLineups[week]?'Published lineup':'Suggested lineup') : publishedLineups[week]?'Published lineup':'Suggested confirmed players (not published)';
      if (counterEl) counterEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${starterCount} of 7 confirmed starters • ${state.bench.filter(id=>rsvpStatus(rsvps[id])!=='no').length} in pool`;
      if (warningEl) {
        if (starterCount < 7) warningEl.classList.remove('hidden');
        else warningEl.classList.add('hidden');
      }

      const pitchContainer = document.getElementById('pitch-tokens-container');
      if (pitchContainer) {
        pitchContainer.innerHTML = posList.map((pos, idx) => {
          const pId = state.starters[idx];
          const player = pId ? players.find(x => x.id == pId) : null;
          const isSelected = selectedPitchSlot === idx;

          return `
            <div class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer select-none"
                 style="left: ${pos.x}%; top: ${pos.y}%;"
                 onclick="onPitchSlotClick(${idx})"
                 ondragover="event.preventDefault()"
                 ondrop="onPitchDrop(event, ${idx})">
              <div class="tactics-token-circle w-12 h-12 rounded-full ${isSelected ? 'ring-4 ring-yellow-300 scale-110' : ''} ${player ? (pos.role==='GK'?'bg-sky-400 text-slate-950':'bg-yellow-400 text-slate-950') : 'bg-slate-800/80 text-slate-400 border-2 border-dashed border-slate-600'} font-black text-xs flex items-center justify-center shadow-2xl transition-all relative">
                ${player ? '#' + esc(player.number) : pos.role}
              </div>
              <div class="tactics-token-caption bg-slate-950/90 text-yellow-300 border border-yellow-500/40 text-[10px] font-extrabold rounded-md mt-1 shadow" title="${player?esc(player.name):'Open slot'}">
                <span class="tactics-name">${player ? esc(player.name) : 'Open slot'}</span>
                <span class="tactics-role-status">${pos.role} · ${player?RSVP[rsvpStatus(rsvps[player.id])]:'Empty'}</span>
              </div>
              ${player&&isAdminAuthenticated?`<button onclick="event.stopPropagation(); removeStarter(${idx})" class="text-[10px] bg-slate-950 text-slate-300 rounded px-1" aria-label="Remove starter">Remove</button>`:''}
            </div>
          `;
        }).join('');
      }

      const unavailable=document.getElementById('tactics-unavailable-container');
      if(unavailable) unavailable.innerHTML=players.filter(p=>rsvpStatus(rsvps[p.id])==='no').map(p=>`<p class="text-xs text-slate-300 bg-slate-950 p-2 rounded-lg">#${esc(p.number)} · ${esc(p.name)} ${state.starters.includes(p.id)?'· currently selected':''}</p>`).join('')||'<p class="text-xs text-slate-500">None</p>';
      const benchContainer = document.getElementById('tactics-bench-container');
      if (benchContainer) {
        let html = '';
        const sortedPool = [...state.bench].filter(id=>rsvpStatus(rsvps[id])!=='no').sort((aId, bId) => {
          const aStat = rsvpStatus(rsvps[aId]);
          const bStat = rsvpStatus(rsvps[bId]);
          const weight = { 'going': 1, 'maybe': 2, 'unanswered': 3, 'no': 4 };
          return (weight[aStat] || 2) - (weight[bStat] || 2);
        });

        if (sortedPool.length === 0) {
          html += '<p class="text-xs text-slate-500 italic px-1">Bench is empty</p>';
        } else {
          sortedPool.forEach(pId => {
            const p = players.find(x => x.id == pId);
            if (!p) return;
            const rsvp = rsvpStatus(rsvps[p.id]);
            let badgeColor = 'bg-emerald-500/10 text-emerald-400';
            let badgeText = RSVP[rsvp];
            if (rsvp === 'unanswered') badgeColor = 'bg-slate-700 text-slate-300';
            if (rsvp === 'maybe') { badgeColor = 'bg-yellow-500/10 text-yellow-400'; badgeText = 'Maybe'; }
            else if (rsvp === 'no') { badgeColor = 'bg-red-500/10 text-red-400'; badgeText = "Unavailable"; }

            html += `
              <div class="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs cursor-pointer hover:border-slate-700 transition-all"
                   draggable="true"
                   ondragstart="onBenchDragStart(event, ${p.id})"
                   onclick="onBenchItemClick(${p.id})">
                <div class="flex items-center gap-2">
                  <span class="w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-400 font-extrabold text-[10px] flex items-center justify-center">#${esc(p.number)}</span>
                  <div>
                    <p class="font-bold text-white">${esc(p.name)}</p>
                    <p class="text-[9px] text-slate-400">${esc(p.position)}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-[9px] ${badgeColor} font-bold px-2 py-0.5 rounded">${badgeText}</span>
                  <button onclick="event.stopPropagation(); addPlayerToPitch(${p.id})" title="Move to Pitch" class="text-slate-400 hover:text-yellow-400 p-1">
                    <i class="fa-solid fa-arrow-up"></i>
                  </button>
                </div>
              </div>
            `;
          });
        }
        benchContainer.innerHTML = html;
      }
    }

    let draggedBenchPlayerId = null;
    function onBenchDragStart(e,pId){if(isAdminAuthenticated && rsvpStatus(matchRSVPs[getCurrentTacticsWeek()]?.[pId])!=='no')draggedBenchPlayerId=pId;}
    function onPitchDrop(e, slotIdx) {
      if (!isAdminAuthenticated) return;
      e.preventDefault();
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      saveTacticsStateSnapshot(week);
      const occupantId = state.starters[slotIdx];

      if (draggedBenchPlayerId !== null && state.bench.includes(draggedBenchPlayerId) && rsvpStatus(matchRSVPs[week]?.[draggedBenchPlayerId])!=='no') {
        state.bench = state.bench.filter(id => id !== draggedBenchPlayerId);
        if (occupantId) state.bench.push(occupantId);
        state.starters[slotIdx] = draggedBenchPlayerId;
        draggedBenchPlayerId = null;
        renderTacticsBoardForMatch();
      }
    }

    function onPitchSlotClick(slotIdx) {
      if (!isAdminAuthenticated) return;
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      if (selectedPitchSlot === null) {
        selectedPitchSlot = slotIdx;
        renderTacticsBoardForMatch();
      } else if (typeof selectedPitchSlot === 'number') {
        saveTacticsStateSnapshot(week);
        const temp = state.starters[selectedPitchSlot];
        state.starters[selectedPitchSlot] = state.starters[slotIdx];
        state.starters[slotIdx] = temp;
        selectedPitchSlot = null;
        renderTacticsBoardForMatch();
      } else if (selectedPitchSlot && selectedPitchSlot.benchId) {
        const pId = selectedPitchSlot.benchId;
        if(rsvpStatus(matchRSVPs[week]?.[pId])==='no') { selectedPitchSlot=null;return; }
        saveTacticsStateSnapshot(week);
        state.bench = state.bench.filter(id => id !== pId);
        const occupantId = state.starters[slotIdx];
        if (occupantId) state.bench.push(occupantId);
        state.starters[slotIdx] = pId;
        selectedPitchSlot = null;
        renderTacticsBoardForMatch();
      }
    }

    function onBenchItemClick(pId) {
      if (!isAdminAuthenticated || rsvpStatus(matchRSVPs[getCurrentTacticsWeek()]?.[pId])==='no') return;
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      if (selectedPitchSlot !== null && typeof selectedPitchSlot === 'number') {
        saveTacticsStateSnapshot(week);
        state.bench = state.bench.filter(id => id !== pId);
        const occupantId = state.starters[selectedPitchSlot];
        if (occupantId) state.bench.push(occupantId);
        state.starters[selectedPitchSlot] = pId;
        selectedPitchSlot = null;
        renderTacticsBoardForMatch();
      } else {
        selectedPitchSlot = { benchId: pId };
        renderTacticsBoardForMatch();
      }
    }

    function removeStarter(idx){
      if(!isAdminAuthenticated || idx<0 || idx>6)return;
      const id=getCurrentTacticsWeek(),state=getOrCreateTacticsState(id);
      if(state.starters[idx]==null)return;
      saveTacticsStateSnapshot(id);state.bench.push(state.starters[idx]);state.starters[idx]=null;selectedPitchSlot=null;renderTacticsBoardForMatch();
    }
    function addPlayerToPitch(pId) {
      if (!isAdminAuthenticated || rsvpStatus(matchRSVPs[getCurrentTacticsWeek()]?.[pId])==='no') return;
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      if(!state.bench.includes(pId))return;
      const emptyIdx = state.starters.findIndex(id => id === null);
      saveTacticsStateSnapshot(week);
      state.bench = state.bench.filter(id => id !== pId);
      if (emptyIdx !== -1) {
        state.starters[emptyIdx] = pId;
      } else {
        state.bench.push(pId);
        showToast('Select a pitch slot to replace when the seven are full.');
      }
      renderTacticsBoardForMatch();
    }


    // --- Next Fixture (auto) ---
    async function exportLineup(){
      const id=getCurrentTacticsWeek(),match=teamFixtures(scheduleData).find(m=>m.id===id);
      if(!match)return;
      const state=getOrCreateTacticsState(id);
      const label=dirtyLineups.has(id)?'UNSAVED DRAFT':isAdminAuthenticated&&savedLineups[id]?'SAVED LINEUP':publishedLineups[id]?'PUBLISHED LINEUP':'SUGGESTED LINEUP';
      try{await downloadLineupImage(lineupExportData(match,state,formationsData[state.formation]||formationsData['2-3-1'],players,label),'joga-bonito-'+id+'.png');showToast('Lineup image exported.');}
      catch(e){showToast('Could not export lineup: '+e.message);}
    }
    // --- Hub Fixtures ---
    function renderHubFixtures(){ renderHub(scheduleData,players,matchRSVPs,esc); }
    async function persistLineup(publish=false) {
      if (!isAdminAuthenticated) return;
      const id=getCurrentTacticsWeek(); if(!id) return;
      const state=getOrCreateTacticsState(id);
      const snapshot=structuredClone(state);
      if(publish && snapshot.starters.some(p=>p==null || rsvpStatus(matchRSVPs[id]?.[p])!=='going')) {
        showToast('Publishing requires seven confirmed starters.'); return;
      }
      let ok;
      if(publish) {
        try {
          await window.fbUpdate({['publishedLineups/'+id]:snapshot,['lineupDrafts/'+id]:snapshot});
          showToast('Lineup published.'); ok=true;
        } catch(e) { showToast('Not saved: '+friendlyError(e)); }
      } else ok=await saveRemote('lineupDrafts/'+id,snapshot,'Draft lineup saved.');
      if(ok) {savedLineups[id]=snapshot; if(publish)publishedLineups[id]=snapshot; renderDashboardRSVPTracker();}
      if(ok && JSON.stringify(tacticsState[id])===JSON.stringify(snapshot)) { dirtyLineups.delete(id); renderTacticsBoardForMatch(); }
    }

Object.assign(window, {initRealtimeSync,verifyAdminAction,switchTab,openModal,closeModal,openMyProfile,requestAdminAccess,verifyPinCode,resetPassword,editPlayer,savePlayer,openMatchStatsModal,saveMatchStats,setPlayerRSVP,renderSchedule,updateMatchScore,undoTactics,redoTactics,onTacticsMatchChange,setFormation,resetTacticsBoard,swapPitchSides,onBenchDragStart,onPitchDrop,onPitchSlotClick,onBenchItemClick,addPlayerToPitch,persistLineup,selectMatchday,openMatchdayTactics,openMatchdayHub,exportLineup,removeStarter});
