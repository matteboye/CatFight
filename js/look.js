// Shared paint: soft toy-like lighting with a bright rim, and a helper that glues many painted shapes into one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), angle = a => Math.atan2(Math.sin(a), Math.cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const RIM = { value: new THREE.Color('#fff2d8') }, TIME = { value: 0 };
export function soft(o = {}) { // Lambert plus rim light plus a flash when hit
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...o.mat }), u = m.userData.u = { rim: { value: o.rim ?? .35 }, flash: { value: new THREE.Vector4(1, 1, 1, 0) }, glow: { value: new THREE.Vector4(0, 0, 0, 0) } };
  m.onBeforeCompile = s => { s.uniforms.uRim = u.rim; s.uniforms.uFlash = u.flash; s.uniforms.uGlow = u.glow; s.uniforms.uRimC = RIM; s.uniforms.uTime = TIME; s.fragmentShader = 'uniform float uRim;uniform vec4 uFlash;uniform vec4 uGlow;uniform vec3 uRimC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float rf=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);outgoingLight+=uRimC*(pow(rf,3.)*uRim)*(.4+diffuseColor.rgb);outgoingLight+=uGlow.rgb*(uGlow.a*(.25+rf));outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);\n#include <opaque_fragment>`); if (o.vert) s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vert); };
  m.customProgramCacheKey = () => 'soft' + (o.vert || ''); return m;
}
const c0 = new THREE.Color();
export class Pile { // collects painted shapes, returns one mesh
  constructor() { this.g = []; }
  add(geo, col, o = {}) { // col: a colour, or [bottom, top]
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); if (o.s) Array.isArray(o.s) ? g.scale(...o.s) : g.scale(o.s, o.s, o.s); const p = g.attributes.position, n = p.count; if (o.warp) { for (let i = 0; i < n; i++) { const r = o.warp(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...r); } g.computeVertexNormals(); }
    g.computeBoundingBox(); const b = g.boundingBox, a = new Float32Array(n * 3), c1 = new THREE.Color(Array.isArray(col) ? col[0] : col), c2 = new THREE.Color(Array.isArray(col) ? col[1] : col), h = b.max.y - b.min.y || 1; for (let i = 0; i < n; i++) { const t = (p.getY(i) - b.min.y) / h; c0.copy(c1).lerp(c2, t); if (o.tint) o.tint(c0, p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c0.r; a[i * 3 + 1] = c0.g; a[i * 3 + 2] = c0.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry); g.translate(o.x || 0, o.y || 0, o.z || 0); this.g.push(g); return this;
  }
  geo() { return mergeGeometries(this.g); }
  mesh(mat) { const m = new THREE.Mesh(this.geo(), mat); return m; }
}
export function canvas(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.aniso || 4; return t; }
