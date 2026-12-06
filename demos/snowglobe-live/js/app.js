/**
 * SNOWGLOBE.LIVE — Main Interactive Controller
 * Connects the Three.js r170 Stage, Synthesized Holiday Audio,
 * Studio & Gift Unwrap flows, 45s 3D Ornament Arcade, and Netlify Server WebSocket + SSE.
 */

import { SnowglobeStage, FINISH_PRESETS, MOOD_PRESETS } from './scene.js';
import { WORLD_CATALOG } from './worlds.js';
import { HolidayAudio } from './audio.js';
import { SnowglobeNetClient } from './net.js';

const RIBBON_OPTIONS = [
  { id: 'crimson', label: 'Crimson Velvet', swatch: '#991b2e' },
  { id: 'gold', label: 'Midnight & Gold', swatch: '#e5bc61' },
  { id: 'emerald', label: 'Alpine Emerald', swatch: '#146b4e' },
  { id: 'sapphire', label: 'Starlight Sapphire', swatch: '#1f4e8c' },
];

const ARCADE_DURATION = 45.0;

class SnowglobeApp {
  constructor() {
    this.audio = new HolidayAudio();
    this.mode = 'studio'; // 'studio' | 'arcade' | 'unwrap'
    this.ribbonColor = 'crimson';
    this.activeGift = null;
    this.lastMintedGift = null;

    // Arcade scoring state
    this.arcade = {
      running: false,
      timeLeft: ARCADE_DURATION,
      score: 0,
      combo: 1,
      maxCombo: 1,
      caught: 0,
      lastCatchAt: 0,
      frenzyCooldown: 0,
      timerHandle: null,
    };

    // Telemetry snapshot for UI & verification
    this.telemetry = {
      wsConnected: false,
      online: false,
      room: 'LOBBY',
      presenceCount: 1,
      remoteShakesReceived: 0,
      remoteBurstsReceived: 0,
      sseEventsReceived: 0,
      lastHealth: null,
    };

    this._cacheDom();
    this._initStage();
    this._renderStaticControls();
    this._bindUi();
    this._initNetworkingAndRoute();

    // Expose clean read-only inspection & testing bridge
    window.__SNOWGLOBE__ = {
      stage: this.stage,
      net: this.net,
      telemetry: this.telemetry,
      getState: () => ({
        mode: this.mode,
        world: this.stage.state.world,
        finish: this.stage.state.finish,
        mood: this.stage.state.mood,
        recipient: this.stage.state.recipient,
        arcade: {
          running: this.arcade.running,
          score: this.arcade.score,
          combo: this.arcade.combo,
          caught: this.arcade.caught,
          timeLeft: Number(this.arcade.timeLeft.toFixed(1)),
        },
        unwrapState: this.stage.unwrapState,
        telemetry: this.telemetry,
      }),
      getOrnaments: () => this.stage.getActiveOrnamentScreenPoints(),
    };
  }

