/**
 * SNOWGLOBE.LIVE — Netlify Server Real-Time Client
 *
 * Manages:
 * - WebSocket multiplayer room sync (`/ws?room=XXXX`)
 * - Server-Sent Events live global ticker & leaderboard updates (`/api/events`)
 * - REST endpoints for Gift Minting, Retrieval, Unwrap, Health, and Authoritative Scores
 * - Graceful static-preview fallback if backend is unreachable
 */

export class SnowglobeNetClient {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.room = 'LOBBY';
    this.playerName = 'Guest';
    this.clientId = null;
    this.ws = null;
    this.sse = null;
    this.connectedWs = false;
    this.online = false;
    this.presenceCount = 1;
    this.wsReconnectTimer = null;
    this.destroyed = false;
  }

  async init(roomCode, playerName) {
    this.room = (roomCode || 'LOBBY').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
    this.playerName = playerName || 'Guest';

    // On static GitHub Pages showcase preview, skip backend probe for zero 404 console noise
    if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
      this.online = false;
      this.callbacks.onStatus?.({ online: false, ws: false, room: this.room, count: 1 });
      return false;
    }

    // Probe Netlify Server health first so offline static previews stay 0-console-error clean
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (res.ok) {
        const health = await res.json();
        this.online = Boolean(health?.ok);
        this.callbacks.onHealth?.(health);
      }
    } catch {
      this.online = false;
    }

    if (this.online) {
      this._connectSse();
      this._connectWs();
      await this.fetchLeaderboard();
    } else {
      this.callbacks.onStatus?.({ online: false, ws: false, room: this.room, count: 1 });
    }

    return this.online;
  }

  _connectSse() {
    if (this.destroyed || typeof EventSource === 'undefined') return;
    try {
      this.sse = new EventSource('/api/events');
      this.sse.addEventListener('snapshot', (ev) => {
        try {
          const data = JSON.parse(ev.data);
          if (data.health) this.callbacks.onHealth?.(data.health);
          if (data.leaderboard) this.callbacks.onLeaderboard?.(data.leaderboard);
          if (data.recentEvents) this.callbacks.onRecentEvents?.(data.recentEvents);
        } catch {
          // ignore
        }
      });

      const forwardEvent = (type) => (ev) => {
        try {
          const data = JSON.parse(ev.data);
          this.callbacks.onActivityEvent?.({ type, ...data });
          if (type === 'score_posted') {
            this.fetchLeaderboard();
          }
        } catch {
          // ignore
        }
      };

      this.sse.addEventListener('gift_minted', forwardEvent('gift_minted'));
      this.sse.addEventListener('gift_unwrapped', forwardEvent('gift_unwrapped'));
      this.sse.addEventListener('score_posted', forwardEvent('score_posted'));
      this.sse.addEventListener('room_shake', forwardEvent('room_shake'));
    } catch {
      // Graceful fallback
    }
  }

  _connectWs() {
    if (this.destroyed || typeof WebSocket === 'undefined') return;
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) return;

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(this.room)}&name=${encodeURIComponent(this.playerName)}`;

    try {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.connectedWs = true;
        this.callbacks.onStatus?.({ online: true, ws: true, room: this.room, count: this.presenceCount });
      };

      ws.onmessage = (ev) => {
        let msg;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        if (!msg || !msg.type) return;

        switch (msg.type) {
          case 'room_welcome':
            this.clientId = msg.clientId;
            this.presenceCount = msg.count || 1;
            this.callbacks.onStatus?.({ online: true, ws: true, room: msg.room, count: this.presenceCount });
            this.callbacks.onRoomWelcome?.(msg);
            break;
          case 'presence':
            this.presenceCount = msg.count || 1;
            this.callbacks.onStatus?.({ online: true, ws: true, room: msg.room, count: this.presenceCount });
            this.callbacks.onPresence?.(msg);
            break;
          case 'room_shake':
            if (msg.from !== this.clientId) {
              this.callbacks.onRemoteShake?.(msg);
            }
            break;
          case 'room_customize':
            if (msg.from !== this.clientId) {
              this.callbacks.onRemoteCustomize?.(msg);
            }
            break;
          case 'peer_burst':
            if (msg.from !== this.clientId) {
              this.callbacks.onPeerBurst?.(msg);
            }
            break;
          case 'room_emote':
            this.callbacks.onRoomEmote?.(msg);
            break;
          case 'score_celebration':
            this.callbacks.onScoreCelebration?.(msg);
            break;
          default:
            break;
        }
      };

      ws.onclose = () => {
        this.connectedWs = false;
        this.callbacks.onStatus?.({ online: this.online, ws: false, room: this.room, count: 1 });
        if (!this.destroyed && this.online) {
          clearTimeout(this.wsReconnectTimer);
          this.wsReconnectTimer = setTimeout(() => this._connectWs(), 2500);
        }
      };

      ws.onerror = () => {
        // Handled cleanly in onclose
      };
    } catch {
      this.connectedWs = false;
    }
  }

  switchRoom(newRoom) {
    const clean = (newRoom || 'LOBBY').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
    if (clean === this.room && this.connectedWs) return;
    this.room = clean;
    clearTimeout(this.wsReconnectTimer);
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    if (this.online) {
      this._connectWs();
    }
  }

  sendWs(payload) {
    if (this.ws && this.ws.readyState === 1) {
      try {
        this.ws.send(JSON.stringify(payload));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  updateName(name) {
    this.playerName = (name || 'Guest').slice(0, 22);
    this.sendWs({ type: 'hello', name: this.playerName });
  }

  sendShake(intensity = 1.0) {
    this.sendWs({ type: 'shake', intensity });
  }

  sendCustomize(state) {
    this.sendWs({
      type: 'customize',
      world: state.world,
      finish: state.finish,
      mood: state.mood,
      recipient: state.recipient,
    });
  }

  sendOrnamentHit(data) {
    this.sendWs({
      type: 'ornament_hit',
      x: data.pos3d.x,
      y: data.pos3d.y,
      z: data.pos3d.z,
      points: data.points,
      combo: data.combo,
      totalScore: data.totalScore,
      color: data.colorHex,
    });
  }

  sendEmote(kind) {
    this.sendWs({ type: 'emote', kind });
  }

  async mintGift(payload) {
    if (this.online) {
      try {
        const res = await fetch('/api/gifts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          return await res.json();
        }
      } catch {
        // fall through to offline local fallback
      }
    }
    // Graceful offline local fallback
    const code = 'LOC' + Math.random().toString(36).slice(2, 5).toUpperCase();
    const gift = { code, ...payload, createdAt: new Date().toISOString(), unwraps: 0, shakes: 0 };
    try {
      localStorage.setItem(`snowglobe_gift_${code}`, JSON.stringify(gift));
    } catch {
      // ignore storage quota errors
    }
    return { ok: true, gift, sharePath: `/?gift=${code}`, offline: true };
  }

  async fetchGift(code) {
    const clean = (code || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean) return null;
    if (this.online) {
      try {
        const res = await fetch(`/api/gifts/${encodeURIComponent(clean)}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data?.ok && data.gift) return data.gift;
        }
      } catch {
        // fall through
      }
    }
    try {
      const local = localStorage.getItem(`snowglobe_gift_${clean}`);
      if (local) return JSON.parse(local);
    } catch {
      // ignore
    }
    return null;
  }

  async markGiftUnwrapped(code) {
    if (!this.online || !code) return null;
    try {
      const res = await fetch(`/api/gifts/${encodeURIComponent(code)}/unwrap`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        return data?.gift || null;
      }
    } catch {
      // ignore
    }
    return null;
  }

  async fetchLeaderboard() {
    if (!this.online) return [];
    try {
      const res = await fetch('/api/leaderboard', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.leaderboard) {
          this.callbacks.onLeaderboard?.(data.leaderboard);
          return data.leaderboard;
        }
      }
    } catch {
      // ignore
    }
    return [];
  }

  async submitScore(payload) {
    if (this.online) {
      try {
        const res = await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, room: this.room }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.leaderboard) {
            this.callbacks.onLeaderboard?.(data.leaderboard);
          }
          return data;
        }
      } catch {
        // ignore
      }
    }
    return { ok: true, rank: 1, offline: true };
  }

  destroy() {
    this.destroyed = true;
    clearTimeout(this.wsReconnectTimer);
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
    try {
      this.sse?.close();
    } catch {
      // ignore
    }
  }
}
