'use client';

import React, { useEffect, useRef } from 'react';

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// heat haze over the picture, a slow fire flicker, a warm light that follows the pointer, and rising embers
const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D img;
uniform vec2 res, scale, offset, mouse;
uniform float time, heat, embers;
uniform vec3 tint;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float spark(vec2 p, float size, float speed, float seed){
  p.y += time * speed;
  p.x += sin(p.y * 3.0 + seed) * 0.15;
  vec2 cell = floor(p * size), f = fract(p * size) - 0.5;
  float h = hash(cell + seed);
  if (h < 0.93) return 0.0;
  vec2 jitter = vec2(hash(cell + seed + 1.3), hash(cell + seed + 2.7)) - 0.5;
  float blink = 0.6 + 0.4 * sin(time * (2.0 + h * 6.0) + h * 40.0);
  return smoothstep(0.09, 0.0, length((f - jitter * 0.6) * vec2(1.6, 1.0))) * blink;
}

void main(){
  vec2 uv = (v * res - offset) / scale;
  float rise = smoothstep(0.05, 0.7, v.y);
  vec2 n = vec2(noise(v * vec2(9.0, 7.0) + vec2(0.0, time * 0.9)), noise(v * vec2(8.0, 11.0) + vec2(5.2, time * 1.1))) - 0.5;
  vec3 col = texture2D(img, uv + n * heat * 0.006 * (1.0 - 0.6 * rise)).rgb;

  float aspect = res.x / res.y;
  col *= 0.97 + 0.06 * noise(vec2(time * 2.3, 0.5));
  float light = smoothstep(0.55, 0.0, length((v - mouse) * vec2(aspect, 1.0)));
  col += col * tint * light * 0.45;

  vec2 p = v * vec2(aspect, 1.0);
  float s = spark(p, 14.0, 0.07, 3.0) + spark(p, 22.0, 0.11, 11.0) * 0.7 + spark(p, 34.0, 0.16, 23.0) * 0.45;
  col += tint * s * embers * (0.35 + 0.65 * rise);
  gl_FragColor = vec4(col, 1.0);
}`;

/**
 * A photo hero drawn by a WebGL shader: heat haze, fire flicker, embers and a light that follows the pointer. The real
 * `<img>` stays underneath, so it is what shows without WebGL, under reduced motion, or before the canvas is ready.
 * `position` works like CSS object-position, as fractions. The picture must be same-origin. Fills its parent.
 */
export function ShaderHero({ src, alt, position = [0.5, 0.5], narrowPosition, heat = 1, embers = 1, tint = [1, 0.55, 0.2], className = '' }: {
  src: string; alt: string; position?: [number, number]; narrowPosition?: [number, number]; heat?: number; embers?: number; tint?: [number, number, number]; className?: string;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const picture = useRef<HTMLImageElement | null>(null);
  const settings = useRef({ position, narrowPosition, heat, embers, tint });
  settings.current = { position, narrowPosition, heat, embers, tint };

  useEffect(() => {
    const root = box.current, img = picture.current;
    if (!root || !img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'gl-shader__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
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
    const p = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const loc = { res: u('res'), scale: u('scale'), offset: u('offset'), mouse: u('mouse'), time: u('time'), heat: u('heat'), embers: u('embers'), tint: u('tint') };

    let raf = 0, seen = true, ready = false, gone = false;
    const mouse = [0.7, 0.4], aim = [0.7, 0.4];

    const draw = (now: number) => {
      raf = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(root.clientWidth * dpr), h = Math.round(root.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      const s = settings.current;
      const at = (window.innerWidth <= 760 && s.narrowPosition) || s.position;
      const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const sw = img.naturalWidth * cover, sh = img.naturalHeight * cover;
      mouse[0] += (aim[0] - mouse[0]) * 0.05;
      mouse[1] += (aim[1] - mouse[1]) * 0.05;
      gl.uniform2f(loc.res, w, h);
      gl.uniform2f(loc.scale, sw, sh);
      gl.uniform2f(loc.offset, (w - sw) * at[0], (h - sh) * at[1]);
      gl.uniform2f(loc.mouse, mouse[0], mouse[1]);
      gl.uniform1f(loc.time, (now / 1000) % 600);
      gl.uniform1f(loc.heat, s.heat);
      gl.uniform1f(loc.embers, s.embers);
      gl.uniform3f(loc.tint, ...s.tint);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.classList.add('is-in');
      loop();
    };
    const loop = () => { if (!raf && !gone && ready && seen && !document.hidden) raf = requestAnimationFrame(draw); };

    img.decode().then(() => {
      if (gone) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      root.appendChild(canvas);
      ready = true;
      loop();
    }).catch(() => {});

    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; loop(); });
    watch.observe(root);
    const move = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      aim[0] = (e.clientX - r.left) / r.width;
      aim[1] = (e.clientY - r.top) / r.height;
    };
    const lost = (e: Event) => { e.preventDefault(); ready = false; canvas.remove(); };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', loop);
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', loop);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.remove();
    };
  }, [src]);

  return (
    <div ref={box} className={`gl-shader ${className}`}>
      <img ref={picture} src={src} alt={alt} />
    </div>
  );
}
