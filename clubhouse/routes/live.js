// Routes: live match invites and moves (Battleships, Golf) and Frostbound / Block Battle room invites.
const { pool } = require('../lib/db');
const { send, readBody } = require('../lib/http');
const { notify } = require('../lib/progress');
const { isFriend } = require('../lib/challenges');
const { MATCHES, COOPS, COOP_MS, LIVE, nextId, newMatch, finishMatch, tickMatch, matchView, chargeFees } = require('../lib/live/matches');
const chips = require('../lib/chips');

module.exports = async function (req, res, url, p, m, me) {
  if (p === '/api/match' && m === 'POST') {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), to = +b.to;
    if (!LIVE[b.game]) return send(res, 400, { error: 'That game has no live matches yet.' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    if ((await chips.wallet(me)).chips < chips.C.LIVE_ENTRY) return send(res, 402, { error: `Live matches cost ${chips.C.LIVE_ENTRY} chips. You're out for now.` });
    const ps = (await pool.query('SELECT id, name, hero FROM club_players WHERE id = ANY($1)', [[me, to]])).rows;
    const P = (id) => { const x = ps.find(q => q.id === id); return { id, name: x.name, hero: x.hero }; };
    const mt = newMatch(b.game, P(me), P(to));
    await notify(to, 'match', `${mt.pa.name} invited you to a live ${LIVE[b.game].name} match (${chips.C.LIVE_ENTRY} chips each, winner gets ${chips.C.LIVE_PRIZE})`, '#match-' + mt.id);
    return send(res, 200, { id: mt.id });
  }
  if (p === '/api/coop' && m === 'POST') { // Frostbound: invite a friend into my open world
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const b = await readBody(req), to = +b.to, code = String(b.code || ''), game = b.game === 'tetris' ? 'tetris' : 'frostbound';
    if (!(game === 'tetris' ? /^[A-Z]{4}$/ : /^[A-Z0-9]{6}$/).test(code)) return send(res, 400, { error: 'bad code' });
    if (!to || to === me || !(await isFriend(me, to))) return send(res, 400, { error: 'You can only invite friends.' });
    const from = (await pool.query('SELECT id, name, hero FROM club_players WHERE id=$1', [me])).rows[0];
    for (const [k, c] of COOPS) if (c.a === me && c.b === to) COOPS.delete(k);
    const c = { id: nextId(), a: me, b: to, from, code, game, created: Date.now() };
    COOPS.set(c.id, c);
    await notify(to, 'match', game === 'tetris' ? `${from.name} invited you to a Block Battle room` : `${from.name} invited you to their Frostbound world`, (game === 'tetris' ? '#tjoin-' : '#fjoin-') + c.id);
    return send(res, 200, { id: c.id });
  }
  const cj = /^\/api\/coop\/(\d+)(\/decline)?$/.exec(p);
  if (cj) {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const c = COOPS.get(+cj[1]);
    if (!c || c.b !== me || Date.now() - c.created > COOP_MS) return send(res, 404, { error: 'That invite has run out. Ask your friend to invite you again.' });
    if (cj[2] && m === 'POST') { COOPS.delete(c.id); return send(res, 200, { ok: true }); }
    return send(res, 200, { code: c.code, from: c.from, game: c.game });
  }
  if (p === '/api/matches' && m === 'GET') {
    if (!me) return send(res, 200, { invites: [] });
    const out = [];
    for (const c of COOPS.values()) if (c.b === me && Date.now() - c.created < COOP_MS) out.push({ id: c.id, game: c.game, coop: true, from: c.from, at: c.created });
    for (const mt of MATCHES.values()) { tickMatch(mt); if (mt.status === 'invited' && mt.b === me) out.push({ id: mt.id, game: mt.game, from: mt.pa, at: mt.created }); }
    return send(res, 200, { invites: out });
  }
  const mm = /^\/api\/match\/(\d+)(?:\/(fleet|fire|pass|leave|decline|move))?$/.exec(p);
  if (mm) {
    if (!me) return send(res, 401, { error: 'Sign in first' });
    const mt = MATCHES.get(+mm[1]);
    if (!mt || (mt.a !== me && mt.b !== me)) return send(res, 404, { error: 'That match is over or does not exist.' });
    const side = mt.a === me ? 'a' : 'b', opp = side === 'a' ? 'b' : 'a';
    mt.seen[side] = Date.now();
    tickMatch(mt);
    const act = mm[2];
    if (!act && m === 'GET') {
      if (mt.status === 'invited' && side === 'b') {
        // take both entry fees once, then start (a second poll while paying waits for the same result)
        mt.starting = mt.starting || chargeFees(mt).then(err => {
          if (err) { mt.starting = null; return err; }
          mt.status = 'placing'; mt.seen.a = Math.max(mt.seen.a, Date.now() - 20000); if (LIVE[mt.game].join) LIVE[mt.game].join(mt);
          return null;
        });
        const err = await mt.starting;
        if (err) return send(res, 402, { error: err });
      }
      return send(res, 200, matchView(mt, side, +url.searchParams.get('since') || 0));
    }
    if (m !== 'POST') return send(res, 405, { error: 'method' });
    const b = await readBody(req);
    if (act === 'decline') { if (mt.status === 'invited') { mt.status = 'declined'; mt.done = Date.now(); } return send(res, 200, { ok: true }); }
    if (act === 'leave') {
      if (mt.status === 'invited') { mt.status = 'declined'; mt.done = Date.now(); }
      else if (mt.status === 'placing' || mt.status === 'battle') finishMatch(mt, opp, 'left');
      return send(res, 200, { ok: true });
    }
    return send(res, ...LIVE[mt.game].act(mt, side, opp, act, b));
  }

  /* ----- notifications ----- */
};

