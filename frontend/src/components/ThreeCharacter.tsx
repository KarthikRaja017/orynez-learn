'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHARACTER_GLB_DATA_URI } from './character-glb-data';

/* Supplied Hunyuan3D GLB character in the Learn promo section.
   The source GLB has geometry only (no material, texture or rig), so
   style-sheet colours are painted in a shader from local position,
   with separate glowing eyes, smile and chest logo. Fully
   interactive with no buttons below: drag to rotate, tap to bounce,
   cursor follow, idle bob and a periodic happy jump. */
export default function ThreeCharacter() {
  const mountRef = useRef<HTMLDivElement>(null);
  const state = useRef({ rot: 0, targetRot: 0, px: 0, py: 0, bounceAt: -99, t: 0 });
  const drag = useRef<{ x: number; moved: number } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const params = new URLSearchParams(window.location.search);
    const still = params.has('still');
    const pinnedRot = params.has('rot') ? (Number(params.get('rot')) || 0) * Math.PI / 180 : 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 1.75, 8.4);
    camera.lookAt(0, 1.55, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8ccf5, 0.65));
    const sun = new THREE.DirectionalLight(0xfff1de, 2.7);
    sun.position.set(3.5, 6.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -4; sun.shadow.camera.right = 4;
    sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -2;
    sun.shadow.radius = 7; sun.shadow.bias = -0.0004;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xa78bfa, 1.6);
    rim.position.set(-4, 3.5, -3); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xdbeafe, 0.8);
    fill.position.set(-3, 2, 5); scene.add(fill);
    const logoGlow = new THREE.PointLight(0x8b5cf6, 1.2, 4);
    logoGlow.position.set(0, 1.25, 1.4); scene.add(logoGlow);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.3 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 56),
      new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.95 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.005; disc.receiveShadow = true; scene.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.88, 56),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.008; scene.add(ring);

    const hero = new THREE.Group();
    hero.scale.setScalar(1.72);
    hero.position.y = 1.72;
    scene.add(hero);

    // Style-sheet paint from local position, crisp in the shader.
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.16, metalness: 0,
      clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.6,
    });
    paint.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLocal;
          vec3 paintColor(vec3 p) {
            vec3 white = vec3(0.985, 0.98, 1.0);
            vec3 purple = vec3(0.24, 0.02, 0.76);
            vec3 deep = vec3(0.30, 0.08, 0.72);
            vec3 orange = vec3(0.96, 0.30, 0.0);
            vec3 col = white;
            float sideLine = 0.62 - 0.34 * smoothstep(-0.75, 0.25, p.y);
            float panel = smoothstep(sideLine - 0.05, sideLine + 0.05, abs(p.x))
              * (1.0 - smoothstep(0.08, 0.30, p.y));
            col = mix(col, purple, panel);
            float glove = smoothstep(0.50, 0.56, abs(p.x))
              * (1.0 - smoothstep(-0.34, -0.24, p.y))
              * smoothstep(-0.78, -0.68, p.y);
            col = mix(col, purple, glove);
            float legs = 1.0 - smoothstep(-0.66, -0.58, p.y);
            col = mix(col, purple, legs);
            float sole = 1.0 - smoothstep(-0.985, -0.955, p.y);
            col = mix(col, orange, sole);
            float visorD = pow(p.x / 0.43, 2.0) + pow((p.y - 0.29) / 0.40, 2.0);
            float visor = (1.0 - smoothstep(0.92, 1.02, visorD))
              * smoothstep(0.10, 0.24, p.z);
            col = mix(col, vec3(0.015, 0.012, 0.045), visor);
            float antenna = smoothstep(0.80, 0.86, p.y);
            col = mix(col, orange, antenna);
            float stem = smoothstep(0.72, 0.78, p.y) * (1.0 - smoothstep(0.80, 0.86, p.y));
            col = mix(col, deep, stem * 0.35);
            return col;
          }`)
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = paintColor(vLocal);');
    };

    let model: THREE.Group | null = null;
    new GLTFLoader().load(CHARACTER_GLB_DATA_URI, (gltf) => {
      model = gltf.scene;
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          const geo = o.geometry as THREE.BufferGeometry;
          // Remove the small flat artifact flap beside one boot.
          const pos = geo.attributes.position;
          const idx = geo.index;
          if (idx) {
            const keep: number[] = [];
            for (let i = 0; i < idx.count; i += 3) {
              let ax = 0, ay = 0;
              for (let k = 0; k < 3; k++) { const v = idx.getX(i + k); ax += pos.getX(v) / 3; ay += pos.getY(v) / 3; }
              if (!(ax < -0.47 && ay < -0.90)) keep.push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
            }
            geo.setIndex(keep);
          }
          geo.computeVertexNormals();
          o.material = paint;
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      hero.add(model);

      // Glowing eyes and smile on the visor.
      const eyeMat = new THREE.MeshStandardMaterial({
        color: 0x7c3aed, emissive: 0x6d28d9, emissiveIntensity: 1.7, roughness: 0.3,
      });
      for (const sx of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), eyeMat);
        eye.scale.set(0.058, 0.082, 0.022);
        eye.position.set(sx * 0.17, 0.30, 0.432);
        eye.rotation.y = sx * 0.35;
        hero.add(eye);
      }
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.055, 0.013, 10, 24, Math.PI),
        eyeMat,
      );
      smile.position.set(0, 0.16, 0.462);
      smile.rotation.z = Math.PI;
      hero.add(smile);

      // Glowing chest logo.
      const logoTex = new THREE.TextureLoader().load('/site/logo-icon.png');
      logoTex.colorSpace = THREE.SRGBColorSpace;
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.34),
        new THREE.MeshStandardMaterial({
          map: logoTex, transparent: true, alphaTest: 0.45, depthWrite: false, roughness: 0.25,
          emissive: 0x7c3aed, emissiveIntensity: 0.55, emissiveMap: logoTex,
          polygonOffset: true, polygonOffsetFactor: -2,
        }),
      );
      logo.position.set(0, -0.33, 0.492);
      logo.rotation.x = -0.10;
      hero.add(logo);
    });

    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 700;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 0.75 ? 10.4 : camera.aspect < 1 ? 9.2 : 8.4;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let visible = true;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 });
    io.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible && !still) return;
      const s = state.current;
      s.t += dt;
      const t = s.t;
      if (still || reduced) {
        hero.rotation.y = pinnedRot;
        hero.position.y = 1.72;
        renderer.render(scene, camera);
        return;
      }
      s.rot += (s.targetRot - s.rot) * Math.min(1, dt * 7);
      const bounceAge = t - s.bounceAt;
      const bounce = bounceAge < 0.75 ? Math.sin((bounceAge / 0.75) * Math.PI) * 0.34 : 0;
      const autoJump = Math.max(0, Math.sin(t * 0.55)) ** 24 * 0.22;
      hero.position.y = 1.72 + Math.sin(t * 1.7) * 0.035 + bounce + autoJump;
      hero.rotation.y = s.rot + Math.sin(t * 0.6) * 0.10 + s.px * 0.38;
      hero.rotation.x = s.py * 0.10;
      hero.rotation.z = Math.sin(t * 1.7) * 0.018;
      const squash = bounceAge < 0.75 ? 1 - Math.sin((bounceAge / 0.75) * Math.PI * 2) * 0.045 : 1;
      hero.scale.set(1.72 / Math.sqrt(squash), 1.72 * squash, 1.72 / Math.sqrt(squash));
      logoGlow.intensity = 1.1 + Math.sin(t * 3.2) * 0.55;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
      pmrem.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D Orynez character. Drag to rotate him, tap him to bounce."
      style={{ width: '100%', height: '100%', minHeight: 'clamp(500px, 74vh, 720px)', cursor: 'grab', touchAction: 'pan-y' }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        state.current.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        state.current.py = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        drag.current.moved += Math.abs(dx);
        state.current.targetRot += dx * 0.012;
        drag.current.x = e.clientX;
      }}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, moved: 0 };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.style.cursor = 'grabbing';
      }}
      onPointerUp={(e) => {
        if (drag.current && drag.current.moved < 6) state.current.bounceAt = state.current.t;
        drag.current = null;
        e.currentTarget.style.cursor = 'grab';
      }}
      onPointerLeave={() => { state.current.px = 0; state.current.py = 0; }}
    />
  );
}
