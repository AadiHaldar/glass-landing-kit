'use client';
import React, { useEffect, useRef } from 'react';

// Pond ripple: a faint grid behaves like the floor of a shallow pool. The pointer (or a tap) drops rings into it; they
// bend the grid lines and catch a little coloured light. Text and everything else are ordinary page content above the
// water, so they stay sharp.
//
// Markup: a `position: relative` hero, with an optional element marked `data-gl-ground` (the still grid's box, which the
// rings reveal and bend), and this canvas as a direct child:
//   <section className="gl-hero"> <div data-gl-ground className="gl-hero__ground" /> <PondRipple /> ...content... </section>
//
// Nothing runs while the water is calm. Slow phones, data saver, reduced motion, no WebGL, or frames that cannot keep
// up leave the page's still grid as it was.

const N = 14;            // rings alive at once
const LIFE = 2.6;        // seconds a ring lasts

const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uSize;          // canvas size in CSS pixels
uniform float uScale;        // device pixels per CSS pixel
uniform vec4 uGround;        // the still grid's box: x, y, width, height
uniform vec4 uR[${N}];       // x, y, age, strength
uniform vec3 uInk, uWarm, uCool;  // grid ink, trough colour, calm tint

float line(float v, float every) { float d = abs(mod(v + every * 0.5, every) - every * 0.5); return 1.0 - smoothstep(0.35, 1.25, d); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 slope = vec2(0.0);
  float stir = 0.0;
  for (int i = 0; i < ${N}; i++) {
    vec4 r = uR[i];
    if (r.w <= 0.0) continue;
    vec2 v = p - r.xy;
    float d = length(v) + 0.001;
    float x = d - r.z * 240.0;                                   // distance from the ring's front
    float env = r.w * exp(-x * x / 3600.0) * exp(-r.z * 1.25) * smoothstep(${LIFE.toFixed(1)}, ${(LIFE - 0.8).toFixed(1)}, r.z) / (1.0 + d * 0.004);
    slope += (v / d) * cos(x * 0.12) * env;
    stir += abs(env);
  }
  vec2 q = p + slope * 20.0;                                     // what is seen through the moving surface

  vec2 g = (q - uGround.xy) / max(uGround.zw, vec2(1.0));
  float rest = 1.0 - clamp(length((g - vec2(0.6, 0.5)) / vec2(0.6)), 0.0, 1.0);  // the still grid's fade
  float show = max(rest, min(stir * 1.6, 1.0) * 0.9);            // the rings reveal the grid wherever they travel
  vec2 l = q - uGround.xy;
  float grid = max(line(l.x, 40.0) * 0.035, max(line(l.x, 160.0) * 0.15, line(l.y, 40.0) * 0.045)) * show * (1.0 + min(stir, 1.0));

  float light = dot(slope, normalize(vec2(-0.6, -0.8)));
  float shade = clamp(-light, 0.0, 1.0) * 0.28;                  // purple in the troughs
  float tint = clamp(stir * 0.07, 0.0, 0.08);                    // a trace of blue where the water moves
  float shine = pow(clamp(light, 0.0, 1.0), 1.4) * 0.85;         // white on the crests

  vec3 ink = uInk, purple = uWarm, blue = uCool;
  vec4 c = vec4(ink * grid, grid);
  c = vec4(blue * tint, tint) + c * (1.0 - tint);
  c = vec4(purple * shade, shade) + c * (1.0 - shade);
  c = vec4(vec3(shine), shine) + c * (1.0 - shine);
  gl_FragColor = c;                                              // premultiplied
}`;

export function isSlow(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weakPhone = matchMedia('(pointer: coarse)').matches && ((nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4);
  return weakPhone || !!nav.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export type PondColors = { ink: [number, number, number]; warm: [number, number, number]; cool: [number, number, number] };
const DEFAULT_POND: PondColors = { ink: [0.075, 0.039, 0.114], warm: [0.522, 0.02, 0.71], cool: [0.157, 0.345, 0.659] };

export function PondRipple({ colors = DEFAULT_POND }: { colors?: PondColors }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero || isSlow()) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const uSize = gl.getUniformLocation(program, 'uSize'), uScale = gl.getUniformLocation(program, 'uScale');
    const uGround = gl.getUniformLocation(program, 'uGround'), uR = gl.getUniformLocation(program, 'uR');
    gl.uniform3f(gl.getUniformLocation(program, 'uInk'), ...colors.ink);
    gl.uniform3f(gl.getUniformLocation(program, 'uWarm'), ...colors.warm);
    gl.uniform3f(gl.getUniformLocation(program, 'uCool'), ...colors.cool);

    const rings: { x: number; y: number; born: number; strength: number }[] = [];
    const data = new Float32Array(N * 4);
    let raf = 0, last = 0, frames = 0, slow = 0, stopped = false;

    const render = (now: number) => {
      while (rings.length && (now - rings[0].born) / 1000 > LIFE) rings.shift();
      data.fill(0);
      rings.forEach((r, i) => data.set([r.x, r.y, Math.max(0, (now - r.born) / 1000), r.strength], i * 4));
      gl.uniform4fv(uR, data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const stop = () => {                                         // back to the still grid
      stopped = true;
      cancelAnimationFrame(raf);
      hero.removeAttribute('data-pond');
    };

    const tick = (now: number) => {
      raf = 0;
      if (last && frames < 120) {
        frames++;
        if (now - last > 34) slow++;
        if (frames === 120 && slow > frames * 0.35) { stop(); return; }
      }
      render(now);
      if (rings.length) { last = now; raf = requestAnimationFrame(tick); } else last = 0;
    };

    const drop = (x: number, y: number, strength: number) => {
      if (stopped) return;
      if (rings.length === N) rings.shift();
      rings.push({ x, y, born: performance.now(), strength });
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const size = () => {
      if (stopped) return;
      const w = hero.clientWidth, h = hero.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);   // the water is soft: no need for every device pixel
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, canvas.width / scale, canvas.height / scale);
      gl.uniform1f(uScale, scale);
      const ground = hero.querySelector<HTMLElement>('[data-gl-ground]');
      if (ground) gl.uniform4f(uGround, ground.offsetLeft, ground.offsetTop, ground.offsetWidth, ground.offsetHeight);
      render(performance.now());
    };

    let from = { x: -999, y: -999, t: 0 };
    const at = (e: PointerEvent) => { const b = hero.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const move = (e: PointerEvent) => {
      const { x, y } = at(e), t = performance.now(), far = Math.hypot(x - from.x, y - from.y);
      if (far < 28 || t - from.t < 70) return;
      from = { x, y, t };
      drop(x, y, Math.min(0.28 + far / 420, 0.6));
    };
    const down = (e: PointerEvent) => { const { x, y } = at(e); drop(x, y, 1); };
    const lost = (e: Event) => { e.preventDefault(); stop(); };

    hero.setAttribute('data-pond', '');
    const ro = new ResizeObserver(size);
    ro.observe(hero);
    size();
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerdown', down, { passive: true });
    canvas.addEventListener('webglcontextlost', lost);
    // one drop as the page opens, so the water is noticed
    const hello = window.setTimeout(() => drop(hero.clientWidth * 0.46, hero.clientHeight * 0.62, 0.9), 700);

    return () => {
      window.clearTimeout(hello);
      stop();
      ro.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerdown', down);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className="gl-pond" aria-hidden="true" />;
}
