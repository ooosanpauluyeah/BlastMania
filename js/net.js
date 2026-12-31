// Rooms by code. Everyone publishes one small object; the newest one wins.
// Own server (server.py): WebSocket relay, works in any network. Plain static hosting: WebRTC through the public
// PeerJS broker. Inside claude.ai: the page's live rooms. The page finds out by itself where it runs.
// Two tabs of one browser: add #local to the address (used for tests).
const Net = {
  t: null, code: '', host: false, mine: {}, onData: null, onLeft: null, onDown: null,
  kind() { return location.hash === '#local' || Net.force === 'local' ? 'local' : window.claude && window.claude.use ? 'room' : Net.own ? 'ws' : 'peer'; },
  own: false, probe: null,
  find() { // is this page served by server.py?
    return this.probe || (this.probe = location.protocol.startsWith('http') && !(window.claude && window.claude.use) ? fetch('bm-server').then(r => r.ok ? r.json() : null).then(d => { Net.own = !!(d && d.blastmania); }).catch(() => { }) : Promise.resolve());
  },
  async open(code, host) {
    this.close(); await this.find(); this.code = code; this.host = host; this.mine = {};
    this.t = await this[this.kind()](code, host); return this.t;
  },
  send(o) { if (!this.t) return; Object.assign(this.mine, o); this.t.set(this.mine); },
  close() { if (this.t) { try { this.t.leave(); } catch (e) { } } this.t = null; },
  async room(code) {
    const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, null))]);
    const room = this.rm || (this.rm = await wait(window.claude.use('room'), 15000));
    if (!room) throw new Error('noroom');
    let r, named = true; try { r = await room.join('bm-' + code.toLowerCase()); } catch (e) { if (e && e.code === 'not_granted') throw new Error('noroom'); r = room; named = false; }
    const self = this, seen = new Set(), un = r.onPeers(ch => {
      for (const p of [...ch.joined, ...ch.updated]) if (!p.sameTab && p.presence && p.presence.c === code) { seen.add(p.peer); self.onData && self.onData(p.peer, p.presence); }
      for (const p of ch.left) if (seen.delete(p.peer)) self.onLeft && self.onLeft(p.peer);
    }, () => self.onDown && self.onDown());
    return { set(o) { r.presence(Object.assign({ c: code }, o)).catch(() => { }); }, leave() { un(); if (named) r.leave().catch(() => { }); else r.presence({ c: null, h: null, L: null, G: null, P: null }).catch(() => { }); } };
  },
  async ws(code, host) {
    const u = new URL('ws', location.href.split('#')[0]); u.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'; u.search = '?room=' + code + (host ? '&host=1' : '');
    const s = new WebSocket(u), self = this; let done = false, ready = false;
    await new Promise((ok, no) => {
      const tm = setTimeout(() => { done = true; s.close(); no(new Error('offline')); }, 12000);
      s.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.t === 'ok') { ready = true; clearTimeout(tm); ok(); }
        else if (m.t === 'err') { done = true; clearTimeout(tm); no(new Error(m.e)); }
        else if (done) return;
        else if (m.t === 'd') self.onData && self.onData(m.id, m.o);
        else if (m.t === 'left') self.onLeft && self.onLeft(m.id);
      };
      s.onclose = () => { clearTimeout(tm); if (done) return; done = true; if (ready) self.onDown && self.onDown('lost'); else no(new Error('offline')); };
    });
    return { set(o) { if (s.readyState === 1 && s.bufferedAmount < 30000) s.send(JSON.stringify(o)); }, leave() { done = true; s.close(); } };
  },
  async peer(code, host) {
    if (!window.Peer) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.append(s); });
    const self = this, P = 'blastmania-' + code, conns = new Set(); let last = null;
    const wire = c => { c.on('open', () => { conns.add(c); if (last) c.send(last); }); c.on('data', d => self.onData && self.onData(c.peer, d)); const bye = () => { if (conns.delete(c)) self.onLeft && self.onLeft(c.peer); }; c.on('close', bye); c.on('error', bye); };
    const p = host ? new Peer(P) : new Peer();
    await new Promise((ok, no) => { const tm = setTimeout(() => no(new Error('offline')), 12000); p.on('open', () => { clearTimeout(tm); ok(); }); p.on('error', e => { clearTimeout(tm); no(new Error(e.type === 'unavailable-id' ? 'taken' : 'offline')); }); });
    p.on('error', () => { }); if (host) p.on('connection', wire); else wire(p.connect(P, { reliable: false, serialization: 'json' }));
    return { set(o) { last = o; for (const c of conns) if (c.open && !(c.dataChannel && c.dataChannel.bufferedAmount > 30000)) c.send(o); }, leave() { p.destroy(); } };
  },
  async local(code) {
    const ch = new BroadcastChannel('bm-' + code), id = Math.random().toString(36).slice(2), self = this;
    ch.onmessage = e => { if (e.data.bye) self.onLeft && self.onLeft(e.data.id); else self.onData && self.onData(e.data.id, e.data.o); };
    const bye = () => { try { ch.postMessage({ id, bye: 1 }); } catch (e) { } }; addEventListener('pagehide', bye);
    return { set(o) { ch.postMessage({ id, o: JSON.parse(JSON.stringify(o)) }); }, leave() { bye(); ch.close(); } };
  }
};
