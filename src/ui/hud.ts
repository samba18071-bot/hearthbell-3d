import { CHAPTERS } from '../game/chapters.ts';
import type { ChapterId, HudSnapshot } from '../game/types.ts';

export interface HudCallbacks {
  onStartChapter: (id: ChapterId) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onTriggerBell: () => void;
  onTriggerDash: () => void;
  onLaunchFirework: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchJump: (held: boolean) => void;
}

const ICONS = {
  soundOn: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  pause: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="9" y1="6" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="18"/></svg>`,
  bell: `<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  bellSm: `<svg class="icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="#ffd970" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  flame: `<svg class="icon-svg-sm" viewBox="0 0 24 24" fill="#ffb84d" stroke="#ffe59e" stroke-width="1.4" stroke-linejoin="round"><path d="M12 2c1.5 3.5 5 5.6 5 10a5 5 0 1 1-10 0c0-2.5 1.3-4.6 2.7-6.2.1 1.6 1 2.7 1.9 3.1C11.4 6.7 11.4 4.2 12 2z"/></svg>`,
  star: `<svg class="icon-svg-sm" viewBox="0 0 24 24" fill="#ffe59e"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z"/></svg>`,
  spark: `<svg class="icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>`,
};

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class HearthbellHud {
  private readonly root: HTMLElement;
  private readonly cb: HudCallbacks;
  private selectedChapter: ChapterId = 'candlewick';

  // Sections
  private readonly titleEl: HTMLElement;
  private readonly hudEl: HTMLElement;
  private readonly pauseEl: HTMLElement;
  private readonly victoryEl: HTMLElement;
  private readonly dimmedEl: HTMLElement;
  private readonly touchEl: HTMLElement;

  // Title controls
  private readonly chapterButtons = new Map<ChapterId, HTMLButtonElement>();
  private readonly chapterDescEl: HTMLElement;
  private readonly titleMuteBtn: HTMLButtonElement;

  // Active HUD dynamic refs
  private readonly hearthsVal: HTMLElement;
  private readonly bellsVal: HTMLElement;
  private readonly ornVal: HTMLElement;
  private readonly clockVal: HTMLElement;
  private readonly compassArrow: HTMLElement;
  private readonly compassText: HTMLElement;
  private readonly scoreVal: HTMLElement;
  private readonly hudMuteBtn: HTMLButtonElement;
  private readonly toastEl: HTMLElement;
  private readonly warmthFill: HTMLElement;
  private readonly warmthText: HTMLElement;
  private readonly beatRing: HTMLElement;
  private readonly comboText: HTMLElement;
  private readonly comboSub: HTMLElement;
  private readonly statusTags: HTMLElement;

  // Victory refs
  private readonly victorySub: HTMLElement;
  private readonly vScore: HTMLElement;
  private readonly vTime: HTMLElement;
  private readonly vOrns: HTMLElement;
  private readonly vPostKicker: HTMLElement;
  private readonly vPostTitle: HTMLElement;
  private readonly vPostBlurb: HTMLElement;
  private readonly vNextBtn: HTMLButtonElement;
  private readonly dProgress: HTMLElement;
  private readonly dHearths: HTMLElement;
  private readonly dScore: HTMLElement;

  // Last chapter id cached for next-chapter flow
  private lastChapterId: ChapterId = 'candlewick';

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;

    // ==================== 1. TITLE SCREEN ====================
    this.titleEl = el('div', 'title-overlay');
    const topBar = el('div', 'title-top-bar');
    const badge = el('div', 'festival-badge', '✦ Christmas Eve Edition · 3D');
    this.titleMuteBtn = el('button', 'icon-btn');
    this.titleMuteBtn.innerHTML = ICONS.soundOn;
    this.titleMuteBtn.type = 'button';
    this.titleMuteBtn.setAttribute('aria-label', 'Toggle audio');
    this.titleMuteBtn.addEventListener('click', () => this.cb.onToggleMute());
    topBar.append(badge, this.titleMuteBtn);

    const hero = el('div', 'title-hero');
    hero.append(
      el('p', 'game-subtitle', 'The Midnight Bellkeeper'),
      el('h1', 'game-title', 'Hearthbell'),
      el('p', 'game-tagline', 'Glide across snowy rooftops, ring your brass handbell on the carol beat, and awaken every glowing hearth before midnight.'),
    );

    const pills = el('div', 'chapter-pills');
    for (const ch of CHAPTERS) {
      const btn = el('button', 'chapter-pill', ch.name);
      btn.type = 'button';
      if (ch.id === this.selectedChapter) btn.classList.add('active');
      btn.addEventListener('click', () => {
        this.selectedChapter = ch.id;
        this.syncSelectedChapter();
      });
      this.chapterButtons.set(ch.id, btn);
      pills.append(btn);
    }
    this.chapterDescEl = el('div', 'chapter-desc-line', CHAPTERS[0]!.description);

    const ctaRow = el('div', 'cta-row');
    const playBtn = el('button', 'btn-primary');
    playBtn.innerHTML = `${ICONS.bell}<span>Play Chapter</span>`;
    playBtn.type = 'button';
    playBtn.addEventListener('click', () => this.cb.onStartChapter(this.selectedChapter));
    const yuleBtn = el('button', 'btn-secondary');
    yuleBtn.innerHTML = `${ICONS.spark}<span>Peaceful Yule</span>`;
    yuleBtn.type = 'button';
    yuleBtn.addEventListener('click', () => this.cb.onStartChapter('yule'));
    ctaRow.append(playBtn, yuleBtn);

    hero.append(pills, this.chapterDescEl, ctaRow);

    const controls = el('div', 'controls-strip');
    const keys: Array<[string, string]> = [
      ['WASD', 'Move'],
      ['Space', 'Jump · Hold to Glide'],
      ['Click / F', 'Ring Bell'],
      ['Shift', 'Starlight Dash'],
      ['Drag / Q E', 'Orbit Camera'],
    ];
    for (const [k, lbl] of keys) {
      const item = el('span', 'kbd-item');
      item.append(el('span', 'kbd', k), el('span', '', lbl));
      controls.append(item);
    }

    this.titleEl.append(topBar, hero, controls);

    // ==================== 2. ACTIVE GAMEPLAY HUD ====================
    this.hudEl = el('div', 'hud-layer hidden');
    const hudTop = el('div', 'hud-top');

    const leftCluster = el('div', 'hud-cluster');
    const hearthsPill = el('div', 'hud-pill');
    const hIcon = el('span');
    hIcon.innerHTML = ICONS.flame;
    this.hearthsVal = el('span', 'accent', '0/8');
    hearthsPill.append(hIcon, this.hearthsVal);

    const bellsPill = el('div', 'hud-pill');
    const bIcon = el('span');
    bIcon.innerHTML = ICONS.bellSm;
    this.bellsVal = el('span', 'accent', '0/1');
    bellsPill.append(bIcon, this.bellsVal);

    const ornPill = el('div', 'hud-pill subtle');
    const oIcon = el('span');
    oIcon.innerHTML = ICONS.star;
    this.ornVal = el('span', '', '0/6');
    ornPill.append(oIcon, this.ornVal);
    leftCluster.append(hearthsPill, bellsPill, ornPill);

    const compass = el('div', 'hud-compass');
    this.clockVal = el('span', '', '2:55');
    const cRing = el('div', 'compass-ring');
    this.compassArrow = el('div', 'compass-arrow');
    cRing.append(this.compassArrow);
    this.compassText = el('span', '', 'Hearth · 12m');
    compass.append(this.clockVal, cRing, this.compassText);

    const rightCluster = el('div', 'hud-cluster');
    const scorePill = el('div', 'hud-pill');
    const sIcon = el('span');
    sIcon.innerHTML = ICONS.star;
    this.scoreVal = el('span', 'accent', '0');
    scorePill.append(sIcon, this.scoreVal);

    this.hudMuteBtn = el('button', 'icon-btn');
    this.hudMuteBtn.innerHTML = ICONS.soundOn;
    this.hudMuteBtn.type = 'button';
    this.hudMuteBtn.setAttribute('aria-label', 'Toggle audio');
    this.hudMuteBtn.addEventListener('click', () => this.cb.onToggleMute());

    const pauseBtn = el('button', 'icon-btn');
    pauseBtn.innerHTML = ICONS.pause;
    pauseBtn.type = 'button';
    pauseBtn.setAttribute('aria-label', 'Pause game');
    pauseBtn.addEventListener('click', () => this.cb.onTogglePause());
    rightCluster.append(scorePill, this.hudMuteBtn, pauseBtn);

    hudTop.append(leftCluster, compass, rightCluster);

    const hudBottom = el('div', 'hud-bottom');
    this.toastEl = el('div', 'hud-toast hidden');

    const dock = el('div', 'hud-dock');
    const warmthBlock = el('div', 'warmth-block');
    const warmthLblRow = el('div', 'warmth-label');
    this.warmthText = el('span', '', '100%');
    warmthLblRow.append(el('span', '', 'Warmth'), this.warmthText);
    const barTrack = el('div', 'bar-track');
    this.warmthFill = el('div', 'bar-fill');
    this.warmthFill.style.width = '100%';
    barTrack.append(this.warmthFill);
    warmthBlock.append(warmthLblRow, barTrack);

    const beatWrap = el('div', 'beat-ring-wrap');
    beatWrap.setAttribute('role', 'button');
    beatWrap.setAttribute('aria-label', 'Ring Hearthbell');
    this.beatRing = el('div', 'beat-ring');
    const beatIcon = el('span', 'beat-center');
    beatIcon.innerHTML = ICONS.bellSm;
    beatWrap.append(this.beatRing, beatIcon);
    beatWrap.addEventListener('click', () => this.cb.onTriggerBell());

    const comboChip = el('div', 'combo-chip');
    this.comboText = el('span', '', 'Carol x0');
    this.comboSub = el('span', '', 'Ring on beat');
    this.comboSub.style.fontSize = '10px';
    this.comboSub.style.color = '#b6c8e4';
    comboChip.append(this.comboText, this.comboSub);

    this.statusTags = el('div', 'status-tags');

    dock.append(warmthBlock, beatWrap, comboChip);
    hudBottom.append(this.toastEl, this.statusTags, dock);

    // ==================== 3. TOUCH CONTROLS ====================
    this.touchEl = el('div', 'touch-controls hidden');
    const joyBase = el('div', 'joystick-base');
    const joyKnob = el('div', 'joystick-knob');
    joyBase.append(joyKnob);
    this.wireJoystick(joyBase, joyKnob);

    const touchActions = el('div', 'touch-actions');
    const dashBtn = el('button', 'touch-btn', 'Dash');
    dashBtn.type = 'button';
    dashBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.cb.onTriggerDash();
    });
    const jumpBtn = el('button', 'touch-btn', 'Jump');
    jumpBtn.type = 'button';
    jumpBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.cb.onTouchJump(true);
    });
    jumpBtn.addEventListener('pointerup', () => this.cb.onTouchJump(false));
    jumpBtn.addEventListener('pointercancel', () => this.cb.onTouchJump(false));
    jumpBtn.addEventListener('pointerleave', () => this.cb.onTouchJump(false));

    const ringBtn = el('button', 'touch-btn primary', 'Ring');
    ringBtn.type = 'button';
    ringBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.cb.onTriggerBell();
    });

    touchActions.append(dashBtn, jumpBtn, ringBtn);
    this.touchEl.append(joyBase, touchActions);

    this.hudEl.append(hudTop, this.touchEl, hudBottom);

    // ==================== 4. PAUSE MODAL ====================
    this.pauseEl = el('div', 'modal-backdrop hidden');
    const pCard = el('div', 'modal-card');
    pCard.append(el('h2', 'modal-title', 'Paused'), el('p', 'modal-sub', 'Take a warm breath beneath the aurora.'));
    const pActions = el('div', 'modal-actions');
    const resumeBtn = el('button', 'btn-primary', 'Resume');
    resumeBtn.type = 'button';
    resumeBtn.addEventListener('click', () => this.cb.onTogglePause());
    const restartBtn = el('button', 'btn-secondary', 'Restart');
    restartBtn.type = 'button';
    restartBtn.addEventListener('click', () => this.cb.onRestart());
    const titleBtn = el('button', 'btn-secondary', 'Title Screen');
    titleBtn.type = 'button';
    titleBtn.addEventListener('click', () => this.cb.onReturnTitle());
    pActions.append(resumeBtn, restartBtn, titleBtn);
    pCard.append(pActions);
    this.pauseEl.append(pCard);

    // ==================== 5. VICTORY POSTCARD MODAL ====================
    this.victoryEl = el('div', 'modal-backdrop hidden');
    const vCard = el('div', 'modal-card');
    this.victorySub = el('p', 'modal-sub', 'The village glows golden under the Christmas stars.');
    vCard.append(el('h2', 'modal-title', 'Midnight Rings!'), this.victorySub);

    const vStats = el('div', 'stats-grid');
    const makeStat = (lbl: string): [HTMLElement, HTMLElement] => {
      const box = el('div', 'stat-box');
      const val = el('div', 'stat-val', '0');
      box.append(val, el('div', 'stat-lbl', lbl));
      return [box, val];
    };
    const [b1, vScore] = makeStat('Score');
    const [b2, vTime] = makeStat('Time');
    const [b3, vOrns] = makeStat('Ornaments');
    this.vScore = vScore;
    this.vTime = vTime;
    this.vOrns = vOrns;
    vStats.append(b1, b2, b3);

    const post = el('div', 'postcard-box');
    this.vPostKicker = el('div', 'postcard-kicker', 'Festival Postcard');
    this.vPostTitle = el('div', 'postcard-title', '');
    this.vPostBlurb = el('p', 'postcard-blurb', '');
    post.append(this.vPostKicker, this.vPostTitle, this.vPostBlurb);

    const vActions = el('div', 'modal-actions');
    this.vNextBtn = el('button', 'btn-primary', 'Next Chapter');
    this.vNextBtn.type = 'button';
    this.vNextBtn.addEventListener('click', () => {
      const curIdx = CHAPTERS.findIndex((c) => c.id === this.lastChapterId);
      const next = CHAPTERS[(curIdx + 1) % CHAPTERS.length]!;
      this.cb.onStartChapter(next.id);
    });
    const fwBtn = el('button', 'btn-secondary');
    fwBtn.innerHTML = `${ICONS.spark}<span>Firework</span>`;
    fwBtn.type = 'button';
    fwBtn.addEventListener('click', () => this.cb.onLaunchFirework());
    const vReplay = el('button', 'btn-secondary', 'Play Again');
    vReplay.type = 'button';
    vReplay.addEventListener('click', () => this.cb.onRestart());
    const vHome = el('button', 'btn-secondary', 'Chapters');
    vHome.type = 'button';
    vHome.addEventListener('click', () => this.cb.onReturnTitle());
    vActions.append(this.vNextBtn, fwBtn, vReplay, vHome);

    vCard.append(vStats, post, vActions);
    this.victoryEl.append(vCard);

    // ==================== 6. DIMMED / RETRY MODAL ====================
    this.dimmedEl = el('div', 'modal-backdrop hidden');
    const dCard = el('div', 'modal-card');
    dCard.append(
      el('h2', 'modal-title', 'Lantern Dimmed'),
      el('p', 'modal-sub', 'The midnight frost hush drifted in — ring on the beat to chain warmth and ride chimney updrafts!'),
    );
    const dStats = el('div', 'stats-grid');
    const [db1, dProgress] = makeStat('Awakened');
    const [db2, dHearths] = makeStat('Hearths');
    const [db3, dScore] = makeStat('Score');
    this.dProgress = dProgress;
    this.dHearths = dHearths;
    this.dScore = dScore;
    dStats.append(db1, db2, db3);

    const dActions = el('div', 'modal-actions');
    const retryBtn = el('button', 'btn-primary', 'Try Again');
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', () => this.cb.onRestart());
    const dTitleBtn = el('button', 'btn-secondary', 'Title Screen');
    dTitleBtn.type = 'button';
    dTitleBtn.addEventListener('click', () => this.cb.onReturnTitle());
    dActions.append(retryBtn, dTitleBtn);
    dCard.append(dStats, dActions);
    this.dimmedEl.append(dCard);

    this.root.append(this.titleEl, this.hudEl, this.pauseEl, this.victoryEl, this.dimmedEl);
  }

  private syncSelectedChapter(): void {
    const ch = CHAPTERS.find((c) => c.id === this.selectedChapter) ?? CHAPTERS[0]!;
    for (const [id, btn] of this.chapterButtons.entries()) {
      btn.classList.toggle('active', id === ch.id);
    }
    this.chapterDescEl.textContent = `${ch.subtitle} — ${ch.description}`;
  }

  private wireJoystick(base: HTMLElement, knob: HTMLElement): void {
    let activeId: number | null = null;
    const maxDist = 34;

    const updateFromPointer = (clientX: number, clientY: number) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(maxDist, dist);
      const nx = dist > 0.01 ? dx / dist : 0;
      const ny = dist > 0.01 ? dy / dist : 0;
      knob.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
      this.cb.onTouchMove((nx * clamped) / maxDist, (ny * clamped) / maxDist);
    };

    const reset = () => {
      activeId = null;
      knob.style.transform = 'translate(0, 0)';
      this.cb.onTouchMove(0, 0);
    };

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activeId = e.pointerId;
      base.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      updateFromPointer(e.clientX, e.clientY);
    });
    base.addEventListener('pointerup', (e) => {
      if (e.pointerId === activeId) reset();
    });
    base.addEventListener('pointercancel', reset);
  }

  public update(snap: HudSnapshot): void {
    this.lastChapterId = snap.chapter.id;

    const muteIcon = snap.muted ? ICONS.soundOff : ICONS.soundOn;
    if (this.titleMuteBtn.dataset.muted !== String(snap.muted)) {
      this.titleMuteBtn.innerHTML = muteIcon;
      this.hudMuteBtn.innerHTML = muteIcon;
      this.titleMuteBtn.dataset.muted = String(snap.muted);
    }

    this.titleEl.classList.toggle('hidden', snap.phase !== 'title' && snap.phase !== 'loading');
    this.hudEl.classList.toggle('hidden', snap.phase !== 'playing' && snap.phase !== 'paused');
    this.pauseEl.classList.toggle('hidden', snap.phase !== 'paused');
    this.victoryEl.classList.toggle('hidden', snap.phase !== 'victory');
    this.dimmedEl.classList.toggle('hidden', snap.phase !== 'dimmed');
    this.touchEl.classList.toggle('hidden', !snap.isTouchDevice || snap.phase !== 'playing');

    if (snap.phase === 'playing' || snap.phase === 'paused') {
      this.hearthsVal.textContent = `${snap.hearthsLit}/${snap.hearthsTotal}`;
      this.bellsVal.textContent = `${snap.bellsRung}/${snap.bellsTotal}`;
      this.ornVal.textContent = `${snap.ornamentsFound}/${snap.ornamentsTotal}`;
      this.scoreVal.textContent = snap.score.toLocaleString();
      this.clockVal.textContent = snap.chapter.isPeaceful ? '∞' : formatClock(snap.timeRemainingSec);
      this.compassArrow.style.transform = `rotate(${snap.targetBearingDeg.toFixed(1)}deg)`;
      this.compassText.textContent = snap.targetDistance > 0 ? `${snap.targetLabel} · ${snap.targetDistance}m` : 'All Lit!';

      this.warmthFill.style.width = `${snap.warmth}%`;
      this.warmthFill.classList.toggle('low', snap.warmth < 32);
      this.warmthText.textContent = snap.chapter.isPeaceful ? 'Cozy' : `${snap.warmth}%`;

      const scale = 1 + snap.beatPulse * 0.24;
      this.beatRing.style.transform = `scale(${scale.toFixed(3)})`;
      this.beatRing.classList.toggle('active', snap.inBeatWindow);

      this.comboText.textContent = snap.combo >= 3 ? `CHORUS x${snap.combo}` : `Carol x${snap.combo}`;
      this.comboSub.textContent = snap.combo >= 3 ? 'Wide bell wave!' : snap.inBeatWindow ? 'Beat peak!' : 'Ring on beat';

      const tags: string[] = [];
      if (snap.isInUpdraft) tags.push('<span class="status-tag">Updraft Lift</span>');
      else if (snap.isGliding) tags.push('<span class="status-tag">Gliding</span>');
      if (snap.isOnIce) tags.push('<span class="status-tag ice">Ice Skating</span>');
      this.statusTags.innerHTML = tags.join('');

      if (snap.toastText) {
        this.toastEl.textContent = snap.toastText;
        this.toastEl.className = `hud-toast${snap.toastTone === 'gold' ? '' : ` ${snap.toastTone}`}`;
      } else {
        this.toastEl.classList.add('hidden');
      }
    }

    if (snap.phase === 'victory') {
      const nextBest = snap.isNewBest ? ' · New Best!' : '';
      this.victorySub.textContent = `${snap.chapter.name} is bright and singing${nextBest}`;
      this.vScore.textContent = snap.score.toLocaleString();
      this.vTime.textContent = formatClock(snap.elapsedSec);
      this.vOrns.textContent = `${snap.ornamentsFound}/${snap.ornamentsTotal}`;
      this.vPostKicker.textContent = `${snap.chapter.postcard.tradition} · ${snap.chapter.postcard.origin}`;
      this.vPostTitle.textContent = snap.chapter.postcard.title;
      this.vPostBlurb.textContent = snap.chapter.postcard.blurb;
      const curIdx = CHAPTERS.findIndex((c) => c.id === snap.chapter.id);
      this.vNextBtn.textContent = curIdx === 2 ? 'Enter Peaceful Yule' : 'Next Chapter';
    }

    if (snap.phase === 'dimmed') {
      this.dProgress.textContent = snap.progressLabel;
      this.dHearths.textContent = `${snap.hearthsLit}/${snap.hearthsTotal}`;
      this.dScore.textContent = snap.score.toLocaleString();
    }
  }
}
