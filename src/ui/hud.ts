import { CHAPTERS } from '../game/chapters.ts';
import { CHAPTER_STORY, STORY_SPEAKERS } from '../game/story.ts';
import type { ChapterId, HudSnapshot, StoryLine } from '../game/types.ts';
import { SPEAKER_PORTRAITS } from './portraits.ts';

export interface HudCallbacks {
  onStartChapter: (id: ChapterId, skipIntro?: boolean) => void;
  onAdvanceIntro: () => void;
  onSkipIntro: () => void;
  onTalkBlip: (speaker: string) => void;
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
  lock: `<svg class="icon-svg-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  check: `<svg class="icon-svg-xs" viewBox="0 0 24 24" fill="none" stroke="#62f2b4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
};

const CHAPTER_SHORT: Record<ChapterId, string> = {
  candlewick: 'Ch. I',
  belfry: 'Ch. II',
  starspire: 'Ch. III',
  yule: 'Epilogue',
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

function renderStarsText(count: number): string {
  const filled = Math.max(0, Math.min(3, count));
  return '★'.repeat(filled) + '☆'.repeat(3 - filled);
}

function renderSpeakerLine(line: StoryLine, compact = false): { row: HTMLElement; textEl: HTMLElement } {
  const speaker = STORY_SPEAKERS[line.speaker];
  const row = el('div', compact ? 'story-line compact' : 'story-line');
  const avatar = el('div', 'speaker-portrait');
  avatar.style.borderColor = speaker.accent;
  avatar.style.boxShadow = `0 0 16px ${speaker.accent}3d`;
  avatar.innerHTML = SPEAKER_PORTRAITS[line.speaker];

  const body = el('div', 'speaker-body');
  const header = el('div', 'speaker-header');
  const name = el('span', 'speaker-name', speaker.name);
  name.style.color = speaker.accent;
  const role = el('span', 'speaker-role', speaker.role);
  header.append(name, role);
  const text = el('p', 'speaker-text', line.text);
  body.append(header, text);

  row.append(avatar, body);
  return { row, textEl: text };
}

export class HearthbellHud {
  private readonly root: HTMLElement;
  private readonly cb: HudCallbacks;
  private selectedChapter: ChapterId = 'candlewick';
  private userPickedChapter = false;

  // Sections
  private readonly fxVignette: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly introEl: HTMLElement;
  private readonly hudEl: HTMLElement;
  private readonly pauseEl: HTMLElement;
  private readonly victoryEl: HTMLElement;
  private readonly dimmedEl: HTMLElement;
  private readonly touchEl: HTMLElement;

  // Typewriter state
  private typewriterTimer: number | null = null;
  private typewriterFull = '';
  private typewriterEl: HTMLElement | null = null;
  private lastPhase: HudSnapshot['phase'] = 'loading';

  // Title controls
  private readonly chapterButtons = new Map<ChapterId, HTMLButtonElement>();
  private readonly chapterMetaEls = new Map<ChapterId, HTMLElement>();
  private readonly chapterStateEls = new Map<ChapterId, HTMLElement>();
  private readonly chapterDescEl: HTMLElement;
  private readonly chapterMetaLine: HTMLElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly yuleBtn: HTMLButtonElement;
  private readonly titleMuteBtn: HTMLButtonElement;

  // Story Intro cutscene refs
  private readonly introChapterKicker: HTMLElement;
  private readonly introChapterTitle: HTMLElement;
  private readonly introSpeakerSlot: HTMLElement;
  private readonly introDots: HTMLElement;
  private readonly introNextBtn: HTMLButtonElement;
  private introRenderKey = '';

  // Active HUD dynamic refs
  private readonly hearthsVal: HTMLElement;
  private readonly bellsVal: HTMLElement;
  private readonly ornVal: HTMLElement;
  private readonly clockVal: HTMLElement;
  private readonly compassArrow: HTMLElement;
  private readonly compassText: HTMLElement;
  private readonly questPill: HTMLElement;
  private readonly scoreVal: HTMLElement;
  private readonly hudMuteBtn: HTMLButtonElement;
  private readonly toastEl: HTMLElement;
  private readonly storyBannerEl: HTMLElement;
  private storyBannerKey = '';
  private readonly warmthFill: HTMLElement;
  private readonly warmthText: HTMLElement;
  private readonly dashFill: HTMLElement;
  private readonly beatRing: HTMLElement;
  private readonly comboText: HTMLElement;
  private readonly comboSub: HTMLElement;
  private readonly statusTags: HTMLElement;

  // Victory refs
  private readonly victoryKicker: HTMLElement;
  private readonly victoryTitle: HTMLElement;
  private readonly victoryStars: HTMLElement;
  private readonly victorySub: HTMLElement;
  private readonly victoryOutroBox: HTMLElement;
  private victoryOutroKey = '';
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

  // Cached state
  private lastChapterId: ChapterId = 'candlewick';
  private nextChapterId: ChapterId | null = 'belfry';
  private unlockedSet = new Set<ChapterId>(['candlewick', 'yule']);

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;

    // Subtle atmospheric screen-edge vignette (frost when cold, gold glow in Chorus Overdrive)
    this.fxVignette = el('div', 'fx-vignette');

    // ==================== 1. TITLE SCREEN (STORYBOOK ENTRY) ====================
    this.titleEl = el('div', 'title-overlay');
    const topBar = el('div', 'title-top-bar');
    const badge = el('div', 'festival-badge', '✦ A Christmas Eve Story · 3 Chapters');
    this.titleMuteBtn = el('button', 'icon-btn');
    this.titleMuteBtn.innerHTML = ICONS.soundOn;
    this.titleMuteBtn.type = 'button';
    this.titleMuteBtn.setAttribute('aria-label', 'Toggle audio');
    this.titleMuteBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onToggleMute();
    });
    topBar.append(badge, this.titleMuteBtn);

    const hero = el('div', 'title-hero');
    hero.append(
      el('p', 'game-subtitle', 'The Midnight Bellkeeper'),
      el('h1', 'game-title', 'Hearthbell'),
      el(
        'p',
        'game-tagline',
        'On Christmas Eve, the Long Hush silenced every hearth. Follow Pip across three story chapters to rekindle Hearthbell Hollow before midnight.',
      ),
    );

    const pills = el('div', 'chapter-pills');
    for (const ch of CHAPTERS) {
      const btn = el('button', 'chapter-pill story-pill');
      btn.type = 'button';
      const top = el('span', 'pill-top');
      const stateIcon = el('span', 'pill-state');
      const label = el('span', 'pill-label', `${CHAPTER_SHORT[ch.id]} · ${ch.name}`);
      top.append(stateIcon, label);
      const meta = el('span', 'pill-meta', '');
      btn.append(top, meta);
      if (ch.id === this.selectedChapter) btn.classList.add('active');
      btn.addEventListener('click', () => {
        if (!this.unlockedSet.has(ch.id)) return;
        this.userPickedChapter = true;
        this.selectedChapter = ch.id;
        this.syncSelectedChapter();
      });
      this.chapterButtons.set(ch.id, btn);
      this.chapterStateEls.set(ch.id, stateIcon);
      this.chapterMetaEls.set(ch.id, meta);
      pills.append(btn);
    }

    const firstStory = CHAPTER_STORY[this.selectedChapter];
    const storyCard = el('div', 'title-story-card');
    this.chapterMetaLine = el('div', 'title-story-kicker', `${firstStory.actLabel} · ${firstStory.clockTime} · ${firstStory.chapterTitle}`);
    this.chapterDescEl = el('div', 'chapter-desc-line', CHAPTERS[0]!.description);
    storyCard.append(this.chapterMetaLine, this.chapterDescEl);

    const ctaRow = el('div', 'cta-row');
    this.playBtn = el('button', 'btn-primary');
    this.playBtn.innerHTML = `${ICONS.bell}<span>Begin Story · Chapter I</span>`;
    this.playBtn.type = 'button';
    this.playBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onStartChapter(this.selectedChapter, false);
    });
    this.yuleBtn = el('button', 'btn-secondary');
    this.yuleBtn.innerHTML = `${ICONS.spark}<span>Free-Roam Yule</span>`;
    this.yuleBtn.type = 'button';
    this.yuleBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onStartChapter('yule', false);
    });
    ctaRow.append(this.playBtn, this.yuleBtn);

    hero.append(pills, storyCard, ctaRow);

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

    // ==================== 2. STORY INTRO CUTSCENE OVERLAY ====================
    this.introEl = el('div', 'intro-overlay hidden');
    const introTop = el('div', 'intro-top');
    const introHeading = el('div', 'intro-heading');
    this.introChapterKicker = el('div', 'intro-kicker', 'Chapter I · Act I');
    this.introChapterTitle = el('h2', 'intro-title', 'The First Ember');
    introHeading.append(this.introChapterKicker, this.introChapterTitle);

    const skipBtn = el('button', 'btn-secondary intro-skip', 'Skip Intro');
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onSkipIntro();
    });
    introTop.append(introHeading, skipBtn);

    const introBottom = el('div', 'intro-dialogue-card');
    introBottom.addEventListener('click', (e) => {
      // Clicking anywhere on the dialogue card finishes typing or advances cleanly
      if ((e.target as HTMLElement).closest('button')) return;
      this.handleIntroAdvanceOrComplete();
    });
    this.introSpeakerSlot = el('div', 'intro-speaker-slot');
    const introFooter = el('div', 'intro-footer');
    this.introDots = el('div', 'intro-dots');
    const introHint = el('span', 'intro-hint', 'Space / Enter to continue');
    this.introNextBtn = el('button', 'btn-primary intro-next', 'Continue →');
    this.introNextBtn.type = 'button';
    this.introNextBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.handleIntroAdvanceOrComplete();
    });
    introFooter.append(this.introDots, introHint, this.introNextBtn);
    introBottom.append(this.introSpeakerSlot, introFooter);

    this.introEl.append(introTop, introBottom);

    // ==================== 3. ACTIVE GAMEPLAY HUD ====================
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

    const centerStack = el('div', 'hud-center-stack');
    const compass = el('div', 'hud-compass');
    this.clockVal = el('span', '', '2:55');
    const cRing = el('div', 'compass-ring');
    this.compassArrow = el('div', 'compass-arrow');
    cRing.append(this.compassArrow);
    this.compassText = el('span', '', 'Hearth · 12m');
    compass.append(this.clockVal, cRing, this.compassText);
    this.questPill = el('div', 'hud-quest-pill', 'Wake Candlewick Lane hearths');
    centerStack.append(compass, this.questPill);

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
    this.hudMuteBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onToggleMute();
    });

    const pauseBtn = el('button', 'icon-btn');
    pauseBtn.innerHTML = ICONS.pause;
    pauseBtn.type = 'button';
    pauseBtn.setAttribute('aria-label', 'Pause game');
    pauseBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onTogglePause();
    });
    rightCluster.append(scorePill, this.hudMuteBtn, pauseBtn);

    hudTop.append(leftCluster, centerStack, rightCluster);

    const hudBottom = el('div', 'hud-bottom');
    this.storyBannerEl = el('div', 'story-banner hidden');
    this.storyBannerEl.setAttribute('aria-live', 'polite');
    this.toastEl = el('div', 'hud-toast hidden');
    this.toastEl.setAttribute('aria-live', 'polite');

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
    const dashTrack = el('div', 'dash-track');
    this.dashFill = el('div', 'dash-fill');
    this.dashFill.style.width = '100%';
    dashTrack.append(this.dashFill);
    comboChip.append(this.comboText, this.comboSub, dashTrack);

    this.statusTags = el('div', 'status-tags');

    dock.append(warmthBlock, beatWrap, comboChip);
    hudBottom.append(this.storyBannerEl, this.toastEl, this.statusTags, dock);

    // ==================== 4. TOUCH CONTROLS ====================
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

    // ==================== 5. PAUSE MODAL ====================
    this.pauseEl = el('div', 'modal-backdrop hidden');
    const pCard = el('div', 'modal-card');
    pCard.append(el('h2', 'modal-title', 'Paused'), el('p', 'modal-sub', 'Take a warm breath beneath the aurora.'));
    const pKeys = el('div', 'pause-controls');
    const pKeyPairs: Array<[string, string]> = [
      ['WASD', 'Move'],
      ['Space', 'Jump / Glide'],
      ['F / Click', 'Ring Bell'],
      ['Shift', 'Dash'],
      ['Q / E', 'Orbit'],
      ['R', 'Restart'],
      ['M', 'Mute'],
    ];
    for (const [k, v] of pKeyPairs) {
      const chip = el('span', 'kbd-item');
      chip.append(el('span', 'kbd', k), el('span', '', v));
      pKeys.append(chip);
    }
    const pActions = el('div', 'modal-actions');
    const resumeBtn = el('button', 'btn-primary', 'Resume');
    resumeBtn.type = 'button';
    resumeBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onTogglePause();
    });
    const restartBtn = el('button', 'btn-secondary', 'Restart Chapter');
    restartBtn.type = 'button';
    restartBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onRestart();
    });
    const titleBtn = el('button', 'btn-secondary', 'Story Menu');
    titleBtn.type = 'button';
    titleBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onReturnTitle();
    });
    pActions.append(resumeBtn, restartBtn, titleBtn);
    pCard.append(pKeys, pActions);
    this.pauseEl.append(pCard);

    // ==================== 6. VICTORY / CHAPTER COMPLETE MODAL ====================
    this.victoryEl = el('div', 'modal-backdrop hidden');
    const vCard = el('div', 'modal-card modal-wide');
    this.victoryKicker = el('div', 'modal-kicker', 'Chapter I Complete');
    this.victoryTitle = el('h2', 'modal-title', 'Midnight Rings!');
    this.victoryStars = el('div', 'star-row', '★★★');
    this.victorySub = el('p', 'modal-sub', 'The village glows golden under the Christmas stars.');
    this.victoryOutroBox = el('div', 'outro-story-box');
    vCard.append(this.victoryKicker, this.victoryTitle, this.victoryStars, this.victorySub, this.victoryOutroBox);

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
    this.vNextBtn = el('button', 'btn-primary', 'Continue Story →');
    this.vNextBtn.type = 'button';
    this.vNextBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      const target = this.nextChapterId ?? 'yule';
      this.cb.onStartChapter(target, false);
    });
    const fwBtn = el('button', 'btn-secondary');
    fwBtn.innerHTML = `${ICONS.spark}<span>Firework</span>`;
    fwBtn.type = 'button';
    fwBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onLaunchFirework();
    });
    const vReplay = el('button', 'btn-secondary', 'Replay');
    vReplay.type = 'button';
    vReplay.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onRestart();
    });
    const vHome = el('button', 'btn-secondary', 'Chapters');
    vHome.type = 'button';
    vHome.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onReturnTitle();
    });
    vActions.append(this.vNextBtn, fwBtn, vReplay, vHome);

    vCard.append(vStats, post, vActions);
    this.victoryEl.append(vCard);

    // ==================== 7. DIMMED / RETRY MODAL ====================
    this.dimmedEl = el('div', 'modal-backdrop hidden');
    const dCard = el('div', 'modal-card');
    dCard.append(
      el('h2', 'modal-title', 'Lantern Dimmed'),
      el('p', 'modal-sub', 'The Long Hush settled across the square — ring on the beat to chain warmth and ride golden chimney updrafts!'),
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
    retryBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onRestart();
    });
    const dTitleBtn = el('button', 'btn-secondary', 'Story Menu');
    dTitleBtn.type = 'button';
    dTitleBtn.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.cb.onReturnTitle();
    });
    dActions.append(retryBtn, dTitleBtn);
    dCard.append(dStats, dActions);
    this.dimmedEl.append(dCard);

    this.root.append(this.fxVignette, this.titleEl, this.introEl, this.hudEl, this.pauseEl, this.victoryEl, this.dimmedEl);

    // Keyboard shortcuts on Victory / Dimmed modals so players can advance effortlessly
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.lastPhase === 'victory') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.cb.onStartChapter(this.nextChapterId ?? 'yule', false);
        } else if (e.code === 'KeyR') {
          this.cb.onRestart();
        }
      } else if (this.lastPhase === 'dimmed') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') {
          e.preventDefault();
          this.cb.onRestart();
        }
      }
    });
  }

  private stopTypewriter(): void {
    if (this.typewriterTimer !== null) {
      window.clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
  }

  private startTypewriter(elRef: HTMLElement, fullText: string, speaker: string): void {
    this.stopTypewriter();
    this.typewriterEl = elRef;
    this.typewriterFull = fullText;
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      elRef.textContent = fullText;
      return;
    }
    elRef.textContent = '';
    let idx = 0;
    this.typewriterTimer = window.setInterval(() => {
      idx++;
      if (idx >= fullText.length) {
        elRef.textContent = fullText;
        this.stopTypewriter();
        return;
      }
      elRef.textContent = fullText.slice(0, idx);
      if (idx % 4 === 0 && fullText[idx - 1] !== ' ') {
        this.cb.onTalkBlip(speaker);
      }
    }, 20);
  }

  public consumeIntroStep(): boolean {
    if (this.typewriterTimer !== null && this.typewriterEl) {
      this.stopTypewriter();
      this.typewriterEl.textContent = this.typewriterFull;
      return true;
    }
    return false;
  }

  private handleIntroAdvanceOrComplete(): void {
    if (this.consumeIntroStep()) return;
    this.cb.onAdvanceIntro();
  }

  private syncSelectedChapter(completedSet?: Set<ChapterId>): void {
    const ch = CHAPTERS.find((c) => c.id === this.selectedChapter) ?? CHAPTERS[0]!;
    const story = CHAPTER_STORY[ch.id];
    for (const [id, btn] of this.chapterButtons.entries()) {
      btn.classList.toggle('active', id === ch.id);
    }
    this.chapterMetaLine.textContent = `${story.actLabel} · ${story.clockTime} · ${story.chapterTitle}`;
    this.chapterDescEl.textContent = ch.description;

    const btnText = completedSet?.has(ch.id)
      ? `Replay ${CHAPTER_SHORT[ch.id]}`
      : ch.id === 'candlewick' && (completedSet?.size ?? 0) === 0
        ? 'Begin Story · Ch. I'
        : `Play ${CHAPTER_SHORT[ch.id]}`;
    this.playBtn.innerHTML = `${ICONS.bell}<span>${btnText}</span>`;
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
    this.lastPhase = snap.phase;
    this.lastChapterId = snap.chapter.id;
    this.nextChapterId = snap.nextChapterId;
    this.unlockedSet = new Set(snap.unlockedChapters);
    const completedSet = new Set(snap.completedChapters);

    // Dynamic atmospheric edge vignette during active play
    if (snap.phase === 'playing') {
      this.fxVignette.classList.toggle('frost', !snap.chapter.isPeaceful && snap.warmth < 35);
      this.fxVignette.classList.toggle('chorus', snap.combo >= 3);
    } else {
      this.fxVignette.classList.remove('frost', 'chorus');
    }

    const muteIcon = snap.muted ? ICONS.soundOff : ICONS.soundOn;
    if (this.titleMuteBtn.dataset.muted !== String(snap.muted)) {
      this.titleMuteBtn.innerHTML = muteIcon;
      this.hudMuteBtn.innerHTML = muteIcon;
      this.titleMuteBtn.dataset.muted = String(snap.muted);
    }

    this.titleEl.classList.toggle('hidden', snap.phase !== 'title' && snap.phase !== 'loading');
    this.introEl.classList.toggle('hidden', snap.phase !== 'intro');
    this.hudEl.classList.toggle('hidden', snap.phase !== 'playing' && snap.phase !== 'paused');
    this.pauseEl.classList.toggle('hidden', snap.phase !== 'paused');
    this.victoryEl.classList.toggle('hidden', snap.phase !== 'victory');
    this.dimmedEl.classList.toggle('hidden', snap.phase !== 'dimmed');
    this.touchEl.classList.toggle('hidden', !snap.isTouchDevice || snap.phase !== 'playing');

    if (snap.phase === 'title' || snap.phase === 'loading') {
      // Auto-select the player's latest unlocked story chapter on first load
      if (!this.userPickedChapter) {
        const nextStory = (['candlewick', 'belfry', 'starspire'] as ChapterId[]).find(
          (id) => this.unlockedSet.has(id) && !completedSet.has(id),
        );
        if (nextStory) this.selectedChapter = nextStory;
        else if (completedSet.has('starspire')) this.selectedChapter = 'yule';
      }

      for (const ch of CHAPTERS) {
        const btn = this.chapterButtons.get(ch.id);
        const stateEl = this.chapterStateEls.get(ch.id);
        const metaEl = this.chapterMetaEls.get(ch.id);
        if (!btn || !stateEl || !metaEl) continue;

        const unlocked = this.unlockedSet.has(ch.id);
        const completed = completedSet.has(ch.id);
        btn.disabled = !unlocked;
        btn.classList.toggle('locked', !unlocked);
        btn.classList.toggle('completed', completed);
        btn.title = unlocked ? ch.subtitle : 'Complete the previous chapter to unlock';

        stateEl.innerHTML = completed ? ICONS.check : !unlocked ? ICONS.lock : '';
        const best = snap.bestScores[ch.id];
        const stars = snap.chapterStars[ch.id] ?? 0;
        metaEl.textContent = !unlocked
          ? 'Locked'
          : completed && stars > 0
            ? `${renderStarsText(stars)} · ${best !== undefined ? best.toLocaleString() : ''}`.trim()
            : best !== undefined
              ? `Best ${best.toLocaleString()}`
              : ch.isPeaceful
                ? completedSet.has('starspire')
                  ? 'Epilogue Ready'
                  : 'Free-Roam'
                : CHAPTER_STORY[ch.id].clockTime;
      }

      this.yuleBtn.querySelector('span')!.textContent = completedSet.has('starspire')
        ? 'Epilogue · Yule'
        : 'Free-Roam Yule';
      this.syncSelectedChapter(completedSet);
    }

    if (snap.phase === 'intro' && snap.introLine) {
      const story = CHAPTER_STORY[snap.chapter.id];
      const key = `${snap.chapter.id}:${snap.introIndex}`;
      if (this.introRenderKey !== key) {
        this.introRenderKey = key;
        this.introChapterKicker.textContent = `${story.actLabel} · ${story.clockTime}`;
        this.introChapterTitle.textContent = story.chapterTitle;
        this.introSpeakerSlot.innerHTML = '';
        const rendered = renderSpeakerLine(snap.introLine);
        this.introSpeakerSlot.append(rendered.row);
        this.startTypewriter(rendered.textEl, snap.introLine.text, snap.introLine.speaker);

        this.introDots.innerHTML = '';
        for (let i = 0; i < snap.introTotal; i++) {
          const dot = el('span', `intro-dot${i === snap.introIndex ? ' active' : i < snap.introIndex ? ' done' : ''}`);
          this.introDots.append(dot);
        }
        const isLast = snap.introIndex + 1 >= snap.introTotal;
        this.introNextBtn.textContent = isLast ? 'Begin Chapter →' : 'Continue →';
      }
    } else if (snap.phase !== 'intro') {
      this.introRenderKey = '';
      this.stopTypewriter();
    }

    if (snap.phase === 'playing' || snap.phase === 'paused') {
      this.hearthsVal.textContent = `${snap.hearthsLit}/${snap.hearthsTotal}`;
      this.bellsVal.textContent = `${snap.bellsRung}/${snap.bellsTotal}`;
      this.ornVal.textContent = `${snap.ornamentsFound}/${snap.ornamentsTotal}`;
      this.scoreVal.textContent = snap.score.toLocaleString();
      this.clockVal.textContent = snap.chapter.isPeaceful ? '∞' : formatClock(snap.timeRemainingSec);
      this.compassArrow.style.transform = `rotate(${snap.targetBearingDeg.toFixed(1)}deg)`;
      this.compassText.textContent = snap.targetDistance > 0 ? `${snap.targetLabel} · ${snap.targetDistance}m` : 'All Lit!';
      this.questPill.textContent = snap.questText;

      this.warmthFill.style.width = `${snap.warmth}%`;
      this.warmthFill.classList.toggle('low', snap.warmth < 32);
      this.warmthText.textContent = snap.chapter.isPeaceful ? 'Cozy' : `${snap.warmth}%`;

      const dashPct = Math.max(0, Math.min(100, Math.round(snap.dashCooldownFrac * 100)));
      this.dashFill.style.width = `${dashPct}%`;
      this.dashFill.classList.toggle('ready', dashPct >= 100);

      const scale = 1 + snap.beatPulse * 0.24;
      this.beatRing.style.transform = `scale(${scale.toFixed(3)})`;
      this.beatRing.classList.toggle('active', snap.inBeatWindow);

      this.comboText.textContent = snap.combo >= 3 ? `CHORUS x${snap.combo}` : `Carol x${snap.combo}`;
      this.comboSub.textContent = snap.combo >= 3 ? 'Wide bell wave!' : snap.inBeatWindow ? 'Beat peak!' : 'Shift · Dash';

      const tags: string[] = [];
      if (snap.isInUpdraft) tags.push('<span class="status-tag">Updraft Lift</span>');
      else if (snap.isGliding) tags.push('<span class="status-tag">Gliding</span>');
      if (snap.isOnIce) tags.push('<span class="status-tag ice">Ice Skating</span>');
      this.statusTags.innerHTML = tags.join('');

      if (snap.storyBanner) {
        const bKey = `${snap.storyBanner.speaker}:${snap.storyBanner.text}`;
        if (this.storyBannerKey !== bKey) {
          this.storyBannerKey = bKey;
          this.storyBannerEl.innerHTML = '';
          this.storyBannerEl.append(renderSpeakerLine(snap.storyBanner, true).row);
        }
        this.storyBannerEl.classList.remove('hidden');
      } else {
        this.storyBannerEl.classList.add('hidden');
      }

      if (snap.toastText) {
        this.toastEl.textContent = snap.toastText;
        this.toastEl.className = `hud-toast${snap.toastTone === 'gold' ? '' : ` ${snap.toastTone}`}`;
      } else {
        this.toastEl.classList.add('hidden');
      }
    }

    if (snap.phase === 'victory') {
      const story = CHAPTER_STORY[snap.chapter.id];
      const nextBest = snap.isNewBest ? ' · New Best!' : '';
      this.victoryKicker.textContent = `${story.actLabel} Complete`;
      this.victoryTitle.textContent =
        snap.chapter.id === 'starspire' ? 'The Star Awakens!' : 'Midnight Rings!';
      this.victoryStars.textContent = renderStarsText(snap.earnedStars || 1);
      this.victorySub.textContent = `${snap.chapter.name} shines bright${nextBest}`;

      const outKey = `${snap.chapter.id}:${snap.outroLines.length}`;
      if (this.victoryOutroKey !== outKey) {
        this.victoryOutroKey = outKey;
        this.victoryOutroBox.innerHTML = '';
        for (const line of snap.outroLines) {
          this.victoryOutroBox.append(renderSpeakerLine(line, true).row);
        }
      }

      this.vScore.textContent = snap.score.toLocaleString();
      this.vTime.textContent = formatClock(snap.elapsedSec);
      this.vOrns.textContent = `${snap.ornamentsFound}/${snap.ornamentsTotal}`;
      this.vPostKicker.textContent = `${snap.chapter.postcard.tradition} · ${snap.chapter.postcard.origin}`;
      this.vPostTitle.textContent = snap.chapter.postcard.title;
      this.vPostBlurb.textContent = snap.chapter.postcard.blurb;

      this.vNextBtn.textContent =
        this.lastChapterId === 'candlewick'
          ? 'Continue to Chapter II →'
          : this.lastChapterId === 'belfry'
            ? 'Continue to Chapter III →'
            : this.lastChapterId === 'starspire'
              ? 'Enter Epilogue · Yule →'
              : 'Play Again';
    }

    if (snap.phase === 'dimmed') {
      this.dProgress.textContent = snap.progressLabel;
      this.dHearths.textContent = `${snap.hearthsLit}/${snap.hearthsTotal}`;
      this.dScore.textContent = snap.score.toLocaleString();
    }
  }
}
