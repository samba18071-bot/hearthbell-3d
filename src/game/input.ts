import type { InputState } from './types.ts';

export interface InputActions {
  onPauseToggle: () => void;
  onMuteToggle: () => void;
  onRestart: () => void;
  onFirstGesture: () => void;
  onAdvanceIntro: () => void;
  onSkipIntro: () => void;
}

export class InputController {
  private readonly keys = new Set<string>();
  private jumpQueued = false;
  private ringQueued = false;
  private dashQueued = false;
  private camYawDelta = 0;
  private camPitchDelta = 0;

  private touchMoveX = 0;
  private touchMoveZ = 0;
  private touchJumpHeld = false;

  private dragging = false;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private readonly canvas: HTMLCanvasElement;
  private readonly actions: InputActions;
  private active = false;
  private introActive = false;

  constructor(canvas: HTMLCanvasElement, actions: InputActions) {
    this.canvas = canvas;
    this.actions = actions;
    this.bind();
  }

  public setIntroActive(introActive: boolean): void {
    this.introActive = introActive;
  }

  public setGameplayActive(active: boolean): void {
    this.active = active;
    if (!active) {
      this.keys.clear();
      this.jumpQueued = false;
      this.ringQueued = false;
      this.dashQueued = false;
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      this.touchJumpHeld = false;
      this.dragging = false;
      this.dragMoved = false;
      this.camYawDelta = 0;
      this.camPitchDelta = 0;
    }
  }

  public setTouchMove(x: number, z: number): void {
    this.touchMoveX = Math.max(-1, Math.min(1, x));
    this.touchMoveZ = Math.max(-1, Math.min(1, z));
  }

  public setTouchJump(held: boolean): void {
    if (held && !this.touchJumpHeld) {
      this.jumpQueued = true;
    }
    this.touchJumpHeld = held;
  }

  public triggerTouchRing(): void {
    this.actions.onFirstGesture();
    this.ringQueued = true;
  }

  public triggerTouchDash(): void {
    this.actions.onFirstGesture();
    this.dashQueued = true;
  }

  public consume(dt = 1 / 60): InputState {
    let moveX = this.touchMoveX;
    let moveZ = this.touchMoveZ;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;

    const len = Math.hypot(moveX, moveZ);
    if (len > 1) {
      moveX /= len;
      moveZ /= len;
    }

    if (this.keys.has('KeyQ')) this.camYawDelta -= 1.8 * dt;
    if (this.keys.has('KeyE')) this.camYawDelta += 1.8 * dt;

    const state: InputState = {
      moveX,
      moveZ,
      jumpHeld: this.keys.has('Space') || this.touchJumpHeld,
      jumpPressed: this.jumpQueued,
      ringPressed: this.ringQueued,
      dashPressed: this.dashQueued,
      cameraYawDelta: this.camYawDelta,
      cameraPitchDelta: this.camPitchDelta,
    };

    this.jumpQueued = false;
    this.ringQueued = false;
    this.dashQueued = false;
    this.camYawDelta = 0;
    this.camPitchDelta = 0;

    return state;
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    this.actions.onFirstGesture();

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
      if (this.active || this.introActive) e.preventDefault();
    }

    if (!e.repeat) {
      if (this.introActive) {
        if (e.code === 'Escape') {
          this.actions.onSkipIntro();
          return;
        }
        if (e.code === 'Space' || e.code === 'Enter') {
          this.actions.onAdvanceIntro();
          return;
        }
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        this.actions.onPauseToggle();
        return;
      }
      if (e.code === 'KeyM') {
        this.actions.onMuteToggle();
        return;
      }
      if (e.code === 'KeyR' && this.active) {
        this.actions.onRestart();
        return;
      }
      if (this.active) {
        if (e.code === 'Space') this.jumpQueued = true;
        if (e.code === 'KeyF' || e.code === 'Enter') this.ringQueued = true;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.dashQueued = true;
      }
    }
    this.keys.add(e.code);
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private readonly onBlur = (): void => {
    this.keys.clear();
    this.touchJumpHeld = false;
    this.dragging = false;
  };

  private readonly onPointerDown = (e: PointerEvent): void => {
    this.actions.onFirstGesture();
    if (!this.active) return;
    if (e.button === 2) {
      this.dashQueued = true;
      return;
    }
    this.dragging = true;
    this.dragMoved = false;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (!this.dragging || !this.active) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
    this.camYawDelta -= dx * 0.0055;
    this.camPitchDelta += dy * 0.004;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private readonly onPointerUp = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.active && e.button === 0 && !this.dragMoved) {
      this.ringQueued = true;
    }
  };

  private readonly onContextMenu = (e: MouseEvent): void => {
    if (this.active) e.preventDefault();
  };

  private bind(): void {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }
}