  _cacheDom() {
    this.el = {
      canvas: document.getElementById('stage-canvas'),
      fxLayer: document.getElementById('fx-layer'),
      roomPill: document.getElementById('room-pill'),
      liveDot: document.getElementById('live-dot'),
      liveStatusText: document.getElementById('live-status-text'),
      btnModeStudio: document.getElementById('btn-mode-studio'),
      btnModeArcade: document.getElementById('btn-mode-arcade'),
      btnUnwrapDemo: document.getElementById('btn-unwrap-demo'),
      btnAudioToggle: document.getElementById('btn-audio-toggle'),
      audioIcon: document.getElementById('audio-icon'),
      btnShake: document.getElementById('btn-shake'),
      sseTickerText: document.getElementById('sse-ticker-text'),
      panel: document.getElementById('atelier-panel'),
      studioView: document.getElementById('studio-view'),
      arcadeView: document.getElementById('arcade-view'),
      worldGrid: document.getElementById('world-grid'),
      mobileWorldStrip: document.getElementById('mobile-world-strip'),
      finishSwatches: document.getElementById('finish-swatches'),
      moodSwatches: document.getElementById('mood-swatches'),
      ribbonSwatches: document.getElementById('ribbon-swatches'),
      inputRecipient: document.getElementById('input-recipient'),
      inputSender: document.getElementById('input-sender'),
      inputNote: document.getElementById('input-note'),
      btnMintGift: document.getElementById('btn-mint-gift'),
      mintResult: document.getElementById('mint-result'),
      mintCodeBadge: document.getElementById('mint-code-badge'),
      mintUrlBox: document.getElementById('mint-url-box'),
      btnCopyGift: document.getElementById('btn-copy-gift'),
      btnPreviewMinted: document.getElementById('btn-preview-minted'),
      // Arcade elements
      arcadeHud: document.getElementById('arcade-hud'),
      hudScore: document.getElementById('hud-score'),
      hudCombo: document.getElementById('hud-combo'),
      hudTime: document.getElementById('hud-time'),
      hudCaught: document.getElementById('hud-caught'),
      btnFrenzy: document.getElementById('btn-frenzy'),
      inputPlayerName: document.getElementById('input-player-name'),
      btnStartArcade: document.getElementById('btn-start-arcade'),
      roundSummary: document.getElementById('round-summary'),
      summaryScore: document.getElementById('summary-score'),
      summaryDetail: document.getElementById('summary-detail'),
      leaderboardList: document.getElementById('leaderboard-list'),
      peersList: document.getElementById('peers-list'),
      roomCodeMeta: document.getElementById('room-code-meta'),
      // Unwrap overlay
      unwrapOverlay: document.getElementById('unwrap-overlay'),
      unwrapKicker: document.getElementById('unwrap-kicker'),
      unwrapRecipient: document.getElementById('unwrap-recipient'),
      unwrapMeta: document.getElementById('unwrap-meta'),
      unwrapNote: document.getElementById('unwrap-note'),
      unwrapActionsWrapped: document.getElementById('unwrap-actions-wrapped'),
      unwrapActionsRevealed: document.getElementById('unwrap-actions-revealed'),
      btnDoUnwrap: document.getElementById('btn-do-unwrap'),
      btnUnwrapShake: document.getElementById('btn-unwrap-shake'),
      btnUnwrapStudio: document.getElementById('btn-unwrap-studio'),
      // Mobile controls
      mobileDock: document.getElementById('mobile-dock'),
      btnMobileShake: document.getElementById('btn-mobile-shake'),
      btnMobileCustomize: document.getElementById('btn-mobile-customize'),
      btnMobileCloseDrawer: document.getElementById('btn-mobile-close-drawer'),
      toast: document.getElementById('toast'),
    };
  }

  _initStage() {
    this.stage = new SnowglobeStage(this.el.canvas, {
      onGestureShake: (intensity) => {
        this.audio.playShake(intensity);
        this.net?.sendShake(intensity);
        this._toast('Snowstorm swirled!');
      },
      onOrnamentCatch: (hit) => this._handleOrnamentCatch(hit),
      onOrnamentMiss: () => this._handleOrnamentMiss(),
    });
    // Sync initial engraving with form defaults
    this.stage.setEngraving(this.el.inputRecipient.value, `FROM ${this.el.inputSender.value}`);
  }

