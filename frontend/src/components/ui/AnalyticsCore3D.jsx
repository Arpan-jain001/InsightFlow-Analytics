import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ───────── "Analytics Core": 3D bar chart + data nodes + orbit rings (inspired by the InsightFlow logo) ───────── */
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05, envMapIntensity: 0.18, ...o });
const glow = (color, i = 1) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.35 });
const HEIGHTS = [1.0, 1.65, 2.25, 3.0];
const BAR_COLORS = ["#4b3fd6", "#7b6cff", "#f59a3c", "#f2553d"];

export function buildCore() {
  const root = new THREE.Group(), p = {};

  /* base platform */
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.18, 64), std("#1d1a46", { roughness: 0.2, metalness: 0.6 })); base.position.y = -0.1; root.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.035, 12, 96), glow("#f67963", 1.1)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; root.add(rim); p.rim = rim;

  /* bars */
  p.bars = HEIGHTS.map((h, i) => {
    const g = new RoundedBoxGeometry(0.62, h, 0.62, 5, 0.16); g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, std(BAR_COLORS[i], { emissive: BAR_COLORS[i], emissiveIntensity: 0.22, roughness: 0.5, metalness: 0.05 }));
    m.position.set(-1.3 + i * 0.87, 0, 0); m.userData.h = h; root.add(m); return m;
  });

  /* data line with nodes */
  const pts = HEIGHTS.map((h, i) => new THREE.Vector3(-1.3 + i * 0.87, h + 0.55 + (i % 2 ? 0.12 : -0.05), 0));
  pts.unshift(new THREE.Vector3(-2.15, 1.25, 0)); pts.push(new THREE.Vector3(2.0, 4.1, 0));
  const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.035, 8, false), glow("#ffffff", 0.5)); root.add(tube);
  p.nodes = pts.map((v, i) => {
    const last = i === pts.length - 1;
    const n = new THREE.Mesh(new THREE.SphereGeometry(last ? 0.16 : 0.11, 24, 24), glow(last ? "#f67963" : "#ffffff", last ? 1.2 : 0.7)); n.position.copy(v); root.add(n);
    if (last) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 12, 40), glow("#8f86ff", 1)); r.position.copy(v); root.add(r); p.topRing = r; }
    return n;
  });

  /* orbit rings + travelling satellites */
  const mkRing = (R, tube, color, rx, rz) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 16, 160), glow(color, 0.9)); m.rotation.set(rx, 0, rz); root.add(m); return m; };
  p.ringA = mkRing(3.6, 0.045, "#8f86ff", 1.15, 0.28);
  p.ringB = mkRing(3.1, 0.03, "#f5a25d", 1.15, -0.5);
  p.satA = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), glow("#ffffff", 1.4)); root.add(p.satA);
  p.satB = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), glow("#f5a25d", 1.2)); root.add(p.satB);
  p.ringAxisA = new THREE.Euler(1.15, 0, 0.28); p.ringAxisB = new THREE.Euler(1.15, 0, -0.5);

  /* particles */
  const N = 220, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 4 + Math.random() * 3, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1); pos.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.7 + 1, r * Math.sin(b) * Math.sin(a)], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  p.dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.045, transparent: true, opacity: 0.7, sizeAttenuation: true })); root.add(p.dust);

  root.position.y = -1.4;
  return { root, p };
}

export function animateCore({ root, p }, t, mx = 0, my = 0) {
  root.rotation.y += ((-0.5 + mx * 0.6 + Math.sin(t * 0.25) * 0.15) - root.rotation.y) * 0.05;
  root.rotation.x += ((my * 0.12) - root.rotation.x) * 0.05;
  root.position.y = -1.4 + Math.sin(t * 1.1) * 0.08;
  p.bars.forEach((b, i) => { b.scale.y = 0.9 + 0.1 * Math.sin(t * 1.6 + i * 0.9) + (t < 2 ? (Math.min(t / 1.6, 1) - 1) * 0.9 * (1 - i * 0.1) : 0); b.material.emissiveIntensity = 0.22 + 0.1 * Math.sin(t * 2 + i); });
  p.nodes.forEach((n, i) => { n.scale.setScalar(1 + 0.12 * Math.sin(t * 2.4 + i)); });
  p.topRing.rotation.x = t * 1.2; p.topRing.rotation.y = t * 0.8; p.topRing.scale.setScalar(1 + 0.12 * Math.sin(t * 3));
  p.rim.material.emissiveIntensity = 0.8 + 0.5 * Math.sin(t * 2);
  p.ringA.rotation.z = 0.28 + Math.sin(t * 0.4) * 0.05; p.ringB.rotation.z = -0.5 + Math.cos(t * 0.5) * 0.05;
  const sat = (m, R, ang, euler) => { const v = new THREE.Vector3(Math.cos(ang) * R, Math.sin(ang) * R, 0).applyEuler(euler); m.position.copy(v); };
  sat(p.satA, 3.6, t * 0.9, p.ringAxisA); sat(p.satB, 3.1, -t * 1.2 + 2, p.ringAxisB); p.satB.rotation.x = t * 2; p.satB.rotation.y = t * 1.5;
  p.dust.rotation.y = t * 0.03;
}

const AnalyticsCore3D = ({ className = "" }) => {
  const wrap = useRef(null);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block"; el.appendChild(renderer.domElement);

    const scene = new THREE.Scene(); const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight("#ffffff", 0.6); key.position.set(4, 7, 6); scene.add(key);
    const c1 = new THREE.PointLight("#f67963", 14, 24); c1.position.set(-5, 3, 3); scene.add(c1);
    const c2 = new THREE.PointLight("#8f86ff", 14, 24); c2.position.set(5, 1, -3); scene.add(c2);

    const core = buildCore(); scene.add(core.root);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; const a = w / h; camera.position.set(0, 1.4, a < 1 ? 11.5 / a * 0.9 : 11.5); camera.lookAt(0, 0.35, 0); camera.updateProjectionMatrix(); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(el);

    let mx = 0, my = 0, raf = 0, running = false, last = 0, time = 0;
    const onMove = (e) => { mx = (e.clientX / window.innerWidth) * 2 - 1; my = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener("pointermove", onMove);
    const slow = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0.3 : 1;
    const loop = (now) => { if (!running) return; time += Math.min((now - last) / 1000, 0.05) * slow; last = now; animateCore(core, time, mx, my); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); } });
    io.observe(el);

    return () => {
      running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose()); });
      pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove();
    };
  }, []);
  return <div ref={wrap} className={className} aria-hidden="true" />;
};
export default AnalyticsCore3D;
