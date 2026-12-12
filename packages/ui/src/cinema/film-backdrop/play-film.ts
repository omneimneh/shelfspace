import {
  drawRibbon,
  FLOATS_PER_VERTEX,
  type Strip,
  VERTICES,
} from './ribbon.ts';
import {
  filmFragment,
  filmVertex,
  roomFragment,
  roomVertex,
} from './shaders.ts';

/** Sharper than this costs a lot of work and shows no difference. */
const HIGHEST_DENSITY = 1.5;
/** Wider screens stretch the strips, so their ends stay out of sight. */
const WIDEST_WITHOUT_STRETCH = 1.42;
/** The first picture, and the only one when motion is off. */
const OPENING = 6;
const FLOAT_BYTES = 4;

export type Film = {
  strips: Strip[];
  /** Draws the projector beam too. Without it, the film hangs in the dark. */
  hasBeam: boolean;
};

type Attribute = { name: string; size: number; offset: number };

function buildProgram(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function prepare(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
  floats: number,
  attributes: Attribute[],
) {
  const program = buildProgram(gl, vertex, fragment);
  if (!program) return null;
  const buffer = gl.createBuffer();
  const places = attributes.map((attribute) => ({
    ...attribute,
    place: gl.getAttribLocation(program, attribute.name),
  }));
  return {
    select() {
      // biome-ignore lint/correctness/useHookAtTopLevel: this is WebGL, not a React hook.
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const { place, size, offset } of places) {
        gl.enableVertexAttribArray(place);
        gl.vertexAttribPointer(
          place,
          size,
          gl.FLOAT,
          false,
          floats * FLOAT_BYTES,
          offset * FLOAT_BYTES,
        );
      }
    },
    set(name: string, value: number) {
      gl.uniform1f(gl.getUniformLocation(program, name), value);
    },
    setPair(name: string, x: number, y: number) {
      gl.uniform2f(gl.getUniformLocation(program, name), x, y);
    },
  };
}

/** Returns a function that draws one moment, or null when the browser cannot. */
function createFilm(canvas: HTMLCanvasElement, { strips, hasBeam }: Film) {
  const gl = canvas.getContext('webgl', {
    alpha: !hasBeam,
    powerPreference: 'low-power',
  });
  if (!gl?.getExtension('OES_standard_derivatives')) return null;
  const room = prepare(gl, roomVertex, roomFragment, 2, [
    { name: 'p', size: 2, offset: 0 },
  ]);
  const film = prepare(gl, filmVertex, filmFragment, FLOATS_PER_VERTEX, [
    { name: 'p', size: 3, offset: 0 },
    { name: 'n', size: 3, offset: 3 },
    { name: 'uv', size: 2, offset: 6 },
  ]);
  if (!room || !film) return null;
  const mesh = new Float32Array(VERTICES * FLOATS_PER_VERTEX);
  const wholeScreen = new Float32Array([-1, -1, 3, -1, -1, 3]);

  return (time: number) => {
    const density = Math.min(devicePixelRatio, HIGHEST_DENSITY);
    const width = Math.round(canvas.clientWidth * density);
    const height = Math.round(canvas.clientHeight * density);
    if (!width || !height) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const shape = width / height;
    const isTall = shape < 1;

    gl.viewport(0, 0, width, height);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    if (hasBeam) {
      gl.disable(gl.DEPTH_TEST);
      room.select();
      gl.bufferData(gl.ARRAY_BUFFER, wholeScreen, gl.STATIC_DRAW);
      room.set('ar', shape);
      room.set('t', time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.enable(gl.DEPTH_TEST);
    film.select();
    film.set('ar', shape);
    film.setPair('shift', isTall ? -0.1 : 0, isTall ? 0.45 : 0.06);
    const stretch = Math.max(1, shape / WIDEST_WITHOUT_STRETCH);
    for (const strip of strips) {
      drawRibbon(strip, time, stretch, mesh);
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
      film.set('run', time * strip.speed + 40);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, VERTICES);
    }
  };
}

/** Runs the film until the returned function is called. */
export function playFilm(canvas: HTMLCanvasElement, film: Film) {
  const draw = createFilm(canvas, film);
  if (!draw) return () => {};
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const start = performance.now();
  let frame = 0;
  let visible = true;

  const tick = (now: number) => {
    const moves = !still.matches;
    draw(OPENING + (moves ? (now - start) / 1000 : 0));
    frame = moves && visible ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  };
  // Browsers stop animation frames in a hidden tab, so only scrolling matters here.
  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) wake();
  });
  const size = new ResizeObserver(wake);
  onScreen.observe(canvas);
  size.observe(canvas);
  still.addEventListener('change', wake);
  return () => {
    cancelAnimationFrame(frame);
    onScreen.disconnect();
    size.disconnect();
    still.removeEventListener('change', wake);
  };
}
