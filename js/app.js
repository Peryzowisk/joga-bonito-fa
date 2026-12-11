    // --- Data Store & State ---
    let activeTab = 'dashboard';
    let isAdminAuthenticated = false;
    let authUser = null, linkedPlayerId = null, authState = 'guest', unsubUser = null, profileShownFor = null;
    const serverCache = {};

    // No fictional roster is shown while Firebase is loading or unavailable.
    // The authoritative squad comes from Firebase; never present fictional fallback players.
    let players = [];

    let matchPlayerStats = {};   // filled from the database only

    let matchRSVPs = {}; // read-only legacy
    let matchRSVPsById = {};
    let savedLineups = {}; // published records
    let dirtyLineupWeeks = new Set();
    let rosterLoaded = false;
    let draftLineups = {}, unsubDrafts = null;

    let scheduleData = [
      {
        week: 1, date: "11.03.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Dangerous Noodlez", away: "The MonSTARS (VSA)", homeScore: 2, awayScore: 1, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Poskin Jets", away: "Wrexham A.F.C.", homeScore: 3, awayScore: 2, isCross: false },
          { slot: 3, time: "7:30 PM", home: "JV Team", away: "RLCF B", homeScore: 1, awayScore: 1, isCross: false },
          { slot: 4, time: "8:30 PM", home: "Rice Lake CF", away: "Sharknado", homeScore: 4, awayScore: 2, isCross: false },
          { slot: 5, time: "9:30 PM", home: "Joga Bonito", away: "Left Bench FC", homeScore: 4, awayScore: 1, isCross: false }
        ],
        byes: ["Beercelona", "Guardians U18B"]
      },
      {
        week: 2, date: "11.10.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Wrexham A.F.C.", away: "Guardians U18B", homeScore: 2, awayScore: 0, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Beercelona", away: "Sharknado", homeScore: 3, awayScore: 1, isCross: false },
          { slot: 3, time: "7:30 PM", home: "Joga Bonito", away: "The MonSTARS (VSA)", homeScore: 3, awayScore: 0, isCross: false },
          { slot: 4, time: "8:30 PM", home: "Left Bench FC", away: "JV Team", homeScore: 1, awayScore: 2, isCross: false },
          { slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "Poskin Jets", homeScore: 2, awayScore: 2, isCross: false }
        ],
        byes: ["Dangerous Noodlez", "RLCF B"]
      },
      {
        week: 3, date: "11.17.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "The MonSTARS (VSA)", away: "Left Bench FC", homeScore: 1, awayScore: 1, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Poskin Jets", away: "Guardians U18B", homeScore: 3, awayScore: 1, isCross: false },
          { slot: 3, time: "7:30 PM", home: "Beercelona", away: "Rice Lake CF", homeScore: 4, awayScore: 2, isCross: false },
          { slot: 4, time: "8:30 PM", home: "Dangerous Noodlez", away: "RLCF B", homeScore: 2, awayScore: 0, isCross: false },
          { slot: 5, time: "9:30 PM", home: "JV Team", away: "Joga Bonito", homeScore: 1, awayScore: 3, isCross: false }
        ],
        byes: ["Wrexham A.F.C.", "Sharknado"]
      },
      {
        week: 4, date: "11.24.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Sharknado", away: "Wrexham A.F.C.", homeScore: 1, awayScore: 3, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Guardians U18B", away: "Rice Lake CF", homeScore: 0, awayScore: 2, isCross: false },
          { slot: 3, time: "7:30 PM", home: "RLCF B", away: "The MonSTARS (VSA)", homeScore: 2, awayScore: 2, isCross: false },
          { slot: 4, time: "8:30 PM", home: "Beercelona", away: "Poskin Jets", homeScore: 3, awayScore: 1, isCross: false },
          { slot: 5, time: "9:30 PM", home: "Dangerous Noodlez", away: "JV Team", homeScore: 2, awayScore: 1, isCross: false }
        ],
        byes: ["Joga Bonito", "Left Bench FC"]
      },
      {
        week: 5, date: "12.01.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Dangerous Noodlez", away: "Left Bench FC", homeScore: 3, awayScore: 0, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Guardians U18B", away: "Sharknado", homeScore: 1, awayScore: 2, isCross: false },
          { slot: 3, time: "7:30 PM", home: "The MonSTARS (VSA)", away: "JV Team", homeScore: 0, awayScore: 2, isCross: false },
          { slot: 4, time: "8:30 PM", home: "RLCF B", away: "Joga Bonito", homeScore: 1, awayScore: 4, isCross: false },
          { slot: 5, time: "9:30 PM", home: "Beercelona", away: "Wrexham A.F.C.", homeScore: 2, awayScore: 2, isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets"]
      },
      {
        week: 6, date: "12.08.26", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Beercelona", away: "Guardians U18B", homeScore: 4, awayScore: 1, isCross: false },
          { slot: 2, time: "6:30 PM", home: "Sharknado", away: "Poskin Jets", homeScore: 2, awayScore: 3, isCross: false },
          { slot: 3, time: "7:30 PM", home: "Dangerous Noodlez", away: "Joga Bonito", homeScore: 2, awayScore: 2, isCross: false },
          { slot: 4, time: "8:30 PM", home: "Left Bench FC", away: "RLCF B", homeScore: 1, awayScore: 1, isCross: false },
          { slot: 5, time: "9:30 PM", home: "Wrexham A.F.C.", away: "Rice Lake CF", homeScore: 3, awayScore: 1, isCross: false }
        ],
        byes: ["JV Team", "The MonSTARS (VSA)"]
      },
            {
        week: 7, date: "12.15.26", note: "Regular Season • Holiday break after this week: no games Dec 22 or Dec 29",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Sharknado", away: "Dangerous Noodlez", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Beercelona", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "JV Team", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Guardians U18B", away: "RLCF B", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "Joga Bonito", isCross: false }
        ],
        byes: ["Wrexham A.F.C.", "Left Bench FC"]
      },
      {
        week: 8, date: "01.05.27", note: "Second Half Start",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Sharknado", away: "RLCF B", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Rice Lake CF", away: "Dangerous Noodlez", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "Left Bench FC", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "JV Team", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Poskin Jets", away: "Joga Bonito", isCross: false }
        ],
        byes: ["Beercelona", "The MonSTARS (VSA)"]
      },
      {
        week: 9, date: "01.12.27", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Beercelona", away: "Wrexham A.F.C.", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "Left Bench FC", isCross: false },
          { slot: 4, time: "8:30 PM", home: "JV Team", away: "Joga Bonito", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Rice Lake CF", away: "RLCF B", isCross: false }
        ],
        byes: ["Sharknado", "Dangerous Noodlez"]
      },
      {
        week: 10, date: "01.19.27", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Sharknado", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Rice Lake CF", away: "Poskin Jets", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "RLCF B", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "Dangerous Noodlez", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Beercelona", away: "Left Bench FC", isCross: false }
        ],
        byes: ["JV Team", "Joga Bonito"]
      },
      {
        week: 11, date: "01.26.27", note: "Regular Season",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Beercelona", away: "Dangerous Noodlez", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Left Bench FC", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Guardians U18B", away: "Joga Bonito", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Wrexham A.F.C.", away: "RLCF B", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Sharknado", away: "JV Team", isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets"]
      },
      {
        week: 12, date: "02.02.27", note: "Regular Season Finale",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Beercelona", away: "Joga Bonito", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Wrexham A.F.C.", away: "Left Bench FC", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Rice Lake CF", away: "JV Team", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Poskin Jets", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 5, time: "9:30 PM", home: "Sharknado", away: "Dangerous Noodlez", isCross: false }
        ],
        byes: ["Guardians U18B", "RLCF B"]
      },
      {
        week: 13, date: "02.09.27", note: "Weather Buffer (4 games per night)",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "JV Team", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Sharknado", away: "Left Bench FC", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Poskin Jets", away: "RLCF B", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Rice Lake CF", away: "The MonSTARS (VSA)", isCross: false }
        ],
        byes: ["Beercelona", "Wrexham A.F.C.", "Dangerous Noodlez", "Joga Bonito"]
      },
      {
        week: 14, date: "02.16.27", note: "Weather Buffer • Cross-Division Matchup (*)",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Guardians U18B", away: "Dangerous Noodlez", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Beercelona", away: "RLCF B", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Wrexham A.F.C.", away: "The MonSTARS (VSA)", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Sharknado", away: "Joga Bonito", isCross: false }
        ],
        byes: ["Rice Lake CF", "Poskin Jets", "JV Team", "Left Bench FC"]
      },
      {
        week: 15, date: "02.23.27", note: "Weather Buffer • Cross-Division Matchup (*)",
        matches: [
          { slot: 1, time: "5:30 PM", home: "Rice Lake CF", away: "Left Bench FC", isCross: false },
          { slot: 2, time: "6:30 PM", home: "Beercelona", away: "JV Team", isCross: false },
          { slot: 3, time: "7:30 PM", home: "Wrexham A.F.C.", away: "Joga Bonito", isCross: false },
          { slot: 4, time: "8:30 PM", home: "Poskin Jets", away: "Dangerous Noodlez", isCross: false }
        ],
        byes: ["Guardians U18B", "Sharknado", "RLCF B", "The MonSTARS (VSA)"]
      }
    ];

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
    let tacticsUndoStack = [];
    let tacticsRedoStack = [];
    let selectedPitchSlot = null;

    // --- Firebase Real-Time Syncing (public data) ---
    const asList = (v) => Array.isArray(v) ? v.filter(Boolean) : Object.values(v);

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
      window.fbOnValue(path, (snap) => { serverCache[path] = snap.val(); apply(snap.val()); },
        (e) => showToast('Could not load ' + path + ': ' + friendlyError(e)));
    }

    function initRealtimeSync() {
      listen('matchRSVPs', v => {
        matchRSVPsById = v || {};
        renderDashboardRSVPTracker(); renderHubFixtures();
        if (activeTab === 'tactics') renderTacticsBoardForMatch();
      });
      listen('publishedLineups', v => {
        savedLineups = v || {};
        if (activeTab === 'tactics') {
          if (!dirtyLineupWeeks.has(getCurrentTacticsWeek())) delete tacticsState[getCurrentTacticsWeek()];
          renderTacticsBoardForMatch();
        }
      });
      listen('rsvps', (v) => {
        matchRSVPs = v || {};
        renderDashboardRSVPTracker(); renderHubFixtures();
        if (activeTab === 'tactics') renderTacticsBoardForMatch();
      });
      listen('scheduleData', (v) => {
        if (!v) return;
        scheduleData = asList(JogaRecords.assignMatchIds(v));
        renderNextFixture(); renderSchedule(); computeStandings(); renderDashboardRSVPTracker();
        renderHubFixtures(); populateTacticsMatchSelector();
        const issues = JogaCore.validateSchedule(scheduleData, LEAGUE_TEAMS);
        if (issues.length) console.warn('Schedule validation:', issues);
      });
      listen('players', (v) => {
        players = asList(v || []);
        rosterLoaded = true;
        recalculatePlayerOverallTotals(); renderAuthUI();
        renderDashboardRSVPTracker(); renderHubFixtures();
      });
      listen('matchPlayerStats', (v) => { matchPlayerStats = v || {}; recalculatePlayerOverallTotals(); });
    }

    // Put local state back to what the server last confirmed (used when a save fails)
    function restoreFromServer(root) {
      const v = serverCache[root];
      if (root === 'rsvps') { matchRSVPs = v || {}; renderDashboardRSVPTracker(); renderHubFixtures(); return; }
      if (root === 'players' && v) players = asList(v);
      if (root === 'scheduleData' && v) scheduleData = asList(v);
      if (root === 'matchPlayerStats') matchPlayerStats = v || {};
      recalculatePlayerOverallTotals(); renderSchedule(); computeStandings();
    }

    // Success is reported only after Firebase confirms the write
    async function saveRemote(path, data, okMsg, onOk) {
      if (path === 'players' && !serverCache.players &&
          !confirm('The database has no roster yet. Saving will create it from the list shown here (including any sample players). Continue?')) {
        restoreFromServer('players'); return false;
      }
      try {
        await window.fbSet(path, data);
        if (onOk) onOk();
        showToast(okMsg);
        return true;
      } catch (e) {
        restoreFromServer(path.split('/')[0]);
        showToast('Not saved: ' + friendlyError(e));
        return false;
      }
    }

    // --- Authentication & player profile ---
    function myPlayer() {
      return linkedPlayerId === null ? null : (players.find((p) => String(p.id) === linkedPlayerId) || null);
    }

    window.onAuthChange = function (user, isCoach) {
      if (unsubUser) { unsubUser(); unsubUser = null; }
      if (unsubDrafts) { unsubDrafts(); unsubDrafts = null; }
      draftLineups = {};          // drop the previous account's listener
      authUser = user; isAdminAuthenticated = isCoach; linkedPlayerId = null; profileShownFor = null;
      authState = !user ? 'guest' : (isCoach ? 'coach' : 'loading');
      if (isCoach) unsubDrafts = window.fbOnValue('lineupDrafts', snap => {
        draftLineups = snap.val() || {};
        if (activeTab === 'tactics') {
          if (!dirtyLineupWeeks.has(getCurrentTacticsWeek())) delete tacticsState[getCurrentTacticsWeek()];
          renderTacticsBoardForMatch();
        }
      }, e => showToast('Drafts unavailable: '+friendlyError(e)));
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
      document.getElementById('lineup-actions')?.classList.toggle('hidden', !isAdminAuthenticated);
      document.getElementById('migration-action')?.classList.toggle('hidden', !isAdminAuthenticated);
      renderSchedule(); renderRoster();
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
      scheduleData = asList(JogaRecords.assignMatchIds(scheduleData));
      recalculatePlayerOverallTotals();
      renderNextFixture(); 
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
      if (tabId === 'schedule') renderSchedule();
      if (tabId === 'hub') renderHubFixtures();
      if (tabId === 'dashboard') { renderDashboardRSVPTracker(); renderNextFixture(); }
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

      Object.values(matchPlayerStats).forEach(weekStats => {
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

      updateDashboardStats();
      renderRoster();
    }

    function updateDashboardStats() {
      const totalGoals = players.reduce((sum, p) => sum + (p.goals || 0), 0);
      const totalAssists = players.reduce((sum, p) => sum + (p.assists || 0), 0);

      document.getElementById('dash-total-goals').innerText = totalGoals;
      document.getElementById('dash-total-assists').innerText = totalAssists;
      document.getElementById('dash-total-players').innerText = players.length;
    }

    function renderRoster() {
      const grid = document.getElementById('roster-grid');
      if (!grid) return;
      if (players.length === 0) {
        grid.innerHTML = '<p class="text-sm text-slate-400 p-4 border border-slate-800 rounded-xl">No players have been added to the squad yet.</p>';
        return;
      }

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


    async function savePlayer() {
      if (!isAdminAuthenticated) { showToast('Coach access required.'); return; }
      const existingId=document.getElementById('player-edit-id').value;
      const name=document.getElementById('player-name-input').value.trim();
      const position=document.getElementById('player-pos-input').value;
      const number=document.getElementById('player-number-input').value;
      const status=document.getElementById('player-status-input').value;
      const photo=document.getElementById('player-photo-input').value.trim();
      if (!name || name.length>90 || !/^\d{1,3}$/.test(number)) {
        showToast('Enter a valid name and jersey number.'); return;
      }
      const id=existingId || String(Date.now());
      const oldPlayer=existingId ? players.find(p=>String(p.id)===String(id)) : null;
      if (existingId && !oldPlayer) { showToast('Player not found. Reload roster.'); return; }
      const edited={name,position,number,status,photo:photo||'https://placehold.co/150x150/1e293b/ffffff?text='+encodeURIComponent(name.charAt(0))};
      const path=JogaRecords.dbPathForPlayer(id);
      let conflict=false;
      try {
        const result=await window.fbTransaction(path,current=>{
          if (!existingId) {
            if(current!==null) { conflict=true; return; }
            return {id:Number(id), ...edited,goals:0,assists:0};
          }
          if(!current||['name','position','number','status','photo'].some(k=>
             String(current[k]??'')!==String(oldPlayer[k]??''))) { conflict=true; return; }
          return {...current,...edited};
        });
        if(!result.committed) {
          showToast(conflict?'Player changed in another session. Reload and retry.':'Player save cancelled.'); return;
        }
        document.getElementById('player-edit-id').value='';
        closeModal('modal-add-player'); showToast('Player saved.');
      } catch(e) { showToast('Player not saved: '+friendlyError(e)); }
    }

    // --- Match Stats (Coach Only) ---
    function openMatchStatsModal(week) {
      verifyAdminAction(() => {
        document.getElementById('stats-match-week').value = week;
        document.getElementById('stats-match-info').innerText = `Logging individual player goals & assists for Week ${week}`;
        
        const currentStats = matchPlayerStats[week] || {};
        const container = document.getElementById('match-stats-players-list');
        
        container.innerHTML = players.map(p => {
          const pStat = currentStats[p.id] || { goals: 0, assists: 0 };
          return `
            <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-full bg-slate-800 text-yellow-400 font-extrabold text-xs flex items-center justify-center">${esc(p.number)}</span>
                <div>
                  <p class="text-xs font-bold text-white">${esc(p.name)}</p>
                  <p class="text-[10px] text-slate-400 uppercase">${esc(p.position)}</p>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] font-bold text-emerald-400 uppercase">Goals</span>
                  <input type="number" id="stats-goals-${p.id}" min="0" value="${pStat.goals}" class="w-12 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-bold text-white text-xs">
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] font-bold text-blue-400 uppercase">Assists</span>
                  <input type="number" id="stats-assists-${p.id}" min="0" value="${pStat.assists}" class="w-12 bg-slate-900 border border-slate-700 rounded-lg py-1 text-center font-bold text-white text-xs">
                </div>
              </div>
            </div>
          `;
        }).join('');

        openModal('modal-match-stats');
      });
    }

    function saveMatchStats() {
      const week = document.getElementById('stats-match-week').value;
      if (!week) return;

      if (!matchPlayerStats[week]) matchPlayerStats[week] = {};

      players.forEach(p => {
        const goals = parseInt(document.getElementById(`stats-goals-${p.id}`).value) || 0;
        const assists = parseInt(document.getElementById(`stats-assists-${p.id}`).value) || 0;
        matchPlayerStats[week][p.id] = { goals, assists };
      });

      saveRemote('matchPlayerStats', matchPlayerStats, 'Match stats saved.', () => { recalculatePlayerOverallTotals(); closeModal('modal-match-stats'); });
    }

    // --- RSVPs (own availability only; enforced again by database rules) ---

    function matchForWeek(week) {
      const w = scheduleData.find(w => Number(w.week) === Number(week));
      const match = w?.matches.find(m => m.home === 'Joga Bonito' || m.away === 'Joga Bonito');
      return w && match ? { week:w, match } : null;
    }
    function findFixtureById(id) {
      for (const week of scheduleData) for (const match of (week.matches || []))
        if (match.id === id) return {week,match};
      return null;
    }
    function getMatchRSVPs(match,week) {
      return JogaRecords.responseMap(matchRSVPsById,matchRSVPs,match,week,players);
    }
    async function setPlayerRSVP(matchId,playerId,status) {
      if (!['going','maybe','no','unanswered'].includes(status)) return;
      if (!authUser) { showToast('Log in first.'); openModal('modal-admin-pin'); return; }
      if (!isAdminAuthenticated && (authState === 'loading' || linkedPlayerId === null ||
          String(playerId) !== linkedPlayerId)) {
        showToast('You can update only your own availability.'); return;
      }
      const fixture = findFixtureById(matchId);
      if (!fixture || !JogaRecords.matchById(serverCache.scheduleData,matchId)) {
        showToast('Coach must save stable fixture IDs before RSVPs can change.'); return;
      }
      await saveRemote('matchRSVPs/'+matchId+'/'+playerId,status,'Availability saved.',()=>{
        renderDashboardRSVPTracker();renderHubFixtures();
        if(activeTab==='tactics')renderTacticsBoardForMatch();
      });
    }
    async function migrateFixtureIds() {
      if (!isAdminAuthenticated) { showToast('Coach access required.'); return; }
      if (!confirm('Migrate stable IDs and copy existing week-based RSVPs? A backup is recommended. No old records will be deleted.')) return;
      try {
        // Run this only when needed. The transaction never changes existing match IDs.
        const result=await window.fbTransaction('scheduleData', current => {
          if (!current) return;
          return JogaRecords.assignMatchIds(current);
        });
        if (!result.committed) { showToast('No schedule found; migration cancelled.'); return; }
        const migrated=JogaRecords.assignMatchIds(result.snapshot.val());
        for (const w of Object.values(migrated)) {
          for (const m of Object.values(w.matches || {})) {
            if (m.home !== 'Joga Bonito' && m.away !== 'Joga Bonito') continue;
            const legacy=matchRSVPs[w.week] || {};
            const receipt=await window.fbTransaction('matchRSVPs/' + m.id, old =>
              JogaRecords.migrateResponses(old, legacy));
            if (!receipt.committed) throw Error('Could not migrate RSVP for ' + m.id);
          }
        }
        showToast('Match IDs and historical RSVPs migrated successfully.');
      } catch (e) { showToast('Migration incomplete: ' + friendlyError(e)); }
    }

    function renderDashboardRSVPTracker() {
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
        const rsvps = getMatchRSVPs(m, week);
        
        const attendance = JogaCore.summarizeRSVPs(players, rsvps);
        const goingCount = attendance.going;

        return `
          <div class="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-900 pb-2.5">
              <div>
                <span class="text-[10px] bg-yellow-500/10 text-yellow-400 font-bold px-2 py-0.5 rounded border border-yellow-500/20">Week ${week} • ${esc(item.date)} (${esc(m.time)})</span>
                <h4 class="text-sm font-black text-white mt-1">Joga Bonito vs ${esc(opponent)}</h4>
              </div>
              <span class="text-xs bg-emerald-500/10 text-emerald-400 font-bold px-2.5 py-1 rounded-lg border border-emerald-500/20">
                <i class="fa-solid fa-users"></i> Confirmed: ${goingCount} · Pending: ${attendance.unanswered}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              ${players.map(p => {
                const pStatus = JogaCore.rsvpStatus(rsvps[p.id]);
                return `
                  <div class="bg-slate-900 border border-slate-800 p-2 rounded-xl flex items-center justify-between text-xs">
                    <span class="font-bold text-white truncate max-w-[100px]">${esc(p.name)}</span>
                    <div class="flex items-center gap-1">
                      ${pStatus === 'unanswered' ? '<span class="text-[9px] font-bold text-slate-400 mr-1">No reply</span>' : ''}
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'going')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'going' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">In</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'maybe')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'maybe' ? 'bg-yellow-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">?</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'no')" class="px-1.5 py-0.5 rounded font-extrabold text-[10px] ${pStatus === 'no' ? 'bg-red-600 text-white shadow' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}">Out</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'unanswered')" title="No response" class="px-1.5 py-0.5 rounded font-bold text-[10px] ${pStatus === 'unanswered' ? 'bg-slate-600 text-white' : 'bg-slate-800 text-slate-400'}">—</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

    // --- Schedule & Scores Rendering ---
    function renderSchedule() {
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
                    <span class="text-[10px] font-bold bg-slate-900 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-800">Slot ${m.slot} • ${esc(m.time)}</span>

                    <div class="flex items-center justify-center gap-3 w-full sm:w-auto my-2 sm:my-0">
                      <span class="text-xs sm:text-sm font-bold text-white text-right w-36 truncate">${esc(m.home)}</span>
                      
                      <div class="flex items-center gap-1.5 shrink-0">
                        <input type="number" min="0" value="${m.homeScore ?? ''}" ${isAdminAuthenticated ? `onchange="updateMatchScore(${w.week}, ${m.slot}, this.value, document.getElementById('away-score-${w.week}-${m.slot}').value)"` : 'readonly'} id="home-score-${w.week}-${m.slot}" class="w-10 bg-slate-900 border border-slate-700 text-center text-xs font-black text-white rounded-lg py-1 ${isAdminAuthenticated ? '' : 'opacity-75 cursor-not-allowed'}">
                        <span class="text-slate-500 font-bold">:</span>
                        <input type="number" min="0" value="${m.awayScore ?? ''}" ${isAdminAuthenticated ? `onchange="updateMatchScore(${w.week}, ${m.slot}, document.getElementById('home-score-${w.week}-${m.slot}').value, this.value)"` : 'readonly'} id="away-score-${w.week}-${m.slot}" class="w-10 bg-slate-900 border border-slate-700 text-center text-xs font-black text-white rounded-lg py-1 ${isAdminAuthenticated ? '' : 'opacity-75 cursor-not-allowed'}">
                      </div>

                      <span class="text-xs sm:text-sm font-bold text-white text-left w-36 truncate">${esc(m.away)}</span>
                    </div>

                    ${isJB ? `
                      <button onclick="openMatchStatsModal(${w.week})" class="bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0">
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


    async function updateMatchScore(weekNum, slotNum, homeScoreVal, awayScoreVal) {
      if (!isAdminAuthenticated) { showToast('Coach login required.'); return; }
      let homeScore, awayScore;
      try {
        homeScore=JogaCore.validatedScoreInput(homeScoreVal);
        awayScore=JogaCore.validatedScoreInput(awayScoreVal);
      } catch(e) { showToast(e.message);return; }
      if ((homeScore===null)!==(awayScore===null)) {showToast('Enter both scores or clear both.');return;}
      const fixture=JogaRecords.findMatchPath(serverCache.scheduleData,weekNum,slotNum);
      if (!fixture) {showToast('Live fixture not found. Reload.');return;}
      if(homeScore!==null&&!JogaCore.playedByDate(fixture.week.date)) {
        showToast('Future match results cannot be entered.');return;
      }
      let conflict=false;
      try {
        const expected=[fixture.match.homeScore??null,fixture.match.awayScore??null];
        const result=await window.fbTransaction(fixture.path,current=>{
          if(!current ||
              (current.homeScore??null)!==expected[0] ||
              (current.awayScore??null)!==expected[1] ||
              (current.id||null)!==(fixture.match.id||null)) {conflict=true;return;}
          const next={...current,status:homeScore===null?'scheduled':'completed'};
          if(homeScore===null) {delete next.homeScore;delete next.awayScore;}
          else {next.homeScore=homeScore;next.awayScore=awayScore;}
          return next;
        });
        if(!result.committed) {showToast(conflict?'Match changed elsewhere. Reload before editing.':'Score save cancelled.');return;}
        showToast('Score saved for this match.');
      } catch(e) {showToast('Not saved: '+friendlyError(e));}
    }
    function saveMatchScoreFromFields(week,slot) {
      const h=document.getElementById('home-score-'+week+'-'+slot);
      const a=document.getElementById('away-score-'+week+'-'+slot);
      if(h&&a)updateMatchScore(week,slot,h.value,a.value);
    }

    // --- Standings ---
    // A match counts only when both scores are filled in
function hasScore(m) {
  return JogaCore.hasValidScores(m);
}

function computeTeamForm(teamName) {
      const matchResults = [];
      scheduleData.forEach(w => {
        w.matches.forEach(m => {
          if (JogaCore.isCountableResult(m, w.date)) {
            if (m.home === teamName || m.away === teamName) {
              const isHome = m.home === teamName;
              const teamScore = isHome ? m.homeScore : m.awayScore;
              const oppScore = isHome ? m.awayScore : m.homeScore;
              let outcome = teamScore > oppScore ? 'W' : (teamScore < oppScore ? 'L' : 'D');
              matchResults.push({ week: w.week, date: w.date, teamScore, oppScore, outcome });
            }
          }
        });
      });
      matchResults.sort((a, b) => a.week - b.week);
      return matchResults.slice(-5);
    }

      const LEAGUE_TEAMS = ["Beercelona", "Wrexham A.F.C.", "Rice Lake CF", "Poskin Jets", "Guardians U18B", "Sharknado",
                      "Dangerous Noodlez", "JV Team", "Joga Bonito", "Left Bench FC", "RLCF B", "The MonSTARS (VSA)"];
const PLAYOFF_SPOTS = 8;   // ASSUMPTION: change to the number of teams that qualify once the league confirms it

function computeStandings() {
  const table = JogaCore.computeStandings(scheduleData, LEAGUE_TEAMS);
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
    const isTop4 = rank <= PLAYOFF_SPOTS;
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
      <tr class="${isJB ? 'bg-yellow-500/10 font-bold text-yellow-300' : (isTop4 ? 'bg-slate-900/60' : '')} border-b border-slate-800/60">
        <td class="p-3.5 text-center font-black ${isTop4 ? 'text-emerald-400' : 'text-slate-400'}">${rank}</td>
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
            jbMatches.push({ week: w.week, date: w.date, label: `Week ${w.week} (${esc(w.date)}) vs ${esc(opp)}` });
          }
        });
      });

      select.innerHTML = jbMatches.map(item => `<option value="${item.week}">${item.label}</option>`).join('');
    }

    function getCurrentTacticsWeek() {
      const select = document.getElementById('tactics-match-select');
      return select ? parseInt(select.value) || 1 : 1;
    }

    function getOrCreateTacticsState(week) {
      if (!tacticsState[week]) {
        const fixture=matchForWeek(week), id=fixture?.match?.id;
        const stored=isAdminAuthenticated ? (draftLineups[id] || savedLineups[id]) : savedLineups[id];
        if(stored && JogaRecords.validLineup(stored,players.map(p=>p.id))) {
          tacticsState[week]={starters:[...stored.starters],bench:[...stored.bench],
            formation:stored.formation,orientation:stored.orientation,
            draftRevision:draftLineups[id]?.revision||0,
            publishedRevision:savedLineups[id]?.revision||0};
        } else {
          const groups=JogaCore.orderPlayersForMatch(players,fixture ? getMatchRSVPs(fixture.match,week):{});
          const starters=groups.going.slice(0,7);
          while(starters.length<7)starters.push(null);
          tacticsState[week]={starters,bench:[...groups.going.slice(7),...groups.maybe,...groups.unanswered,...groups.no],
            formation:'2-3-1',orientation:'normal',
            draftRevision:draftLineups[id]?.revision||0,
            publishedRevision:savedLineups[id]?.revision||0};
        }
      }
      return tacticsState[week];
    }

        function saveTacticsStateSnapshot(week) {
      const current = tacticsState[week];
      if (!current) return;
      tacticsUndoStack.push(JSON.parse(JSON.stringify(current)));
      tacticsRedoStack = [];
      dirtyLineupWeeks.add(week);
    }

    function undoTactics() {
      if (tacticsUndoStack.length === 0) { showToast("Nothing to undo"); return; }
      const week = getCurrentTacticsWeek();
      tacticsRedoStack.push(JSON.parse(JSON.stringify(tacticsState[week])));
      tacticsState[week] = tacticsUndoStack.pop();
      renderTacticsBoardForMatch();
      showToast("Undone");
    }

    function redoTactics() {
      if (tacticsRedoStack.length === 0) { showToast("Nothing to redo"); return; }
      const week = getCurrentTacticsWeek();
      tacticsUndoStack.push(JSON.parse(JSON.stringify(tacticsState[week])));
      tacticsState[week] = tacticsRedoStack.pop();
      renderTacticsBoardForMatch();
      showToast("Redone");
    }

    function onTacticsMatchChange() {
      tacticsUndoStack = [];
      tacticsRedoStack = [];
      selectedPitchSlot = null;
      renderTacticsBoardForMatch();
    }

    function setFormation(formKey) {
      const week=getCurrentTacticsWeek();
      saveTacticsStateSnapshot(week);
      getOrCreateTacticsState(week).formation=formKey;
      renderTacticsBoardForMatch();
    }


    async function saveTacticsLineup(publish) {
      if (!isAdminAuthenticated) { showToast('Coach login required.'); return; }
      const fixture=matchForWeek(getCurrentTacticsWeek());
      const id=fixture?.match?.id;
      if (!id || !JogaRecords.matchById(serverCache.scheduleData,id)) {
        showToast('Activate match IDs before saving a lineup.'); return;
      }
      const state=getOrCreateTacticsState(getCurrentTacticsWeek());
      const payload={ starters:[...state.starters], bench:[...state.bench],
        formation:state.formation || '2-3-1', orientation:state.orientation || 'normal' };
      if(!JogaRecords.validLineup(payload,players.map(p=>p.id))) {
        showToast('Lineup contains duplicate or unknown players.'); return;
      }
      const path=(publish?'publishedLineups/':'lineupDrafts/')+id;
      const expected=(publish?savedLineups:draftLineups)[id]?.revision || 0;
      let conflict=false;
      try {
        const result=await window.fbTransaction(path,current=>{
          const revision=current?.revision||0;
          if(revision!==expected){conflict=true;return;}
          return {...payload,revision:revision+1,updatedAt:Date.now()};
        });
        if(!result.committed){showToast(conflict?'Lineup changed elsewhere; reload to review.':'Lineup not saved.');return;}
        state.revision=result.snapshot.val().revision;
        dirtyLineupWeeks.delete(getCurrentTacticsWeek());
        showToast(publish?'Lineup published.':'Private draft saved.');
      }catch(e){showToast('Lineup not saved: '+friendlyError(e));}
    }

    function resetTacticsBoard() {
      const week = getCurrentTacticsWeek();
      delete tacticsState[week];
      dirtyLineupWeeks.add(week);
      tacticsUndoStack = [];
      tacticsRedoStack = [];
      selectedPitchSlot = null;
      renderTacticsBoardForMatch();
      showToast("Lineup reset to default RSVPs.");
    }

    function swapPitchSides() {
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      saveTacticsStateSnapshot(week);
      state.orientation=state.orientation==='flipped'?'normal':'flipped';
      renderTacticsBoardForMatch();
      showToast("Pitch sides swapped.");
    }

    async function saveLineup(mode) {
      if (!isAdminAuthenticated || !authUser) { showToast('Coach access required.'); return; }
      const week=getCurrentTacticsWeek(), fixture=matchForWeek(week);
      const id=fixture?.match?.id;
      if (!id || !JogaRecords.matchById(serverCache.scheduleData,id)) {
        showToast('Save stable match IDs before saving a lineup.'); return;
      }
      if (mode!=='draft' && mode!=='published') return;
      if (mode==='published' && !confirm('Publish this lineup to all players?')) return;
      const state=getOrCreateTacticsState(week);
      const payload={
        starters:[...state.starters], bench:[...state.bench],
        formation:state.formation||'2-3-1', orientation:state.orientation||'normal',
        updatedAt:Date.now(), updatedBy:authUser.uid
      };
      if(!JogaRecords.validLineup(payload,players.map(p=>p.id))){
        showToast('Invalid lineup: check repeated or unknown players.'); return;
      }
      const collection=mode==='draft'?'lineupDrafts':'publishedLineups';
      const known=mode==='draft'?draftLineups[id]:savedLineups[id];
      const expected=known?.revision||0;
      try{
        const result=await window.fbTransaction(collection+'/'+id, current=>{
          const currentRevision=current?.revision||0;
          if(currentRevision!==expected) return;
          return {...payload,revision:currentRevision+1};
        });
        if(!result.committed){showToast('Lineup changed in another session. Reload before saving.');return;}
        dirtyLineupWeeks.delete(week);
        state.revision=result.snapshot.val().revision;
        showToast(mode==='draft'?'Private lineup saved.':'Lineup published to players.');
        renderTacticsBoardForMatch();
      }catch(e){showToast('Lineup not saved: '+friendlyError(e));}
    }

    function renderTacticsBoardForMatch() {
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      const fixture = matchForWeek(week);
      const rsvps = fixture ? getMatchRSVPs(fixture.match,week) : {};
      const formKey=state.formation||'2-3-1';
      const formationControl=document.getElementById('formation-select');
      if(formationControl)formationControl.value=formKey;
      const posList=formationsData[formKey];

      const starterCount = state.starters.filter(id => id !== null).length;
      document.getElementById('lineup-actions')?.classList.toggle('hidden',!isAdminAuthenticated);
      const status = document.getElementById('lineup-save-status');
      if(status) status.textContent=dirtyLineupWeeks.has(week)?'Unsaved changes':
        savedLineups[fixture?.match?.id]?'Published lineup available':'Not published';
      const counterEl = document.getElementById('tactics-status-counter');
      const warningEl = document.getElementById('tactics-warning-badge');

      if (counterEl) counterEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${starterCount} of 7 starters set • ${state.bench.length} on bench`;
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
                 style="left: ${pos.x}%; top: ${state.orientation==='flipped'?100-pos.y:pos.y}%;"
                 onclick="onPitchSlotClick(${idx})"
                 ondragover="event.preventDefault()"
                 ondrop="onPitchDrop(event, ${idx})">
              <div class="w-12 h-12 rounded-full ${isSelected ? 'ring-4 ring-yellow-300 scale-110' : ''} ${player ? 'bg-yellow-400 text-slate-950' : 'bg-slate-800/80 text-slate-400 border-2 border-dashed border-slate-600'} font-black text-xs flex items-center justify-center shadow-2xl transition-all relative">
                ${player ? '#' + esc(player.number) : pos.role}
              </div>
              <span class="bg-slate-950/90 text-yellow-300 border border-yellow-500/40 text-[10px] font-extrabold px-2 py-0.5 rounded-md mt-1 shadow whitespace-nowrap">
                ${player ? esc(player.name) : pos.role + ' (Empty)'}
              </span>
            </div>
          `;
        }).join('');
      }

      const benchContainer = document.getElementById('tactics-bench-container');
      if (benchContainer) {
        let html = '';
        const sortedPool = [...state.bench].sort((aId, bId) => {
          const aStat = JogaCore.rsvpStatus(rsvps[aId]);
          const bStat = JogaCore.rsvpStatus(rsvps[bId]);
          const weight = { going: 1, maybe: 2, unanswered: 3, no: 4 };
          return (weight[aStat] || 2) - (weight[bStat] || 2);
        });

        if (sortedPool.length === 0) {
          html += '<p class="text-xs text-slate-500 italic px-1">Bench is empty</p>';
        } else {
          sortedPool.forEach(pId => {
            const p = players.find(x => x.id == pId);
            if (!p) return;
            const rsvp = JogaCore.rsvpStatus(rsvps[p.id]);
            let badgeColor = 'bg-emerald-500/10 text-emerald-400';
            let badgeText = 'Going';
            if (rsvp === 'maybe') { badgeColor = 'bg-yellow-500/10 text-yellow-400'; badgeText = 'Maybe'; }
            else if (rsvp === 'no') { badgeColor = 'bg-red-500/10 text-red-400'; badgeText = "Can't Go"; }
            else if (rsvp === 'unanswered') { badgeColor = 'bg-slate-700/40 text-slate-300'; badgeText = 'No response'; }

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

    // Persist a complete, match-specific draft or published lineup. Conflicts are rejected.
    async function saveTacticsLineup(publish) {
      if (!isAdminAuthenticated) { showToast('Coach login required.'); return; }
      const week = getCurrentTacticsWeek();
      const fixture = matchForWeek(week);
      const id = fixture?.match?.id;
      if (!id || !JogaRecords.matchById(serverCache.scheduleData,id)) {
        showToast('Activate Match IDs before saving lineups.'); return;
      }
      const state=getOrCreateTacticsState(week);
      const payload={starters:[...state.starters],bench:[...state.bench],
        formation:state.formation || '2-3-1',orientation:state.orientation || 'normal'};
      if (!JogaRecords.validLineup(payload,players.map(p=>p.id))) {
        showToast('Lineup contains an unknown or duplicated player.'); return;
      }
      if (publish && state.starters.some(id => id === null)) {
        showToast('Select all seven starters before publishing.'); return;
      }
      const path=(publish?'publishedLineups/':'lineupDrafts/')+id;
      const expected=publish?(state.publishedRevision||0):(state.draftRevision||0);
      let conflict=false;
      try {
        const result=await window.fbTransaction(path,current=>{
          const revision=current?.revision||0;
          if (revision!==expected) { conflict=true; return; }
          return {...payload,revision:revision+1,updatedAt:Date.now()};
        });
        if(!result.committed) {
          showToast(conflict?'A newer lineup exists. Reload to resolve the conflict.':'Lineup was not saved.');return;
        }
        const next=result.snapshot.val();
        if(publish) {
          state.publishedRevision=next.revision;
          savedLineups[id]=next;
        } else {
          state.draftRevision=next.revision;
          draftLineups[id]=next;
        }
        dirtyLineupWeeks.delete(week);
        showToast(publish?'Lineup published for this match.':'Private lineup draft saved.');
      } catch(error) { showToast('Lineup not saved: '+friendlyError(error)); }
    }

    let draggedBenchPlayerId = null;
    function onBenchDragStart(e, pId) { draggedBenchPlayerId = pId; }
    function onPitchDrop(e, slotIdx) {
      e.preventDefault();
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      saveTacticsStateSnapshot(week);
      const occupantId = state.starters[slotIdx];

      if (draggedBenchPlayerId !== null) {
        state.bench = state.bench.filter(id => id !== draggedBenchPlayerId);
        if (occupantId) state.bench.push(occupantId);
        state.starters[slotIdx] = draggedBenchPlayerId;
        draggedBenchPlayerId = null;
        renderTacticsBoardForMatch();
      }
    }

    function onPitchSlotClick(slotIdx) {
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

    function addPlayerToPitch(pId) {
      const week = getCurrentTacticsWeek();
      const state = getOrCreateTacticsState(week);
      const emptyIdx = state.starters.findIndex(id => id === null);
      saveTacticsStateSnapshot(week);
      state.bench = state.bench.filter(id => id !== pId);
      if (emptyIdx !== -1) {
        state.starters[emptyIdx] = pId;
      } else {
        const displaced = state.starters[0];
        state.starters[0] = pId;
        if (displaced) state.bench.push(displaced);
      }
      renderTacticsBoardForMatch();
    }


    // --- Next Fixture (auto) ---
function parseMatchDateTime(dateStr, timeStr) {
  const [mm, dd, yy] = dateStr.split('.').map(Number);          // "11.10.26"
  const t = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);            // "7:30 PM"
  let hours = parseInt(t[1]) % 12;
  if (t[3].toUpperCase() === 'PM') hours += 12;
  return new Date(2000 + yy, mm - 1, dd, hours, parseInt(t[2]));
}

function renderNextFixture() {
  const weekEl = document.getElementById('next-fixture-week');
  const dateEl = document.getElementById('next-fixture-date');
  const titleEl = document.getElementById('next-fixture-title');
  if (!weekEl || !dateEl || !titleEl) return;

  const now = new Date();
  let next = null;

  scheduleData.forEach(w => {
    (w.matches || []).forEach(m => {
      if (!m) return;
      if (m.home !== 'Joga Bonito' && m.away !== 'Joga Bonito') return;
      const start = parseMatchDateTime(w.date, m.time);
      const end = new Date(start.getTime() + 60 * 60 * 1000);   // still "next" for 1h after kickoff
      if (end >= now && (!next || start < next.start)) {
        next = { week: w.week, date: w.date, start, m };
      }
    });
  });

  if (!next) {
    weekEl.innerText = 'Season';
    dateEl.innerText = 'No upcoming games';
    titleEl.innerText = 'Regular season complete';
    return;
  }

  const weekday = next.start.toLocaleDateString('en-US', { weekday: 'long' });
  const isHome = next.m.home === 'Joga Bonito';
  const opponent = isHome ? next.m.away : next.m.home;

  weekEl.innerText = 'Week ' + next.week;
  dateEl.innerText = `${weekday}, ${next.date} • ${next.m.time}`;
  titleEl.innerText = `Joga Bonito ${isHome ? 'vs' : '@'} ${esc(opponent)}`;
}
    // --- Hub Fixtures ---
    function renderHubFixtures() {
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
        const rsvps = getMatchRSVPs(m, w);

        const attendance = JogaCore.summarizeRSVPs(players, rsvps);
        const goingCount = attendance.going;

        return `
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span class="text-xs bg-yellow-400 text-slate-950 font-black px-2.5 py-1 rounded-md">Week ${w} • ${esc(item.date)}</span>
                <h3 class="text-lg font-black text-white mt-1.5">Joga Bonito ${isHome ? 'vs' : '@'} ${esc(opponent)}</h3>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs bg-emerald-500/10 text-emerald-400 font-bold px-3 py-1.5 rounded-xl border border-emerald-500/20">
                  <i class="fa-solid fa-user-check"></i> ${goingCount} Confirmed · ${attendance.unanswered} Pending
                </span>
                <button onclick="openMatchStatsModal(${w})" class="bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl transition-all shadow">
                  <i class="fa-solid fa-futbol"></i> Log Match Stats
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              ${players.map(p => {
                const status = JogaCore.rsvpStatus(rsvps[p.id]);
                return `
                  <div class="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs">
                    <span class="font-bold text-white">${esc(p.name)}</span>
                    <div class="flex items-center gap-1">
                      ${status === 'unanswered' ? '<span class="text-[9px] font-bold text-slate-400">Pending</span>' : ''}
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'going')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'going' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">In</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'maybe')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'maybe' ? 'bg-yellow-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">?</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'no')" class="px-2 py-1 rounded font-extrabold text-[10px] ${status === 'no' ? 'bg-red-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}">Out</button>
                      <button onclick="setPlayerRSVP(${JSON.stringify(m.id)}, ${JSON.stringify(String(p.id))}, 'unanswered')" title="No response" class="px-2 py-1 rounded font-bold text-[10px] ${status === 'unanswered' ? 'bg-slate-600 text-white' : 'bg-slate-900 text-slate-400'}">—</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

