'use client';

import { useEffect, useRef } from 'react';

/**
 * A hero background of slow liquid colour drawn by one fragment shader, bent toward the cursor.
 *
 * Put it inside a stage: a tall element (`data-gl-stage`) holding the hero and the sections that follow, with this
 * component in a `position: absolute; inset: 0` wrapper. The canvas is `position: sticky`, so it stays on screen while
 * the stage scrolls, and it darkens a little as the stage is scrolled through (`dim`) so later text stays readable.
 *
 *   <section data-gl-stage className="gl-stage">
 *     <div className="gl-stage__bg"><AuroraBackground /></div>
 *     ...sections...
 *   </section>
 *
 * Draws only while the stage is on screen, at about 3/4 of the screen's pixels (the shader is soft). Without WebGL it
 * draws nothing and the stage keeps its own background colour. Under reduced motion it draws one still frame.
 * Colours are RGB triples from 0 to 1.
 */

export type AuroraColors = { deep: [number, number, number]; mid: [number, number, number]; tint: [number, number, number]; glow: [number, number, number] };

export const AURORA_VIOLET: AuroraColors = { deep: [0.02, 0.008, 0.05], mid: [0.52, 0.02, 0.71], tint: [0.16, 0.35, 0.66], glow: [0.82, 0.62, 1] };
export const AURORA_OCEAN: AuroraColors = { deep: [0.0, 0.03, 0.06], mid: [0.0, 0.34, 0.55], tint: [0.05, 0.55, 0.5], glow: [0.6, 0.95, 1] };
export const AURORA_EMBER: AuroraColors = { deep: [0.06, 0.01, 0.01], mid: [0.7, 0.15, 0.05], tint: [0.55, 0.1, 0.35], glow: [1, 0.8, 0.55] };

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;uniform vec2 uRes,uMouse;uniform float uTime,uDim;uniform vec3 uA,uB,uC,uD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y,m=(uMouse-.5*uRes)/uRes.y;float t=uTime*.07;
  vec2 q=vec2(fbm(p*1.5+t),fbm(p*1.5+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*1.7+4.*q+vec2(1.7,9.2)+t*1.5),fbm(p*1.7+4.*q+vec2(8.3,2.8)-t*1.2));
  float d=length(p-m);r+=(p-m)/(d+.25)*exp(-d*2.6)*.5;
  float f=fbm(p*1.3+4.*r);
  vec3 col=mix(uA,uB,smoothstep(.2,.72,f));col=mix(col,uC,smoothstep(.45,.95,length(q))*.75);col=mix(col,uD,smoothstep(.72,1.,f*f*1.7)*.6);
  col*=.55+.6*f;col*=1.-.55*dot(p*.7,p*.7);col*=1.-uDim;
  col+=(h(gl_FragCoord.xy+uTime)-.5)*.035;
  gl_FragColor=vec4(col,1.);}`;

export function AuroraBackground({ colors = AURORA_VIOLET, maxDim = 0.5, className = 'gl-stage__canvas' }: { colors?: AuroraColors; maxDim?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const palette = useRef(colors);
  palette.current = colors;

  useEffect(() => {
    const canvas = ref.current;
    const stage = canvas?.closest('[data-gl-stage]') as HTMLElement | null;
    if (!canvas || !stage) return;
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shader = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u('uRes'), uMouse = u('uMouse'), uTime = u('uTime'), uDim = u('uDim');
    const uA = u('uA'), uB = u('uB'), uC = u('uC'), uD = u('uD');

    let mx = window.innerWidth * 0.7, my = window.innerHeight * 0.5, sx = mx, sy = my, dim = 0;
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = window.innerHeight - e.clientY; };
    if (!reduce) window.addEventListener('pointermove', onMove, { passive: true });
    const resize = () => {
      const d = Math.min(window.devicePixelRatio, 1.5) * (window.innerWidth < 760 ? 0.7 : 0.75);
      canvas.width = Math.round(window.innerWidth * d); canvas.height = Math.round(window.innerHeight * d);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '10% 0px' });
    io.observe(stage);

    const t0 = performance.now();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || !visible) return;
      const sr = stage.getBoundingClientRect();
      const raw = Math.min(Math.max(-sr.top / Math.max(sr.height - window.innerHeight, 1), 0), 1);
      dim += (maxDim * raw * raw * (3 - 2 * raw) - dim) * 0.1;
      const k = canvas.width / window.innerWidth;
      sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
      const c = palette.current;
      gl.uniform3f(uA, ...c.deep); gl.uniform3f(uB, ...c.mid); gl.uniform3f(uC, ...c.tint); gl.uniform3f(uD, ...c.glow);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, sx * k, sy * k);
      gl.uniform1f(uTime, reduce ? 24 : (performance.now() - t0) / 1000 + 20);
      gl.uniform1f(uDim, dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteBuffer(buf);
    };
  }, [maxDim]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