  _renderStaticControls() {
    // 2x2 World Cards + Mobile World Strip
    this.el.worldGrid.innerHTML = '';
    this.el.mobileWorldStrip.innerHTML = '';

    for (const w of Object.values(WORLD_CATALOG)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `world-card${w.id === this.stage.state.world ? ' active' : ''}`;
      btn.dataset.world = w.id;
      btn.innerHTML = `
        <span class="world-card-badge">${w.badge}</span>
        <span class="world-card-name">${w.name}</span>
        <span class="world-card-desc">${w.tagline}</span>
      `;
      btn.addEventListener('click', () => this.selectWorld(w.id, true));
      this.el.worldGrid.appendChild(btn);

      const mChip = document.createElement('button');
      mChip.type = 'button';
      mChip.className = `mobile-world-chip${w.id === this.stage.state.world ? ' active' : ''}`;
      mChip.dataset.world = w.id;
      mChip.textContent = w.name;
      mChip.addEventListener('click', () => this.selectWorld(w.id, true));
      this.el.mobileWorldStrip.appendChild(mChip);
    }

    // Pedestal Finishes
    this.el.finishSwatches.innerHTML = '';
    for (const f of Object.values(FINISH_PRESETS)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `swatch-btn${f.id === this.stage.state.finish ? ' active' : ''}`;
      b.dataset.finish = f.id;
      b.title = f.label;
      b.ariaLabel = f.label;
      b.style.background = `radial-gradient(circle at 30% 30%, #ffffff55, ${f.swatch})`;
      b.addEventListener('click', () => this.selectFinish(f.id, true));
      this.el.finishSwatches.appendChild(b);
    }

    // Aurora Lighting Moods
    this.el.moodSwatches.innerHTML = '';
    for (const m of Object.values(MOOD_PRESETS)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `swatch-btn${m.id === this.stage.state.mood ? ' active' : ''}`;
      b.dataset.mood = m.id;
      b.title = m.label;
      b.ariaLabel = m.label;
      b.style.background = `radial-gradient(circle at 30% 30%, #ffffff66, ${m.swatch})`;
      b.addEventListener('click', () => this.selectMood(m.id, true));
      this.el.moodSwatches.appendChild(b);
    }

    // Gift Box Ribbon Swatches
    this.el.ribbonSwatches.innerHTML = '';
    for (const r of RIBBON_OPTIONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `swatch-btn${r.id === this.ribbonColor ? ' active' : ''}`;
      b.dataset.ribbon = r.id;
      b.title = r.label;
      b.ariaLabel = r.label;
      b.style.background = `radial-gradient(circle at 30% 30%, #ffffff55, ${r.swatch})`;
      b.addEventListener('click', () => {
        this.ribbonColor = r.id;
        this.audio.playSelect();
        this.el.ribbonSwatches.querySelectorAll('.swatch-btn').forEach((node) => {
          node.classList.toggle('active', node.dataset.ribbon === r.id);
        });
      });
      this.el.ribbonSwatches.appendChild(b);
    }
  }

  _bindUi() {
    // Unlock audio smoothly on first user interaction
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);

    // Mode switches
    this.el.btnModeStudio.addEventListener('click', () => this.setMode('studio'));
    this.el.btnModeArcade.addEventListener('click', () => this.setMode('arcade'));

    // Shake Globe CTA + Spacebar shortcut
    const doShake = () => {
      this.audio.playShake(1.15);
      this.stage.shake(1.2);
      this.net?.sendShake(1.2);
      if (this.arcade.running && this.arcade.frenzyCooldown <= 0) {
        this._triggerArcadeFrenzy();
      }
    };
    this.el.btnShake.addEventListener('click', doShake);
    this.el.btnMobileShake.addEventListener('click', doShake);
    this.el.btnUnwrapShake.addEventListener('click', doShake);

    window.addEventListener('keydown', (ev) => {
      if (ev.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        ev.preventDefault();
        doShake();
      }
    });

