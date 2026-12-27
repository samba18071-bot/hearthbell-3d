import './style.css';
import { HearthbellEngine } from './game/engine.ts';
import { HearthbellHud } from './ui/hud.ts';

function bootstrap(): void {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    throw new Error('Hearthbell failed to find required root elements.');
  }

  let engine: HearthbellEngine;

  const hud = new HearthbellHud(uiRoot, {
    onStartChapter: (id, skipIntro) => engine.startChapter(id, skipIntro),
    onAdvanceIntro: () => {
      if (hud.consumeIntroStep()) return;
      engine.advanceIntro();
    },
    onSkipIntro: () => engine.skipIntro(),
    onTalkBlip: (speaker) => engine.playTalkBlip(speaker),
    onTogglePause: () => engine.togglePause(),
    onToggleMute: () => engine.toggleMute(),
    onRestart: () => engine.startChapter(currentChapter, true),
    onReturnTitle: () => engine.returnToTitle(),
    onTriggerBell: () => engine.triggerBellAction(),
    onTriggerDash: () => engine.triggerDashAction(),
    onLaunchFirework: () => engine.launchCelebrationFirework(),
    onTouchMove: (x, z) => engine.getInputController().setTouchMove(x, z),
    onTouchJump: (held) => engine.getInputController().setTouchJump(held),
  });

  let currentChapter: Parameters<HearthbellEngine['startChapter']>[0] = 'candlewick';

  engine = new HearthbellEngine(canvas, (snapshot) => {
    currentChapter = snapshot.chapter.id;
    hud.update(snapshot);
  });

  window.addEventListener('beforeunload', () => engine.dispose());
}

bootstrap();
