/* =====================================================================
   Bowl Pool — shared code (API, scoring, form + bracket rendering)
   You shouldn't need to edit this file. Edit config.js instead.
   ===================================================================== */
(function () {
  const P = window.POOL;
  const BP = (window.BP = {});
  BP.version = 'scores-v3';

  /* ---------------- small helpers ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  BP.esc = esc;
  const TZ = 'America/Los_Angeles';
  BP.fmtPT = function (iso, withDay) {
    const d = new Date(iso);
    const day = d.toLocaleString('en-US', { timeZone: TZ, weekday: withDay ? 'short' : undefined, month: 'short', day: 'numeric' });
    const t = d.toLocaleString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
    return day.replace(',', '') + ' ' + t;
  };
  BP.fmtSpread = function (n) {
    n = Math.abs(Number(n));
    const w = Math.floor(n), h = n - w >= 0.5;
    if (!h) return String(w);
    return (w ? w + ' ' : '') + '1/2';
  };
  BP.teamLabel = (t) => t.name + (t.rank ? ' (' + t.rank + ')' : '');
  BP.maxPoints = function () {
    const c = P.cfpPoints;
    return P.bowls.reduce((a, b) => a + Number(b.points || 0), 0) + 4 * c.r1 + 4 * c.qf + 2 * c.sf + c.champ;
  };

  /* ---------------- seeds / bracket model ---------------- */
  const SEED = (n) => P.seeds[n];
  const NAME2ID = {};
  Object.keys(P.seeds).forEach((k) => { NAME2ID[P.seeds[k].name] = P.seeds[k].id; });
  const NAME2SEED = {};
  Object.keys(P.seeds).forEach((k) => { NAME2SEED[P.seeds[k].name] = Number(k); });
  BP.seedOf = (name) => NAME2SEED[name];
  const R1_PAIRS = [[12, 5], [9, 8], [11, 6], [10, 7]];
  const QF_BYES = [4, 1, 3, 2];
  BP.emptyBracket = () => ({ r1: ['', '', '', ''], qf: ['', '', '', ''], sf: ['', ''], champ: '' });

  function candidates(br, round, i) {
    if (round === 'r1') return R1_PAIRS[i].map((s) => SEED(s).name);
    if (round === 'qf') return [SEED(QF_BYES[i]).name, br.r1[i]].filter(Boolean);
    if (round === 'sf') return [br.qf[2 * i], br.qf[2 * i + 1]].filter(Boolean);
    return [br.sf[0], br.sf[1]].filter(Boolean);
  }
  BP.cleanBracket = function (br) {
    const b = JSON.parse(JSON.stringify(br || BP.emptyBracket()));
    b.r1 = (b.r1 || []).concat(['', '', '', '']).slice(0, 4);
    b.qf = (b.qf || []).concat(['', '', '', '']).slice(0, 4);
    b.sf = (b.sf || []).concat(['', '']).slice(0, 2);
    b.champ = b.champ || '';
    ['r1', 'qf', 'sf'].forEach((r) => b[r].forEach((v, i) => { if (v && candidates(b, r, i).indexOf(v) < 0) b[r][i] = ''; }));
    if (b.champ && candidates(b, 'champ', 0).indexOf(b.champ) < 0) b.champ = '';
    return b;
  };
  BP.bracketCount = (b) => b.r1.concat(b.qf, b.sf, [b.champ]).filter(Boolean).length;

  /* ---------------- scoring ---------------- */
  BP.indexScores = function (scores) {
    const byId = {}, win = { r1: new Set(), qf: new Set(), sf: new Set(), champ: new Set() };
    const out = new Set();
    let champTotal = null;
    (scores || []).forEach((s) => {
      byId[s.id] = s;
      if (win[s.round] && s.state === 'post' && s.homeScore != null && s.awayScore != null && s.homeScore !== s.awayScore) {
        const hw = s.homeScore > s.awayScore;
        win[s.round].add(hw ? s.homeId : s.awayId);
        out.add(hw ? s.awayId : s.homeId);
        if (s.round === 'champ') champTotal = s.homeScore + s.awayScore;
      }
    });
    return { byId, win, out, champTotal };
  };

  // returns {fav, dog, winner:'fav'|'dog'|'push'|null, state, detail}
  BP.bowlResult = function (b, idx) {
    const s = idx.byId[b.id];
    if (!s) return { state: 'pre' };
    let fav = null, dog = null;
    if (s.homeId === b.fav.id || s.awayId === b.dog.id) { fav = s.homeId === b.fav.id ? s.homeScore : s.awayScore; dog = s.homeId === b.fav.id ? s.awayScore : s.homeScore; }
    else if (s.awayId === b.fav.id || s.homeId === b.dog.id) { fav = s.awayScore; dog = s.homeScore; }
    else if (s.home === b.fav.name) { fav = s.homeScore; dog = s.awayScore; }
    else { fav = s.awayScore; dog = s.homeScore; }
    const r = { state: s.state, detail: s.detail, fav, dog, winner: null };
    if (s.state === 'post' && fav != null && dog != null) {
      const adj = dog + Number(b.spread);
      r.winner = adj > fav ? 'dog' : adj < fav ? 'fav' : 'push';
    }
    return r;
  };

  BP.scoreEntry = function (e, idx) {
    const res = { total: 0, bowlPts: 0, w: 0, l: 0, cfpPts: 0, pending: 0, games: {}, bracket: { r1: [], qf: [], sf: [], champ: [] } };
    P.bowls.forEach((b) => {
      const pick = e.picks[b.id];
      const r = BP.bowlResult(b, idx);
      const side = pick === b.fav.name ? 'fav' : pick === b.dog.name ? 'dog' : null;
      let st = 'pending', pts = 0;
      if (!side) st = r.state === 'pre' ? 'none' : 'missed';
      else if (r.winner === 'push') st = 'push';
      else if (r.winner) { st = r.winner === side ? 'win' : 'loss'; pts = st === 'win' ? Number(b.points) : 0; }
      if (st === 'win') res.w++;
      if (st === 'loss') res.l++;
      if (st === 'pending') res.pending += Number(b.points);
      res.bowlPts += pts;
      res.games[b.id] = { side, st, pts };
    });
    const br = e.bracket || BP.emptyBracket();
    ['r1', 'qf', 'sf', 'champ'].forEach((r) => {
      const arr = r === 'champ' ? [br.champ] : br[r];
      arr.forEach((name, i) => {
        let st = 'none';
        if (name) {
          const id = NAME2ID[name];
          if (idx.win[r].has(id)) { st = 'win'; res.cfpPts += P.cfpPoints[r]; }
          else if (idx.out.has(id)) st = 'loss';
          else { st = 'pending'; res.pending += P.cfpPoints[r]; }
        }
        res.bracket[r][i] = st;
      });
    });
    res.total = res.bowlPts + res.cfpPts;
    res.max = res.total + res.pending;
    res.tb = e.tiebreaker === '' || e.tiebreaker == null ? null : Number(e.tiebreaker);
    res.tbDiff = idx.champTotal != null && res.tb != null ? Math.abs(res.tb - idx.champTotal) : null;
    return res;
  };

  BP.rank = function (entries, idx) {
    const rows = entries.map((e) => ({ e, s: BP.scoreEntry(e, idx) }));
    const tbKey = (r) => (r.s.tbDiff == null ? 1e9 : r.s.tbDiff);
    rows.sort((a, b) => b.s.total - a.s.total || tbKey(a) - tbKey(b) || a.e.name.localeCompare(b.e.name));
    rows.forEach((r, i) => {
      const p = rows[i - 1];
      r.place = p && p.s.total === r.s.total && tbKey(p) === tbKey(r) ? p.place : i + 1;
    });
    return rows;
  };

  /* ---------------- API (real or demo) ---------------- */
  const qs = new URLSearchParams(location.search);
  BP.demo = !P.apiUrl || qs.has('demo');
  let offset = 0; // server time - client time
  BP.now = () => new Date(Date.now() + offset);
  BP.revealed = () => BP.now() >= new Date(P.cutoff);

  async function realGet(action) {
    const r = await fetch(P.apiUrl + '?action=' + action + '&t=' + Date.now(), { cache: 'no-store' });
    return r.json();
  }
  async function realPost(body) {
    const r = await fetch(P.apiUrl, { method: 'POST', body: JSON.stringify(body) });
    return r.json();
  }
  BP.status = async function () {
    const r = BP.demo ? Demo.status() : await realGet('status');
    if (r && r.now) offset = new Date(r.now) - Date.now();
    return r;
  };
  BP.all = async () => (BP.demo ? Demo.all() : realGet('all'));
  BP.login = async (name, pin) => (BP.demo ? Demo.login(name, pin) : realPost({ action: 'login', name, pin }));
  BP.save = async (data) => (BP.demo ? Demo.save(data) : realPost(Object.assign({ action: 'save' }, data)));

  /* ---------------- live scores straight from ESPN (runs in the visitor's browser) ----------------
     Google's servers get blocked by ESPN, home browsers don't. Rows in the Scores tab marked
     Manual = TRUE always win; if ESPN can't be reached we fall back to the sheet's scores. */
  const ESPN_ROOT = 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?';
  const ESPN_BASE = ESPN_ROOT + 'seasontype=3&groups=80&limit=200';
  const ESPN_URLS = [ESPN_BASE + '&dates=20261215-20270131', ESPN_BASE];
  const roundOf = (note) => /First Round/i.test(note) ? 'r1' : /Quarterfinal/i.test(note) ? 'qf' : /Semifinal/i.test(note) ? 'sf' : /National Championship/i.test(note) ? 'champ' : 'bowl';
  // fetch that gives up after a few seconds so a slow/blocked request can never hang the page
  function fetchT(url, ms) {
    if (typeof AbortController === 'undefined') return fetch(url, { cache: 'no-store' });
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 8000);
    return fetch(url, { cache: 'no-store', signal: ctl.signal }).finally(() => clearTimeout(t));
  }
  const failWhy = (e) => (e && e.name === 'AbortError' ? 'timed out' : 'blocked or unreachable');
  const noteOf = (ev) => { const c = ev.competitions && ev.competitions[0]; return (c && c.notes && c.notes[0] && c.notes[0].headline) || ev.name || ''; };
  // one ESPN event -> one score row (same shape the Scores tab uses)
  function espnRow(ev, round) {
    const c = ev.competitions && ev.competitions[0];
    if (!c || !c.competitors) return null;
    const home = c.competitors.filter((t) => t.homeAway === 'home')[0], away = c.competitors.filter((t) => t.homeAway === 'away')[0];
    if (!home || !away) return null;
    const note = noteOf(ev), st = c.status.type, live = st.state !== 'pre';
    const nm = (t) => (t.team && (t.team.location || t.team.displayName)) || 'TBD';
    return { id: String(ev.id), game: note, round: round || roundOf(note), kickoff: ev.date, state: st.state, detail: st.shortDetail || st.detail || '',
      awayId: String((away.team && away.team.id) || ''), away: nm(away), awayScore: live ? Number(away.score) : null,
      homeId: String((home.team && home.team.id) || ''), home: nm(home), homeScore: live ? Number(home.score) : null };
  }
  BP.liveScores = async function (sheetScores) {
    sheetScores = sheetScores || [];
    const info = { source: 'sheet', error: '', found: 0, total: P.bowls.length };
    if (BP.demo) return { scores: sheetScores, info };
    let events = null;
    const errs = [];
    for (const u of ESPN_URLS) {
      try {
        const r = await fetchT(u);
        if (!r.ok) { errs.push('HTTP ' + r.status); continue; }
        const d = await r.json();
        if (d && d.events && d.events.length) { events = d.events; break; }
        errs.push('no games listed');
      } catch (e) { errs.push(failWhy(e)); }
    }
    if (!events) { info.error = errs.join(', '); return { scores: sheetScores, info }; }
    const sheet = {};
    sheetScores.forEach((s) => (sheet[s.id] = s));
    const poolIds = new Set(P.bowls.map((b) => b.id));
    const out = [], seen = new Set();
    events.forEach((ev) => {
      const round = roundOf(noteOf(ev)), id = String(ev.id);
      if (round === 'bowl' && !poolIds.has(id)) return;
      const row = espnRow(ev, round);
      if (!row) return;
      seen.add(id);
      out.push(sheet[id] && sheet[id].manual ? sheet[id] : row);
    });
    sheetScores.forEach((s) => { if (!seen.has(s.id)) out.push(s); });   // manual rows / games ESPN doesn't list
    info.source = 'espn';
    info.found = P.bowls.filter((b) => seen.has(b.id)).length;
    return { scores: out, info };
  };
  BP.scoreNote = function (info) {
    if (BP.demo || !info) return '';
    if (info.source === 'espn') return '<p class="muted">Scores: live from ESPN (' + info.found + ' of ' + info.total + ' pool bowl games found). Refreshed ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '.</p>';
    return '<p class="muted">Scores: couldn&rsquo;t reach ESPN from this browser (' + esc(info.error || 'unknown') + '), so showing the scores entered in the pool&rsquo;s Google Sheet.</p>';
  };

  /* ---------------- score-pull test: standings.html?test=celebration ----------------
     Pulls any one game from ESPN by name (it doesn't have to be in the pool) and runs it through
     the same parsing + cover-the-spread code the real pool uses. */
  BP.testPull = async function (text, date) {
    const re = new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const B = ESPN_ROOT + 'limit=200&dates=' + encodeURIComponent(date);
    const tries = [['FBS postseason feed', B + '&seasontype=3&groups=80'], ['FCS postseason feed', B + '&seasontype=3&groups=81'],
      ['all postseason', B + '&seasontype=3'], ['everything that day', B]];
    const log = [];
    for (const t of tries) {
      try {
        const r = await fetchT(t[1]);
        if (!r.ok) { log.push(t[0] + ': HTTP ' + r.status); continue; }
        const d = await r.json(), evs = (d && d.events) || [];
        const hit = evs.filter((ev) => re.test(noteOf(ev) + ' ' + (ev.name || '') + ' ' + (ev.shortName || '')))[0];
        if (hit) return { ok: true, feed: t[0], ev: hit, log };
        log.push(t[0] + ': ' + evs.length + ' games, none matching');
      } catch (e) { log.push(t[0] + ': ' + failWhy(e)); }
    }
    return { ok: false, log };
  };
  BP.testHtml = function (res, text) {
    const head = '<div class="card"><h2>Score pull test: &ldquo;' + esc(text) + '&rdquo;</h2>';
    if (!res.ok) return head + '<p class="err">Could not find that game on ESPN.</p><p class="muted">' + esc(res.log.join(' | ')) + '</p></div>';
    const row = espnRow(res.ev);
    const idx = BP.indexScores([row]);
    // pretend this game is a pool game: home team favored by 3.5, so we exercise the same cover math
    const fake = { id: row.id, spread: 3.5, fav: { id: row.homeId, name: row.home }, dog: { id: row.awayId, name: row.away } };
    const r = BP.bowlResult(fake, idx);
    const scored = row.homeScore != null && row.awayScore != null;
    const status = row.state === 'post' ? 'FINAL' : row.state === 'in' ? 'IN PROGRESS' : 'NOT STARTED';
    const lines = [
      ['Fetched from ESPN', true, 'via the ' + esc(res.feed)],
      ['Game recognized', true, esc(row.game) + ' (ESPN id ' + esc(row.id) + ')'],
      ['Teams + score parsed', scored || row.state === 'pre', scored ? esc(row.away) + ' ' + row.awayScore + ', ' + esc(row.home) + ' ' + row.homeScore : 'no score yet'],
      ['Status', true, status + (row.detail ? ' (' + esc(row.detail) + ')' : '')],
      ['Cover math', !!r.winner || row.state !== 'post', r.winner ? 'with ' + esc(row.home) + ' as a pretend 3.5-point favorite, <b>' + esc(r.winner === 'push' ? 'push' : r.winner === 'fav' ? row.home : row.away) + '</b> covers' : 'waits for a final score']
    ];
    return head + '<table class="std" style="max-width:640px">' + lines.map((l) => '<tr><td style="text-align:left;width:34%"><b>' + l[0] + '</b></td><td style="width:30px">' +
      (l[1] ? '<span class="ok">&#10003;</span>' : '<span class="err">&#10007;</span>') + '</td><td style="text-align:left">' + l[2] + '</td></tr>').join('') + '</table>' +
      '<p class="muted">This game isn&rsquo;t in the pool; this just proves the site can pull and read a real ESPN score.</p></div>';
  };

  /* ---------------- demo backend (no server needed) ---------------- */
  const Demo = (function () {
    const mode = qs.get('demo') === 'post' ? 'post' : 'pre';
    const NOW = new Date(mode === 'post' ? '2027-01-01T22:30:00Z' : '2026-12-14T18:00:00Z');
    if (BP.demo) offset = NOW - Date.now();
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const H = 3600e3;
    const scores = [];
    P.bowls.forEach((b) => {
      const k = new Date(b.kickoff);
      const st = NOW - k > 4 * H ? 'post' : NOW >= k ? 'in' : 'pre';
      const f = 17 + Math.floor(rnd() * 24);
      const d = Math.max(0, Math.round(f - b.spread + (rnd() - 0.5) * 28));
      scores.push({ id: b.id, game: b.bowl, round: 'bowl', kickoff: b.kickoff, state: st, detail: st === 'post' ? 'Final' : st === 'in' ? '3rd 8:21' : '',
        homeId: b.fav.id, home: b.fav.name, homeScore: st === 'pre' ? null : f, awayId: b.dog.id, away: b.dog.name, awayScore: st === 'pre' ? null : d });
    });
    const S = (n) => P.seeds[n];
    function game(id, round, kick, h, a, homeWins) {
      const k = new Date(kick);
      const st = NOW - k > 4 * H ? 'post' : NOW >= k ? 'in' : 'pre';
      const hi = 27 + Math.floor(rnd() * 10), lo = 13 + Math.floor(rnd() * 10);
      const g = { id, game: 'CFP', round, kickoff: kick, state: st, detail: st === 'post' ? 'Final' : st === 'in' ? '2nd 4:10' : '',
        homeId: h ? h.id : '', home: h ? h.name : 'TBD', awayId: a ? a.id : '', away: a ? a.name : 'TBD',
        homeScore: st === 'pre' ? null : homeWins ? hi : lo, awayScore: st === 'pre' ? null : homeWins ? lo : hi };
      scores.push(g);
      return st === 'post' ? (homeWins ? h : a) : null;
    }
    const w85 = game('d1', 'r1', '2026-12-19T20:30Z', S(5), S(12), true);
    const w89 = game('d2', 'r1', '2026-12-19T01:00Z', S(8), S(9), false);
    const w611 = game('d3', 'r1', '2026-12-19T17:00Z', S(6), S(11), false);
    const w710 = game('d4', 'r1', '2026-12-20T00:30Z', S(7), S(10), true);
    game('d5', 'qf', '2026-12-31T00:30Z', S(2), w710, true);
    game('d6', 'qf', '2027-01-01T17:00Z', S(3), w611, false);
    game('d7', 'qf', '2027-01-01T21:00Z', S(1), w89, true);
    game('d8', 'qf', '2027-01-02T01:00Z', S(4), w85, true);
    game('d9', 'sf', '2027-01-15T00:30Z', null, null, true);
    game('d10', 'sf', '2027-01-16T00:30Z', null, null, true);
    game('d11', 'champ', '2027-01-26T00:30Z', null, null, true);

    const names = ['Pat E.', 'Jennifer K.', 'Dan P.', 'Mike C.', 'Cooper P.', 'Hal C. #1', 'Hal C. #2', 'Matt D.', 'Katherine K.', 'Glen L.', 'Marilyn J.', 'Brett D.', 'Colton H.', 'Mick D.'];
    const entries = {};
    names.forEach((n, j) => {
      const picks = {};
      P.bowls.forEach((b) => { picks[b.id] = rnd() < 0.5 ? b.fav.name : b.dog.name; });
      const br = BP.emptyBracket();
      const pickOf = (c) => (c.length < 2 ? c[0] : rnd() < 0.62 ? (NAME2SEED[c[0]] < NAME2SEED[c[1]] ? c[0] : c[1]) : (NAME2SEED[c[0]] < NAME2SEED[c[1]] ? c[1] : c[0]));
      for (let i = 0; i < 4; i++) br.r1[i] = pickOf(candidates(br, 'r1', i));
      for (let i = 0; i < 4; i++) br.qf[i] = pickOf(candidates(br, 'qf', i));
      for (let i = 0; i < 2; i++) br.sf[i] = pickOf(candidates(br, 'sf', i));
      br.champ = pickOf(candidates(br, 'champ', 0));
      entries[n.toLowerCase()] = { name: n, pin: '1234', tiebreaker: 40 + Math.floor(rnd() * 35), picks, bracket: br, created: '', updated: '' };
    });
    const strip = (e) => ({ name: e.name, tiebreaker: e.tiebreaker, picks: e.picks, bracket: e.bracket, created: e.created, updated: e.updated });
    const revealed = () => NOW >= new Date(P.cutoff);
    return {
      status: () => ({ ok: true, demo: mode, now: NOW.toISOString(), cutoff: P.cutoff, revealed: revealed(), names: Object.values(entries).map((e) => e.name), scores }),
      all: () => (revealed() ? { ok: true, entries: Object.values(entries).map(strip), scores } : { ok: false, error: 'hidden' }),
      login: (name, pin) => {
        const key = String(name || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!key) return { ok: false, error: 'Please enter your name.' };
        const e = entries[key];
        if (!e) return { ok: true, exists: false, closed: revealed() };
        if (e.pin !== pin) return { ok: false, error: "That name is taken and the PIN doesn't match. (Demo PINs are 1234.)" };
        return { ok: true, exists: true, closed: revealed(), entry: strip(e) };
      },
      save: (d) => {
        if (revealed()) return { ok: false, error: 'Entries are closed.' };
        if (!/^\d{4}$/.test(d.pin || '')) return { ok: false, error: 'PIN must be exactly 4 digits.' };
        const name = String(d.name).replace(/\s+/g, ' ').trim();
        const key = name.toLowerCase();
        let e = entries[key];
        if (e && e.pin !== d.pin) return { ok: false, error: "PIN doesn't match." };
        if (!e) e = entries[key] = { name, pin: d.pin, picks: {}, bracket: BP.emptyBracket(), created: NOW.toISOString() };
        P.bowls.forEach((b) => {
          const want = d.picks[b.id] || '';
          if (want) e.picks[b.id] = want; else delete e.picks[b.id];
        });
        e.bracket = BP.cleanBracket(d.bracket);
        e.tiebreaker = d.tiebreaker;
        e.updated = NOW.toISOString();
        return { ok: true, entry: strip(e) };
      }
    };
  })();

  /* =====================================================================
     FORM RENDERING (looks like the paper entry form)
     opts: { entry, editable, idx, onChange, showResults }
     ===================================================================== */
  BP.renderForm = function (el, opts) {
    const st = {
      picks: Object.assign({}, (opts.entry && opts.entry.picks) || {}),
      bracket: BP.cleanBracket(opts.entry && opts.entry.bracket),
      tiebreaker: opts.entry && opts.entry.tiebreaker != null ? String(opts.entry.tiebreaker) : '',
      email: (opts.entry && opts.entry.email) || ''
    };
    const idx = opts.idx || BP.indexScores([]);
    const editable = !!opts.editable;
    const score = opts.showResults ? BP.scoreEntry({ picks: st.picks, bracket: st.bracket, tiebreaker: st.tiebreaker }, idx) : null;
    const closed = BP.revealed();

    function teamCell(b, sideKey, lock) {
      const t = b[sideKey];
      const picked = st.picks[b.id] === t.name;
      let cls = 'team ' + sideKey + (picked ? ' picked' : '');
      if (score && picked) cls += ' r-' + score.games[b.id].st;
      if (editable && !lock) cls += ' clickable';
      return '<td class="' + cls + '" data-game="' + b.id + '" data-team="' + esc(t.name) + '"' + (editable && !lock ? ' tabindex="0" role="button" aria-pressed="' + picked + '"' : '') + '>' +
        '<div class="rec">' + esc(t.rec) + '</div><div class="tn"><span class="ink">' + esc(BP.teamLabel(t)) + '</span></div></td>';
    }

    let rows = '';
    P.bowls.forEach((b) => {
      const lock = !editable || closed;
      const r = BP.bowlResult(b, idx);
      let extra = '';
      if (r.state === 'in' || r.state === 'post') {
        extra = '<div class="live ' + r.state + '">' + (r.state === 'post' ? 'Final' : esc(r.detail || 'Live')) + ': ' + esc(b.fav.name) + ' ' + r.fav + ', ' + esc(b.dog.name) + ' ' + r.dog +
          (r.winner ? ' &rarr; <b>' + esc(r.winner === 'push' ? 'push' : b[r.winner].name) + '</b> covers' : '') + '</div>';
      }
      let pts = esc(b.points);
      if (score) {
        const g = score.games[b.id];
        if (g.st === 'win') pts = '<span class="pts-win">+' + g.pts + '</span>';
        else if (g.st === 'loss' || g.st === 'missed') pts = '<span class="pts-loss">0</span><div class="of">of ' + b.points + '</div>';
      }
      rows += '<tr class="game">' + teamCell(b, 'fav', lock) +
        '<td class="mid"><div class="bn">' + esc(b.bowl) + ', ' + esc(BP.fmtPT(b.kickoff)) + '</div><div class="spr">' + BP.fmtSpread(b.spread) + '</div>' + extra + '</td>' +
        teamCell(b, 'dog', lock) + '<td class="pts">' + pts + '</td></tr>';
    });

    const name = opts.entry ? opts.entry.name : '';
    el.innerHTML =
      '<div class="sheet">' +
      '<div class="toprow"><div>e-mail: ' + (editable && !closed ? '<input class="email" type="email" value="' + esc(st.email) + '" placeholder="(optional)">' : '') + '</div>' +
      '<div class="nm">Name: <b>' + esc(name) + '</b></div><div class="ph">' + (score ? 'Points: <b>' + score.total + '</b>' : '') + '</div></div>' +
      '<table class="form"><colgroup><col class="c-fav"><col class="c-mid"><col class="c-dog"><col class="c-pts"></colgroup>' +
      '<tr><td></td><td class="title">' + esc(P.title) + '</td><td></td><td></td></tr>' +
      '<tr><th>Circle or Check Pick</th><th>*&nbsp; POINT SPREAD added to the underdog to determine the final score</th><th>Circle or Check Pick</th><th></th></tr>' +
      '<tr><th>FAVORITE</th><th>BOWL GAME&nbsp; Pacific Standard Time / point spread</th><th>UNDERDOG</th><th>Points</th></tr>' +
      rows +
      '<tr><td colspan="4" class="brcell"><div class="brscroll"><div class="bracket"></div></div></td></tr>' +
      '<tr class="tbrow"><th>TIE BREAKER:</th><td class="tbq">TOTAL points scored in&nbsp; National Championship Game&nbsp;&nbsp; ( ' +
      (editable && !closed ? '<input class="tb" inputmode="numeric" maxlength="3" value="' + esc(st.tiebreaker) + '" aria-label="Tiebreaker">' : '<b>' + esc(st.tiebreaker || '____') + '</b>') +
      ' )' + (score && idx.champTotal != null ? ' &nbsp;actual: <b>' + idx.champTotal + '</b>' : '') + '</td><th>Max Total Pool points</th><td class="pts"><b>' + BP.maxPoints() + '</b></td></tr>' +
      '<tr><td colspan="4" class="rules">' + BP.rulesHtml() + '</td></tr>' +
      '</table></div>';

    renderBracket(el.querySelector('.bracket'), st, editable && !closed, score, () => changed());

    if (editable && !closed) {
      el.querySelectorAll('td.team.clickable').forEach((td) => {
        const act = () => {
          const g = td.dataset.game, t = td.dataset.team;
          st.picks[g] = st.picks[g] === t ? '' : t;
          if (!st.picks[g]) delete st.picks[g];
          const row = td.parentElement;
          row.querySelectorAll('td.team').forEach((x) => { const on = st.picks[g] === x.dataset.team; x.classList.toggle('picked', on); x.setAttribute('aria-pressed', on); });
          changed();
        };
        td.addEventListener('click', act);
        td.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
      });
      const tb = el.querySelector('input.tb');
      tb.addEventListener('input', () => { tb.value = tb.value.replace(/[^\d]/g, ''); st.tiebreaker = tb.value; changed(); });
      const em = el.querySelector('input.email');
      em.addEventListener('input', () => { st.email = em.value; changed(); });
    }
    function changed() { if (opts.onChange) opts.onChange(st); }
    return st;
  };

  BP.rulesHtml = function () {
    return '(A.) ' + esc(P.payment) + ' &amp; complete entry by <b>' + esc(BP.fmtPT(P.cutoff, true)) + ' PT</b>' + (P.cutoffNote ? ' (' + esc(P.cutoffNote) + ')' : '') +
      '. Hard deadline: no late entries and no changes after that. Questions: ' + esc(P.contact) + '<br>' +
      '(B) Click/check your pick for each game, and click teams to advance them through the bracket. Winner of each game is final score + point spread.&nbsp;&nbsp; (C) Winner is entrant with most points.<br>' +
      '(D) TIE BREAKER: Total Points Scored in National Championship. (E.) Winnings: ' + P.payouts.map((p, i) => '(' + ['1st', '2nd', '3rd', '4th', '5th'][i] + ': ' + p + '%)').join('') +
      '<br>Everyone&rsquo;s picks and the standings become visible after ' + esc(BP.fmtPT(P.cutoff, true)) + ' PT.';
  };

  /* ---------------- bracket (drawn like the paper form) ---------------- */
  const U = 27, W = 160, X0 = 4, Y0 = 26;
  const SLOTS = {
    s12: [0, 1], s5: [0, 3], s9: [0, 4], s8: [0, 6], s11: [0, 9.5], s6: [0, 11.5], s10: [0, 12.5], s7: [0, 14.5],
    b4: [1, 0], w0: [1, 2], w1: [1, 5], b1: [1, 7], b3: [1, 8.5], w2: [1, 10.5], w3: [1, 13.5], b2: [1, 15.5],
    q0: [2, 1], q1: [2, 6], q2: [2, 9.5], q3: [2, 14.5], f0: [3, 3.5], f1: [3, 12], ch: [4, 7.75]
  };
  const PAIRS = [['s12', 's5', 'w0'], ['s9', 's8', 'w1'], ['s11', 's6', 'w2'], ['s10', 's7', 'w3'],
    ['b4', 'w0', 'q0'], ['w1', 'b1', 'q1'], ['b3', 'w2', 'q2'], ['w3', 'b2', 'q3'], ['q0', 'q1', 'f0'], ['q2', 'q3', 'f1'], ['f0', 'f1', 'ch']];
  const NEXT = {};
  PAIRS.forEach((p) => { NEXT[p[0]] = p[2]; NEXT[p[1]] = p[2]; });

  function slotVal(k, br) {
    if (k[0] === 's' || k[0] === 'b') return SEED(Number(k.slice(1))).name;
    const i = Number(k.slice(1));
    if (k[0] === 'w') return br.r1[i];
    if (k[0] === 'q') return br.qf[i];
    if (k[0] === 'f') return br.sf[i];
    return br.champ;
  }
  function setSlot(k, br, v) {
    const i = Number(k.slice(1));
    if (k[0] === 'w') br.r1[i] = v; else if (k[0] === 'q') br.qf[i] = v; else if (k[0] === 'f') br.sf[i] = v; else if (k === 'ch') br.champ = v;
  }
  function slotStatus(k, score) {
    if (!score) return '';
    const i = Number(k.slice(1));
    if (k[0] === 'w') return score.bracket.r1[i];
    if (k[0] === 'q') return score.bracket.qf[i];
    if (k[0] === 'f') return score.bracket.sf[i];
    if (k === 'ch') return score.bracket.champ[0];
    return '';
  }

  function renderBracket(host, st, editable, score, onChange) {
    const pos = (k) => ({ x: X0 + SLOTS[k][0] * W, y: Y0 + SLOTS[k][1] * U });
    const H = Y0 + 16 * U + 10, Wd = X0 + 5 * W + 40;
    function draw() {
      const br = st.bracket;
      let svg = '<svg class="lines" width="' + Wd + '" height="' + H + '" aria-hidden="true">';
      Object.keys(SLOTS).forEach((k) => { const p = pos(k); svg += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + (p.x + W) + '" y2="' + p.y + '"/>'; });
      PAIRS.forEach((pr) => { const a = pos(pr[0]), b = pos(pr[1]); svg += '<line x1="' + (a.x + W) + '" y1="' + a.y + '" x2="' + (b.x + W) + '" y2="' + b.y + '"/>'; });
      svg += '</svg>';
      let html = svg;
      Object.keys(SLOTS).forEach((k) => {
        const p = pos(k), v = slotVal(k, br);
        const can = editable && v && NEXT[k];
        const picked = NEXT[k] && v && slotVal(NEXT[k], br) === v;
        const rs = slotStatus(k, score);
        const cls = 'slot' + (can ? ' clickable' : '') + (picked ? ' adv' : '') + (k[0] === 's' || k[0] === 'b' ? ' fixed' : ' pick') + (rs ? ' r-' + rs : '') + (k === 'ch' ? ' champ' : '');
        const seed = v ? BP.seedOf(v) : '';
        html += '<div class="' + cls + '" data-k="' + k + '" style="left:' + p.x + 'px;top:' + (p.y - 21) + 'px;width:' + (W - 6) + 'px"' + (can ? ' tabindex="0" role="button"' : '') + '>' +
          (v ? esc(v) + ' (' + seed + ')' : '') + '</div>';
      });
      html += '<div class="champlabel" style="left:' + (X0 + 4 * W) + 'px;top:' + (Y0 + 7.75 * U + 3) + 'px">CHAMPION</div>';
      html += '<div class="brnote" style="left:' + (X0 + 3 * W + 30) + 'px;top:' + (Y0 + 13.1 * U) + 'px">NO POINT SPREADS FOR CFP BRACKET<br>' +
        (editable ? 'CLICK A TEAM TO ADVANCE IT' : 'PICK WINNER FOR EACH GAME') + '<br>FIRST ROUND ' + P.cfpPoints.r1 + ', SECOND ROUND ' + P.cfpPoints.qf + '<br>SEMIFINAL ' + P.cfpPoints.sf + ', CHAMPIONSHIP ' + P.cfpPoints.champ + '</div>';
      host.style.width = Wd + 'px';
      host.style.height = H + 'px';
      host.innerHTML = html;
      if (editable) {
        host.querySelectorAll('.slot.clickable').forEach((d) => {
          const act = () => {
            const k = d.dataset.k, v = slotVal(k, st.bracket), n = NEXT[k];
            setSlot(n, st.bracket, slotVal(n, st.bracket) === v ? '' : v);
            st.bracket = BP.cleanBracket(st.bracket);
            draw();
            onChange();
          };
          d.addEventListener('click', act);
          d.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
        });
      }
    }
    draw();
  }

  /* ---------------- misc UI ---------------- */
  BP.countdown = function (el, iso, done) {
    function tick() {
      const ms = new Date(iso) - BP.now();
      if (ms <= 0) { el.textContent = 'now'; if (done) done(); return; }
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      el.textContent = (d ? d + 'd ' : '') + h + 'h ' + m + 'm ' + s + 's';
      setTimeout(tick, 1000);
    }
    tick();
  };
  BP.demoBanner = function () {
    if (!BP.demo) return '';
    const m = new URLSearchParams(location.search).get('demo') === 'post' ? 'post' : 'pre';
    return '<div class="demo">DEMO MODE &mdash; fake data, nothing is saved. Pretend time: <b>' + esc(BP.fmtPT(BP.now(), true)) + ' PT</b>. ' +
      (m === 'pre' ? 'See <a href="?demo=post">after the cutoff</a>.' : 'See <a href="?demo=pre">before the cutoff</a>.') +
      (P.apiUrl ? '' : ' (Paste your Apps Script URL into config.js to go live.)') + '</div>';
  };
})();
