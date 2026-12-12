type FramesOptions = {
  /** Draws one frame. Returns true when the motion is done. */
  draw: (milliseconds: number) => boolean;
  /** Runs when the motion is done or any input takes over, not after `stop`. */
  onEnd: () => void;
  /** Input that the caller handles on its own. */
  ignore?: (event: Event) => boolean;
};

/** Runs a motion that gives way to the first press, wheel, or key. */
export function playFrames({ draw, onEnd, ignore }: FramesOptions) {
  const listeners = new AbortController();
  const start = performance.now();
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    listeners.abort();
  };
  const end = () => {
    stop();
    onEnd();
  };
  const step = (now: number) => {
    if (draw(Math.max(0, now - start))) end();
    else frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);

  for (const type of ['pointerdown', 'wheel', 'keydown']) {
    window.addEventListener(
      type,
      (event) => {
        if (!ignore?.(event)) end();
      },
      { signal: listeners.signal, capture: true, passive: true },
    );
  }
  return stop;
}
