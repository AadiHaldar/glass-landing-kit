'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const VERT = 'attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
const FRAG = `precision mediump float;
varying vec2 v; uniform sampler2D img; uniform vec2 mouse, cover; uniform float power, time;
void main(){
  vec2 uv = vec2(v.x, 1.0 - v.y);
  vec2 d = uv - mouse; float r = length(d);
  float wave = sin(r * 38.0 - time * 6.0) * exp(-r * 6.0) * power;
  vec2 q = (uv + d / (r + 0.001) * wave * 0.045 - 0.5) * cover + 0.5;
  float k = wave * 0.012;
  gl_FragColor = vec4(texture2D(img, q + vec2(k, 0.0)).r, texture2D(img, q).g, texture2D(img, q - vec2(k, 0.0)).b, 1.0);
}`;

/**
 * LiquidImage: a picture that ripples like water where the pointer moves. A real <img> is underneath, so it works
 * without WebGL, without script, on touch and under reduced motion. Same-origin (or CORS-enabled) images only.
 */
export function LiquidImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const box = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = box.current;
    const img = el?.querySelector('img');
    if (!el || !img || reduce || !window.matchMedia('(pointer: fine)').matches) return;
    let cv: HTMLCanvasElement | null = null, gl: WebGLRenderingContext | null = null, raf = 0, power = 0, mx = 0.5, my = 0.5;
    let loc: Record<string, WebGLUniformLocation | null> = {};
    const setup = () => {
      cv = document.createElement('canvas'); cv.className = 'gl-liquid__canvas'; cv.setAttribute('aria-hidden', 'true');
      gl = cv.getContext('webgl');
      if (!gl || !img.complete || !img.naturalWidth) return false;
      const g = gl;
      const prog = g.createProgram()!;
      for (const [type, src2] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(type)!; g.shaderSource(s, src2); g.compileShader(s); g.attachShader(prog, s); }
      g.linkProgram(prog);
      if (!g.getProgramParameter(prog, g.LINK_STATUS)) return false;
      g.useProgram(prog);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(prog, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      for (const [k, val] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, val);
      try { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); } catch { return false; } // cross-origin image
      loc = Object.fromEntries(['mouse', 'cover', 'power', 'time'].map((n) => [n, g.getUniformLocation(prog, n)]));
      el.appendChild(cv);
      return true;
    };
    const frame = (t: number) => {
      const g = gl!, c = cv!;
      const w = el.clientWidth, h = el.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); g.viewport(0, 0, c.width, c.height); }
      const ratio = (w / h) / (img.naturalWidth / img.naturalHeight); // match object-fit: cover
      g.uniform2f(loc.cover, Math.min(ratio, 1), Math.min(1 / ratio, 1));
      g.uniform2f(loc.mouse, mx, my); g.uniform1f(loc.power, power); g.uniform1f(loc.time, t / 1000);
      g.drawArrays(g.TRIANGLES, 0, 3);
      power *= 0.95;
      raf = power > 0.01 ? requestAnimationFrame(frame) : 0;
    };
    const move = (e: PointerEvent) => {
      if (!cv && !setup()) return;
      if (!cv?.isConnected) return;
      const b = el.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height; power = 1;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    el.addEventListener('pointermove', move);
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); cv?.remove(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, [src, reduce]);
  return <div ref={box} className={`gl-liquid ${className}`}><img src={src} alt={alt} /></div>;
}
