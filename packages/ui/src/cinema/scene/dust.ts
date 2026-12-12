type Mote = {
  x: number;
  y: number;
  depth: number;
  phase: number;
  speedX: number;
  speedY: number;
};

export type Dust = {
  /** Motes drift away from this point. */
  push: (x: number, y: number) => void;
  stop: () => void;
};

const PUSH_RADIUS = 126;

function drawMote() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const context = sprite.getContext('2d');
  if (!context) return sprite;
  const light = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  light.addColorStop(0, 'rgb(255 232 196)');
  light.addColorStop(0.35, 'rgb(255 220 170 / 0.35)');
  light.addColorStop(1, 'rgb(255 214 150 / 0)');
  context.fillStyle = light;
  context.fillRect(0, 0, 32, 32);
  return sprite;
}

/**
 * Draws dust that floats through a projector beam.
 * It pauses while the canvas is off screen or the tab is hidden.
 * @param onFrame Runs in the same loop, so a page needs only one.
 */
export function startDust(
  canvas: HTMLCanvasElement,
  onFrame: (seconds: number) => void,
): Dust {
  const context = canvas.getContext('2d');
  const sprite = drawMote();
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  let pointer = { x: -999, y: -999 };

  const fit = () => {
    const ratio = Math.min(devicePixelRatio, 1.5);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context?.scale(ratio, ratio);
  };
  fit();

  const motes: Mote[] = Array.from({ length: width < 700 ? 28 : 70 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    depth: 0.3 + Math.random() ** 3 * 1.4,
    phase: Math.random() * 6,
    speedX: 0,
    speedY: 0,
  }));

  const move = (mote: Mote, seconds: number) => {
    const dx = mote.x - pointer.x;
    const dy = mote.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < PUSH_RADIUS) {
      const force = (1 - distance / PUSH_RADIUS) * 2.5 * seconds;
      mote.speedX += dx * force;
      mote.speedY += dy * force;
    }
    const drag = Math.exp(-seconds);
    mote.speedX *= drag;
    mote.speedY *= drag;
    mote.phase += seconds;
    const driftX = -7 * mote.depth + Math.sin(mote.phase * 0.7) * 5;
    const driftY = 5 * mote.depth + Math.cos(mote.phase) * 4;
    mote.x = wrap(mote.x + (mote.speedX + driftX) * seconds, width);
    mote.y = wrap(mote.y + (mote.speedY + driftY) * seconds, height);
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const seconds = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    onFrame(seconds);
    if (!context) return;
    context.clearRect(0, 0, width, height);
    for (const mote of motes) {
      move(mote, seconds);
      const fromBeam = Math.abs((width - mote.x) * 0.62 - mote.y);
      const lit = Math.max(0, 1 - fromBeam / (height * 0.75));
      const radius = 3 + mote.depth * 8;
      context.globalAlpha =
        0.06 + lit * 0.6 * (0.6 + 0.4 * Math.sin(mote.phase));
      context.drawImage(
        sprite,
        mote.x - radius,
        mote.y - radius,
        radius * 2,
        radius * 2,
      );
    }
  };

  const update = () => {
    const shouldRun = visible && !document.hidden;
    if (shouldRun && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    } else if (!shouldRun) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    update();
  });
  onScreen.observe(canvas);
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  document.addEventListener('visibilitychange', update);

  return {
    push: (x, y) => {
      pointer = { x, y };
    },
    stop: () => {
      cancelAnimationFrame(frame);
      onScreen.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', update);
    },
  };
}

/** Moves a mote that left one side back in from the other side. */
export function wrap(position: number, size: number) {
  if (position < -20) return size + 10;
  if (position > size + 20) return -10;
  return position;
}
