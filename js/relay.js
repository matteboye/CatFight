// A tiny MQTT-over-WebSocket client: just enough to pass small messages through a free public relay.
// It is the backup route for players whose networks won't let devices connect directly.
export class Relay {
  constructor(url, topic, onMessage, onState) { Object.assign(this, { url, topic, onMessage, onState, up: false, tries: 0, dead: false, buf: new Uint8Array(0) }); this.open(); }
  static str(s) { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  static packet(type, body) { const len = []; let n = body.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; len.push(b); } while (n); const out = new Uint8Array(1 + len.length + body.length); out[0] = type; out.set(len, 1); out.set(body, 1 + len.length); return out; }
  open() {
    if (this.dead) return; clearTimeout(this.timer); let ws; try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch (e) { return this.again(); } ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0);
    const slow = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => ws.send(Relay.packet(0x10, [...Relay.str('MQTT'), 4, 2, 0, 50, ...Relay.str('cats' + Math.random().toString(36).slice(2, 14))]));
    ws.onmessage = e => { if (this.ws !== ws) return; const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; this.read(slow); };
    ws.onclose = () => { clearTimeout(slow); if (this.ws !== ws) return; const was = this.up; this.up = false; clearInterval(this.ping); if (was) this.onState(this); this.again(); }; ws.onerror = () => { };
  }
  again() { if (this.dead) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.open(), Math.min(30000, 1500 * 2 ** this.tries++)); }
  read(slow) {
    for (;;) {
      const b = this.buf; if (b.length < 2) return; let n = 0, m = 1, i = 1, c; do { if (i >= b.length) return; if (i > 4) { this.ws.close(); return; } c = b[i++]; n += (c & 127) * m; m *= 128; } while (c & 128); if (b.length < i + n) return; const type = b[0] >> 4, body = b.subarray(i, i + n); this.buf = b.slice(i + n);
      if (type === 2) { if (body[1] !== 0) { this.ws.close(); return; } this.ws.send(Relay.packet(0x82, [0, 1, ...Relay.str(this.topic), 0])); }
      else if (type === 9) { clearTimeout(slow); if (body[2] > 2) { this.ws.close(); return; } this.up = true; this.tries = 0; clearInterval(this.ping); this.ping = setInterval(() => { if (this.ws.readyState === 1) this.ws.send(new Uint8Array([0xC0, 0])); }, 25000); this.onState(this); }
      else if (type === 3) { const t = (body[0] << 8) + body[1]; this.onMessage(body.slice(2 + t), this); }
    }
  }
  send(bytes) { if (!this.up || this.ws.readyState !== 1 || this.ws.bufferedAmount > 60000) return false; const t = Relay.str(this.topic), b = new Uint8Array(t.length + bytes.length); b.set(t); b.set(bytes, t.length); this.ws.send(Relay.packet(0x30, b)); return true; }
  wakeUp() { if (!this.up && !this.dead && this.ws.readyState > 1) { this.tries = 0; this.open(); } }
  close() { this.dead = true; clearTimeout(this.timer); clearInterval(this.ping); try { this.ws.close(); } catch (e) { } }
}