    // Emote buttons
    document.querySelectorAll('.emote-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.emote;
        this.audio.playSelect();
        this._spawnFloatingEmote(kind);
        this.net?.sendEmote(kind);
      });
    });

    // Audio toggle
    this.el.btnAudioToggle.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.el.audioIcon.innerHTML = muted ? '&#128263;' : '&#128266;';
      this._toast(muted ? 'Crystal chimes muted' : 'Crystal chimes enabled');
    });

    // Room invite copy pill
    this.el.roomPill.addEventListener('click', () => {
      const shareUrl = `${window.location.origin}/?room=${encodeURIComponent(this.net.room)}`;
      this._copyText(shareUrl, `Room link copied (${this.net.room}) — open in another tab for live sync!`);
    });

    // Live Brass Engraving inputs
    const syncEngraving = () => {
      const recipient = this.el.inputRecipient.value.trim() || 'Winter Atelier';
      const sender = this.el.inputSender.value.trim();
      const subtitle = sender ? `FROM ${sender}` : 'WINTER ATELIER · 2026';
      this.stage.setEngraving(recipient, subtitle);
    };
    this.el.inputRecipient.addEventListener('input', syncEngraving);
    this.el.inputSender.addEventListener('input', syncEngraving);
    this.el.inputRecipient.addEventListener('change', () => this.net?.sendCustomize(this.stage.state));

    // Mint Shareable 3D Gift
    this.el.btnMintGift.addEventListener('click', async () => {
      this.audio.playSelect();
      this.el.btnMintGift.disabled = true;
      this.el.btnMintGift.textContent = 'Minting on Netlify Server...';

      const payload = {
        world: this.stage.state.world,
        finish: this.stage.state.finish,
        mood: this.stage.state.mood,
        recipient: this.el.inputRecipient.value.trim() || 'Dear Friend',
        sender: this.el.inputSender.value.trim() || 'Winter Atelier',
        note: this.el.inputNote.value.trim() || 'May your winter shimmer with wonder & warmth.',
        ribbonColor: this.ribbonColor,
      };

      const res = await this.net.mintGift(payload);
      this.el.btnMintGift.disabled = false;
      this.el.btnMintGift.innerHTML = '&#127873; Mint Shareable 3D Gift';

      if (res?.ok && res.gift) {
        this.lastMintedGift = res.gift;
        const fullUrl = `${window.location.origin}${res.sharePath}`;
        this.el.mintCodeBadge.textContent = res.gift.code;
        this.el.mintUrlBox.textContent = fullUrl;
        this.el.mintResult.classList.remove('hidden');
        this.stage.spawnBurst(0, 1.4, 0.8, '#ffd166', 32);
        this.audio.playUnwrap();
        this._toast(`3D Gift ${res.gift.code} minted & ready to share!`);
      }
    });

    this.el.btnCopyGift.addEventListener('click', () => {
      const url = this.el.mintUrlBox.textContent;
      if (url) this._copyText(url, 'Shareable 3D Gift URL copied!');
    });

    this.el.btnPreviewMinted.addEventListener('click', () => {
      if (this.lastMintedGift) {
        this.enterUnwrapMode(this.lastMintedGift);
      }
    });

    // Top-right Unwrap Gift Demo button (loads last minted gift or curated AURA26)
    this.el.btnUnwrapDemo.addEventListener('click', async () => {
      this.audio.playSelect();
      if (this.lastMintedGift) {
        this.enterUnwrapMode(this.lastMintedGift);
        return;
      }
      const demo = (await this.net.fetchGift('AURA26')) || {
        code: 'AURA26',
        world: 'aurora',
        finish: 'obsidian',
        mood: 'aurora',
        recipient: 'Soren Lindqvist',
        sender: 'Tromso Observatory',
        note: 'Captured a fragment of the Borealis under hand-blown crystal just for you.',
        ribbonColor: 'gold',
      };
      this.enterUnwrapMode(demo);
    });

    // Unwrap Overlay actions
    this.el.btnDoUnwrap.addEventListener('click', () => {
      this.audio.playUnwrap();
      this.el.btnDoUnwrap.disabled = true;
      this.el.btnDoUnwrap.textContent = 'Unwrapping...';
      if (this.activeGift?.code) {
        this.net.markGiftUnwrapped(this.activeGift.code);
      }
      this.stage.triggerUnwrap(() => {
        this.el.btnDoUnwrap.disabled = false;
        this.el.btnDoUnwrap.innerHTML = '&#10024; Unwrap Your 3D Gift';
        this.el.unwrapOverlay.classList.add('revealed');
        this.stage.setDesktopPanelOpen(true);
        this.el.unwrapNote.classList.remove('hidden');
        this.el.unwrapActionsWrapped.classList.add('hidden');
        this.el.unwrapActionsRevealed.classList.remove('hidden');
        this.el.unwrapKicker.textContent = `UNWRAPPED · CODE ${this.activeGift?.code || 'GIFT'}`;
      });
    });

    this.el.btnUnwrapStudio.addEventListener('click', () => {
      this.stage.clearGiftBox();
      this.el.unwrapOverlay.classList.add('hidden');
      this.setMode('studio');
      // Clean URL query param cleanly without reload
      try {
        window.history.replaceState({}, '', '/');
      } catch {
        // ignore
      }
    });

    // Arcade controls
    this.el.btnStartArcade.addEventListener('click', () => this.startArcadeRound());
    this.el.btnFrenzy.addEventListener('click', () => this._triggerArcadeFrenzy());
    this.el.inputPlayerName.addEventListener('change', () => {
      this.net?.updateName(this.el.inputPlayerName.value.trim() || 'StarCatcher');
    });

    // Mobile drawer toggle
    this.el.btnMobileCustomize.addEventListener('click', () => {
      const opening = !this.el.panel.classList.contains('mobile-open');
      this.el.panel.classList.toggle('mobile-open', opening);
      this.el.btnMobileCloseDrawer.style.display = opening ? 'block' : 'none';
    });
    this.el.btnMobileCloseDrawer.addEventListener('click', () => {
      this.el.panel.classList.remove('mobile-open');
      this.el.btnMobileCloseDrawer.style.display = 'none';
    });
  }

  async _initNetworkingAndRoute() {
    const params = new URLSearchParams(window.location.search);
    const giftCode = params.get('gift');
    const roomParam = params.get('room') || giftCode || 'LOBBY';
    const initialName = this.el.inputPlayerName.value || 'StarCatcher';

    this.net = new SnowglobeNetClient({
      onHealth: (health) => {
        this.telemetry.lastHealth = health;
      },
      onStatus: ({ online, ws, room, count }) => {
        this.telemetry.online = online;
        this.telemetry.wsConnected = ws;
        this.telemetry.room = room;
        this.telemetry.presenceCount = count;

        this.el.liveDot.classList.toggle('offline', !ws);
        if (ws) {
          this.el.liveStatusText.textContent = `LIVE · ${count} in ${room}`;
        } else if (online) {
          this.el.liveStatusText.textContent = `SERVER · ${room}`;
        } else {
          this.el.liveStatusText.textContent = 'STATIC STUDIO';
        }
        this.el.roomCodeMeta.textContent = `${room} · ${count} online`;
      },
      onPresence: (msg) => {
        this._renderPeers(msg.members || []);
      },
      onRoomWelcome: (msg) => {
        // Hydrate peer list even if alone
        this._renderPeers([{ id: msg.clientId, name: msg.name, score: 0 }]);
      },
      onRemoteShake: (msg) => {
        this.telemetry.remoteShakesReceived++;
        this.stage.shake(msg.intensity || 1.0);
        this.audio.playShake((msg.intensity || 1.0) * 0.7);
        this._toast(`${msg.actor} shook the snowglobe!`);
      },
      onRemoteCustomize: (msg) => {
        if (!msg.state || this.mode === 'unwrap') return;
        if (msg.state.world && msg.state.world !== this.stage.state.world) {
          this.selectWorld(msg.state.world, false);
        }
        if (msg.state.finish && msg.state.finish !== this.stage.state.finish) {
          this.selectFinish(msg.state.finish, false);
        }
        if (msg.state.mood && msg.state.mood !== this.stage.state.mood) {
          this.selectMood(msg.state.mood, false);
        }
        this._toast(`${msg.actor} updated the shared snowglobe`);
      },
      onPeerBurst: (msg) => {
        this.telemetry.remoteBurstsReceived++;
        this.stage.spawnBurst(msg.x, msg.y, msg.z, msg.color || '#ffd166', 24);
        this._setTicker(`${msg.actor} caught an ornament (+${msg.points} ×${msg.combo}) in room ${this.net.room}!`);
      },
      onRoomEmote: (msg) => {
        this._spawnFloatingEmote(msg.kind || 'sparkle');
      },
      onScoreCelebration: (msg) => {
        this.stage.spawnBurst(0, 1.9, 0.5, '#48f5d2', 36);
        this._setTicker(`${msg.player} just posted ${msg.score.toLocaleString()} pts (Rank #${msg.rank})!`);
      },
      onLeaderboard: (list) => {
        this._renderLeaderboard(list);
      },
      onRecentEvents: (events) => {
        if (events?.length > 0) {
          this._formatActivityToTicker(events[0]);
        }
      },
      onActivityEvent: (evt) => {
        this.telemetry.sseEventsReceived++;
        this._formatActivityToTicker(evt);
      },
    });

    await this.net.init(roomParam, initialName);

    // If opened via shareable gift link (`/?gift=XXXX`), load gift and present 3D Gift Box Unwrap!
    if (giftCode) {
      const gift = await this.net.fetchGift(giftCode);
      if (gift) {
        this.enterUnwrapMode(gift);
      } else {
        this._toast(`Gift code "${giftCode}" not found — crafting a fresh snowglobe!`);
      }
    }
  }

  /* ---------- Customization Handlers ---------- */

  selectWorld(worldId, broadcast = false) {
    if (!WORLD_CATALOG[worldId]) return;
    this.stage.setWorld(worldId);
    if (broadcast) this.audio.playSelect();

    // Update active state on desktop & mobile buttons
    this.el.worldGrid.querySelectorAll('.world-card').forEach((n) => {
      n.classList.toggle('active', n.dataset.world === worldId);
    });
    this.el.mobileWorldStrip.querySelectorAll('.mobile-world-chip').forEach((n) => {
      n.classList.toggle('active', n.dataset.world === worldId);
    });

    // Harmonize default aurora mood when switching worlds in Studio
    if (broadcast) {
      const recMood = WORLD_CATALOG[worldId].defaultMood;
      if (recMood) this.selectMood(recMood, false);
      this.net?.sendCustomize(this.stage.state);
    }
  }

  selectFinish(finishId, broadcast = false) {
    if (!FINISH_PRESETS[finishId]) return;
    this.stage.setFinish(finishId);
    if (broadcast) {
      this.audio.playSelect();
      this.net?.sendCustomize(this.stage.state);
    }
    this.el.finishSwatches.querySelectorAll('.swatch-btn').forEach((n) => {
      n.classList.toggle('active', n.dataset.finish === finishId);
    });
  }

  selectMood(moodId, broadcast = false) {
    if (!MOOD_PRESETS[moodId]) return;
    this.stage.setMood(moodId);
    if (broadcast) {
      this.audio.playSelect();
      this.net?.sendCustomize(this.stage.state);
    }
    this.el.moodSwatches.querySelectorAll('.swatch-btn').forEach((n) => {
      n.classList.toggle('active', n.dataset.mood === moodId);
    });
  }

  /* ---------- Mode Switching ---------- */

  setMode(nextMode) {
    if (this.arcade.running && nextMode !== 'arcade') {
      this._endArcadeRound(false);
    }
    this.mode = nextMode;
    this.audio.playSelect();

    if (nextMode !== 'unwrap') {
      this.stage.clearGiftBox();
      this.el.unwrapOverlay.classList.add('hidden');
      this.el.panel.classList.remove('hidden-panel');
      this.stage.setDesktopPanelOpen(true);
    }

    this.el.btnModeStudio.classList.toggle('active', nextMode === 'studio');
    this.el.btnModeArcade.classList.toggle('active', nextMode === 'arcade');
    this.el.studioView.classList.toggle('hidden', nextMode !== 'studio');
    this.el.arcadeView.classList.toggle('hidden', nextMode !== 'arcade');

    if (nextMode === 'arcade') {
      this.net?.fetchLeaderboard();
    } else {
      this.el.arcadeHud.classList.add('hidden');
    }
  }

  enterUnwrapMode(gift) {
    if (this.arcade.running) this._endArcadeRound(false);
    this.activeGift = gift;
    this.mode = 'unwrap';

    // Apply gift's exact 3D configuration inside the wrapped box
    this.selectWorld(gift.world || 'aurora', false);
    this.selectFinish(gift.finish || 'gold', false);
    this.selectMood(gift.mood || 'aurora', false);
    this.stage.setEngraving(gift.recipient || 'Dear Friend', `FROM ${gift.sender || 'WINTER ATELIER'}`);

    // Sync inputs too
    this.el.inputRecipient.value = gift.recipient || 'Dear Friend';
    this.el.inputSender.value = gift.sender || 'Winter Atelier';
    this.el.inputNote.value = gift.note || '';

    // Hide Studio panel so full-bleed 3D Gift Box takes center stage
    this.el.panel.classList.add('hidden-panel');
    this.el.panel.classList.remove('mobile-open');
    this.el.arcadeHud.classList.add('hidden');
    this.stage.setDesktopPanelOpen(false);

    // Mount the 3D Velvet Ribboned Gift Box around the snowglobe
    this.stage.mountGiftBox(gift.ribbonColor || 'crimson');

    // Join the gift's dedicated multiplayer WebSocket room!
    if (gift.code) {
      this.net?.switchRoom(gift.code);
    }

    // Populate Unwrap Invitation Overlay
    this.el.unwrapOverlay.classList.remove('revealed');
    this.el.unwrapKicker.textContent = `BESPOKE 3D CRYSTAL GIFT · CODE ${gift.code || 'DEMO'}`;
    this.el.unwrapRecipient.textContent = `For ${gift.recipient || 'You'}`;
    this.el.unwrapMeta.textContent = `Handcrafted by ${gift.sender || 'Winter Atelier'} · ${WORLD_CATALOG[gift.world]?.name || 'Holiday World'}`;
    this.el.unwrapNote.textContent = `"${gift.note || 'Wishing you warmth and wonder this holiday season.'}"`;
    this.el.unwrapNote.classList.add('hidden');
    this.el.unwrapActionsWrapped.classList.remove('hidden');
    this.el.unwrapActionsRevealed.classList.add('hidden');
    this.el.unwrapOverlay.classList.remove('hidden');
  }

  /* ---------- Live 3D Ornament Arcade ---------- */

  startArcadeRound() {
    this.setMode('arcade');
    this.el.panel.classList.remove('mobile-open');
    this.el.btnMobileCloseDrawer.style.display = 'none';

    this.arcade.running = true;
    this.arcade.timeLeft = ARCADE_DURATION;
    this.arcade.score = 0;
    this.arcade.combo = 1;
    this.arcade.maxCombo = 1;
    this.arcade.caught = 0;
    this.arcade.lastCatchAt = 0;
    this.arcade.frenzyCooldown = 0;

    this.el.roundSummary.classList.add('hidden');
    this.el.arcadeHud.classList.remove('hidden');
    this.el.btnStartArcade.textContent = 'Restart 45s Rush';
    this._syncArcadeHud();

    this.stage.startArcade();
    this.audio.playShake(0.9);

    clearInterval(this.arcade.timerHandle);
    this.arcade.timerHandle = setInterval(() => {
      if (!this.arcade.running) return;
      this.arcade.timeLeft = Math.max(0, this.arcade.timeLeft - 0.1);
      if (this.arcade.frenzyCooldown > 0) {
        this.arcade.frenzyCooldown = Math.max(0, this.arcade.frenzyCooldown - 0.1);
      }
      // Decay combo if > 2.6s since last catch
      if (this.arcade.combo > 1 && performance.now() - this.arcade.lastCatchAt > 2600) {
        this.arcade.combo = 1;
      }
      this._syncArcadeHud();
      if (this.arcade.timeLeft <= 0) {
        this._endArcadeRound(true);
      }
    }, 100);
  }

  _triggerArcadeFrenzy() {
    if (!this.arcade.running || this.arcade.frenzyCooldown > 0) return;
    this.arcade.frenzyCooldown = 9.0;
    this.stage.spawnFrenzyWave();
    this.audio.playShake(1.3);
    this.net?.sendShake(1.3);
    this._toast('Snowstorm Frenzy — 4 bonus ornaments dropped!');
    this._syncArcadeHud();
  }

  _handleOrnamentCatch(hit) {
    if (!this.arcade.running) return;
    const now = performance.now();
    if (this.arcade.lastCatchAt && now - this.arcade.lastCatchAt < 2500) {
      this.arcade.combo = Math.min(8, this.arcade.combo + 1);
    } else {
      this.arcade.combo = 1;
    }
    this.arcade.lastCatchAt = now;
    this.arcade.maxCombo = Math.max(this.arcade.maxCombo, this.arcade.combo);

    const earned = hit.basePoints * this.arcade.combo;
    this.arcade.score += earned;
    this.arcade.caught++;

    this.audio.playCatch(this.arcade.combo, hit.isRare);
    this._spawnScorePop(hit.screenPos.x, hit.screenPos.y, `+${earned} ×${this.arcade.combo}`, hit.colorHex);
    this._syncArcadeHud();

    // Broadcast live 3D particle burst to multiplayer WebSocket room peers
    this.net?.sendOrnamentHit({
      pos3d: hit.pos3d,
      points: earned,
      combo: this.arcade.combo,
      totalScore: this.arcade.score,
      colorHex: hit.colorHex,
    });
  }

  _handleOrnamentMiss() {
    if (!this.arcade.running) return;
    this.arcade.combo = 1;
    this._syncArcadeHud();
  }

  async _endArcadeRound(submitScore = true) {
    this.arcade.running = false;
    clearInterval(this.arcade.timerHandle);
    this.stage.stopArcade();
    this.el.arcadeHud.classList.add('hidden');
    this.el.btnStartArcade.innerHTML = '&#9733; Play Again (45s)';

    if (!submitScore) return;

    this.audio.playFinish();
    this.stage.spawnBurst(0, 1.8, 0.4, '#ffd166', 40);

    const player = this.el.inputPlayerName.value.trim() || 'StarCatcher';
    const result = await this.net.submitScore({
      player,
      score: this.arcade.score,
      maxCombo: this.arcade.maxCombo,
      caught: this.arcade.caught,
      world: this.stage.state.world,
    });

    this.el.summaryScore.textContent = `${this.arcade.score.toLocaleString()} pts`;
    const rankStr = result?.rank ? `Global Rank #${result.rank} · ` : '';
    this.el.summaryDetail.textContent = `${rankStr}${this.arcade.caught} caught · Max ×${this.arcade.maxCombo} combo`;
    this.el.roundSummary.classList.remove('hidden');
    this._toast(`Score posted: ${this.arcade.score.toLocaleString()} pts!`);
  }

  _syncArcadeHud() {
    this.el.hudScore.textContent = this.arcade.score.toLocaleString();
    this.el.hudCombo.textContent = `×${this.arcade.combo}`;
    this.el.hudTime.textContent = `${this.arcade.timeLeft.toFixed(1)}s`;
    this.el.hudCaught.textContent = String(this.arcade.caught);

    if (this.arcade.frenzyCooldown > 0) {
      this.el.btnFrenzy.disabled = true;
      this.el.btnFrenzy.textContent = `Frenzy ${Math.ceil(this.arcade.frenzyCooldown)}s`;
    } else {
      this.el.btnFrenzy.disabled = false;
      this.el.btnFrenzy.innerHTML = '&#10052; Shake Frenzy';
    }
  }

  /* ---------- Live Feed, Leaderboard & Micro-FX ---------- */

  _renderLeaderboard(list) {
    if (!Array.isArray(list) || list.length === 0) return;
    this.el.leaderboardList.innerHTML = list
      .map(
        (entry, idx) => `
      <div class="lb-row${idx === 0 ? ' top-1' : ''}">
        <span class="lb-rank">#${idx + 1}</span>
        <span class="lb-name">${this._escapeHtml(entry.player)}</span>
        <span class="lb-combo">&times;${entry.maxCombo || 1}</span>
        <span class="lb-score">${Number(entry.score || 0).toLocaleString()}</span>
      </div>`
      )
      .join('');
  }

  _renderPeers(members) {
    if (!Array.isArray(members) || members.length === 0) {
      this.el.peersList.innerHTML = '<span class="peer-chip">Solo in room</span>';
      return;
    }
    this.el.peersList.innerHTML = members
      .map((m) => `<span class="peer-chip">${this._escapeHtml(m.name)}${m.score ? ` · ${m.score}` : ''}</span>`)
      .join('');
  }

  _formatActivityToTicker(evt) {
    if (!evt) return;
    if (evt.type === 'gift_minted') {
      this._setTicker(`Gift ${evt.code} crafted for ${evt.recipient} (${WORLD_CATALOG[evt.world]?.name || evt.world})`);
    } else if (evt.type === 'gift_unwrapped') {
      this._setTicker(`${evt.recipient} just unwrapped 3D Gift ${evt.code}!`);
    } else if (evt.type === 'score_posted') {
      this._setTicker(`${evt.player} scored ${Number(evt.score).toLocaleString()} pts (×${evt.maxCombo}) in Ornament Rush!`);
    } else if (evt.type === 'room_shake') {
      this._setTicker(`${evt.actor} unleashed a snowstorm in Room ${evt.room}`);
    }
  }

  _setTicker(text) {
    this.el.sseTickerText.textContent = text;
  }

  _spawnScorePop(x, y, text, color = '#ffd166') {
    const node = document.createElement('div');
    node.className = 'score-pop';
    node.textContent = text;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.color = color;
    this.el.fxLayer.appendChild(node);
    setTimeout(() => node.remove(), 950);
  }

  _spawnFloatingEmote(kind) {
    const map = { sparkle: '✨', snow: '❄️', bell: '🔔' };
    const node = document.createElement('div');
    node.className = 'emote-float';
    node.textContent = map[kind] || '✨';
    node.style.left = `${14 + Math.random() * 44}%`;
    this.el.fxLayer.appendChild(node);
    setTimeout(() => node.remove(), 2200);
  }

  _toast(message) {
    this.el.toast.textContent = message;
    this.el.toast.classList.add('visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.el.toast.classList.remove('visible');
    }, 2600);
  }

  async _copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      this._toast(okMsg);
    } catch {
      this._toast(okMsg);
    }
  }

  _escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SnowglobeApp();
});
