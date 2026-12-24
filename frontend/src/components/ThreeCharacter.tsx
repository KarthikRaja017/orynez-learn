'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/* Real Three.js 3D Orynez character, rebuilt to match the approved
   style sheet exactly: one egg-capsule body (white front, purple side
   panels), huge black visor face with glowing purple eyes and smile,
   orange antenna ball, short arms with purple mitten gloves, short
   legs with purple boots and orange soles, hexagonal Orynez logo on
   the chest. Same proportions in every costume: web-slinger,
   astronaut, ninja and cape hero. He rotates 360, waves, teaches with
   a book, runs, jumps, presses his chest logo with his full palm and
   transforms. Real directional-light shadows on a ground plane. */

const FORM_LABELS = ['Orynez Bot', 'Web-Slinger', 'Astronaut', 'Ninja', 'Cape Hero'];

export default function ThreeCharacter({ height = 480 }: { height?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'rotate' | 'move'>('rotate');
  const [formName, setFormName] = useState('Orynez Bot');
  const ctrl = useRef({
    rot: 0, x: 0, z: 0, action: '', actionAt: -99, clockT: 0,
    transformReq: false, px: 0, py: 0, pointerAt: -99, bounceAt: -99, raycast: (_x: number, _y: number): boolean => false,
  });
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const doAction = (a: string) => { ctrl.current.action = a; ctrl.current.actionAt = ctrl.current.clockT; };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // ?form=0..4&still=1 pins a costume and pose, for preview screenshots
    const params = new URLSearchParams(window.location.search);
    const pinnedForm = params.has('form') ? Math.max(0, Math.min(4, Number(params.get('form')) || 0)) : -1;
    const still = params.has('still');
    const pinnedRot = params.has('rot') ? (Number(params.get('rot')) || 0) * Math.PI / 180 : 0;
    const neutral = params.has('neutral');

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 2.3, 9.4);
    camera.lookAt(0, 1.85, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8ccf5, 1.25));
    const sun = new THREE.DirectionalLight(0xffffff, 2.7);
    sun.position.set(3.5, 6.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -4; sun.shadow.camera.right = 4;
    sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -2;
    sun.shadow.radius = 7; sun.shadow.bias = -0.0004;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xa78bfa, 1.0);
    rim.position.set(-4, 3.5, -3);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.55);
    fill.position.set(-3, 2, 5);
    scene.add(fill);
    const glow = new THREE.PointLight(0x8b5cf6, 0, 7);
    glow.position.set(0, 1.9, 1.6);
    scene.add(glow);

    // Ground: shadow catcher + soft disc he stands on
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.3 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 56),
      new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.95 }),
    );
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.005;
    disc.receiveShadow = true;
    scene.add(disc);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.63, 56),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5 }),
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.008;
    ring.receiveShadow = true;
    scene.add(ring);

    const gloss = (color: number, rough = 0.22) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.25 });
    const mat = (color: number, rough = 0.45) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.03 });

    // Web-pattern texture for the web-slinger costume
    const webCanvas = document.createElement('canvas');
    webCanvas.width = webCanvas.height = 512;
    {
      const c = webCanvas.getContext('2d')!;
      c.fillStyle = '#d92323'; c.fillRect(0, 0, 512, 512);
      c.strokeStyle = 'rgba(70,8,18,0.85)'; c.lineWidth = 3;
      const cx = 256, cy = 256;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        c.beginPath(); c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(a) * 380, cy + Math.sin(a) * 380); c.stroke();
      }
      for (let r = 34; r < 400; r += 36) {
        c.beginPath();
        for (let i = 0; i <= 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const sag = r - 9;
          const mx = cx + Math.cos(a - Math.PI / 16) * sag;
          const my = cy + Math.sin(a - Math.PI / 16) * sag;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          if (i === 0) c.moveTo(x, y); else c.quadraticCurveTo(mx, my, x, y);
        }
        c.stroke();
      }
    }
    const webTex = new THREE.CanvasTexture(webCanvas);
    webTex.colorSpace = THREE.SRGBColorSpace;
    webTex.wrapS = webTex.wrapT = THREE.RepeatWrapping;
    webTex.repeat.set(2, 2);

    // Chest logo: real Orynez hexagonal swirl mark as texture
    const logoTex = new THREE.TextureLoader().load('/site/logo-icon.png');
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = 8;

    const bodyMat = gloss(0xffffff, 0.18);
    const sideMat = gloss(0x6d28d9, 0.2);
    const armMat = gloss(0xffffff, 0.2);
    const gloveMat = gloss(0x6d28d9, 0.2);
    const legMat = gloss(0x6d28d9, 0.22);
    const bootMat = gloss(0x6d28d9, 0.18);
    const soleMat = gloss(0xf97316, 0.3);
    const whiteMat = gloss(0xffffff, 0.25);

    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      return o;
    };

    const hero = new THREE.Group();
    scene.add(hero);
    // hips pivot at mid-body so leans look natural; body centre rel +0.5
    const hips = new THREE.Group();
    hips.position.y = 1.18;
    hero.add(hips);

    // Egg body: sphere stretched tall, tapered toward the bottom
    const eggGeo = new THREE.SphereGeometry(0.95, 56, 44);
    {
      const pos = eggGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = y / 0.95; // -1 bottom .. 1 top
        const taper = t < 0 ? 1 + t * 0.16 : 1 - t * 0.05;
        pos.setX(i, pos.getX(i) * taper * 0.9);
        pos.setZ(i, pos.getZ(i) * taper * 0.95);
        pos.setY(i, y * 1.3);
      }
      eggGeo.computeVertexNormals();
    }
    const body = mesh(eggGeo, bodyMat, 0, 0.5, 0);
    hips.add(body);

    // Purple side panels sweeping down both sides (same egg, partial shell)
    const panelGeoL = new THREE.SphereGeometry(0.965, 40, 32, Math.PI * 0.68, Math.PI * 0.4, Math.PI * 0.42, Math.PI * 0.58);
    const panelGeoR = new THREE.SphereGeometry(0.965, 40, 32, Math.PI * 1.92, Math.PI * 0.4, Math.PI * 0.42, Math.PI * 0.58);
    for (const g of [panelGeoL, panelGeoR]) {
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = y / 0.965;
        const taper = t < 0 ? 1 + t * 0.16 : 1 - t * 0.05;
        pos.setX(i, pos.getX(i) * taper * 0.9);
        pos.setZ(i, pos.getZ(i) * taper * 0.95);
        pos.setY(i, y * 1.3);
      }
      g.computeVertexNormals();
    }
    const panelL = mesh(panelGeoL, sideMat, 0, 0.5, 0);
    const panelR = mesh(panelGeoR, sideMat, 0, 0.5, 0);
    hips.add(panelL, panelR);
    // Turnaround details: coloured lower shell band + centre shell seam
    // (visible from back and both sides, as on the model sheet).
    const bandGeo = new THREE.SphereGeometry(0.962, 48, 20, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22);
    {
      const pos = bandGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i); const t = y / 0.962;
        const taper = t < 0 ? 1 + t * 0.16 : 1 - t * 0.05;
        pos.setX(i, pos.getX(i) * taper * 0.9);
        pos.setZ(i, pos.getZ(i) * taper * 0.95);
        pos.setY(i, y * 1.3);
      }
      bandGeo.computeVertexNormals();
    }
    hips.add(mesh(bandGeo, sideMat, 0, 0.5, 0));
    const seam = mesh(new THREE.TorusGeometry(0.95, 0.008, 8, 72),
      new THREE.MeshStandardMaterial({ color: 0x9d8fc7, roughness: 0.5 }), 0, 0.5, 0);
    seam.rotation.y = Math.PI / 2;
    seam.scale.set(0.92, 1.29, 1);
    seam.castShadow = false;
    hips.add(seam);

    // Huge black visor face, glossy bubble on the upper front
    const visor = mesh(new THREE.SphereGeometry(0.76, 48, 36),
      new THREE.MeshPhysicalMaterial({ color: 0x05050d, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 }),
      0, 0.98, 0.34);
    visor.scale.set(0.94, 0.95, 0.72);
    hips.add(visor);
    // soft highlight streak on the visor
    const shine = mesh(new THREE.SphereGeometry(0.2, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 }), -0.3, 1.3, 0.84);
    shine.scale.set(1.5, 0.55, 0.25);
    shine.rotation.z = -0.5;
    shine.castShadow = false;
    hips.add(shine);

    // Glowing purple arched eyes + tiny smile
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x7c2ff2, emissive: 0x7c2ff2, emissiveIntensity: 1.5, roughness: 0.3 });
    const eyeGeo = new THREE.SphereGeometry(0.13, 24, 18);
    const eyeL = mesh(eyeGeo, eyeMat, -0.28, 1.06, 0.84);
    const eyeR = mesh(eyeGeo, eyeMat, 0.28, 1.06, 0.84);
    eyeL.scale.set(1, 1.3, 0.42); eyeR.scale.copy(eyeL.scale);
    eyeL.castShadow = eyeR.castShadow = false;
    hips.add(eyeL, eyeR);
    const smile = mesh(new THREE.TorusGeometry(0.085, 0.032, 12, 28, Math.PI), eyeMat, 0, 0.87, 0.88);
    smile.rotation.z = Math.PI;
    smile.castShadow = false;
    hips.add(smile);

    // Orange antenna ball on a short stem, present in every costume
    const antennaStem = mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 14), whiteMat, 0, 1.8, 0);
    const antennaBall = mesh(new THREE.SphereGeometry(0.135, 28, 22), gloss(0xf97316, 0.15), 0, 1.98, 0);
    hips.add(antennaStem, antennaBall);

    // Chest hexagonal Orynez logo button
    const button = new THREE.Group();
    button.position.set(0, 0.02, 0.82);
    button.rotation.x = 0.1;
    hips.add(button);
    const logoMat = new THREE.MeshStandardMaterial({
      map: logoTex, transparent: true, roughness: 0.25,
      emissive: 0x7c3aed, emissiveMap: logoTex, emissiveIntensity: 0.5,
    });
    const logoDisc = new THREE.Mesh(new THREE.CircleGeometry(0.37, 48), logoMat);
    logoDisc.position.z = 0.02;
    button.add(logoDisc);
    // Glowing halo behind the chest logo, pulsing like a lit button
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = haloCanvas.height = 256;
    {
      const c = haloCanvas.getContext('2d')!;
      const g = c.createRadialGradient(128, 128, 8, 128, 128, 128);
      g.addColorStop(0, 'rgba(196,141,255,0.95)');
      g.addColorStop(0.35, 'rgba(139,92,246,0.55)');
      g.addColorStop(1, 'rgba(139,92,246,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    }
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25),
      new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0.75, depthWrite: false }));
    halo.position.z = -0.03;
    button.add(halo);
    const logoRing = mesh(new THREE.TorusGeometry(0.4, 0.022, 12, 56),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 2.2, roughness: 0.3 }));
    logoRing.position.z = 0.015;
    logoRing.castShadow = false;
    button.add(logoRing);
    const hexPts: THREE.Vector3[] = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + (i / 6) * Math.PI * 2;
      hexPts.push(new THREE.Vector3(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.018));
    }
    const hexLine = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(hexPts),
      new THREE.LineBasicMaterial({ color: 0x7c3aed }),
    );
    button.add(hexLine);
    const logoLight = new THREE.PointLight(0x9d5cff, 2.2, 3.2);
    logoLight.position.set(0, 0, 0.55);
    button.add(logoLight);
    const btnHit = mesh(new THREE.CircleGeometry(0.38, 32),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    button.add(btnHit);

    // Short stubby arms: upper arm + mitten glove hand
    function makeArm(side: 1 | -1) {
      const shoulder = new THREE.Group();
      shoulder.position.set(0.86 * side, 0.5, 0);
      hips.add(shoulder);
      shoulder.add(mesh(new THREE.SphereGeometry(0.22, 28, 22), armMat, 0, 0, 0)); // shoulder ball joint
      const upper = mesh(new THREE.CapsuleGeometry(0.19, 0.28, 10, 24), armMat, 0.06 * side, -0.26, 0);
      upper.rotation.z = 0.18 * side;
      shoulder.add(upper);
      const elbow = new THREE.Group();
      elbow.position.set(0.12 * side, -0.52, 0);
      shoulder.add(elbow);
      const cuff = mesh(new THREE.TorusGeometry(0.17, 0.045, 12, 28), gloveMat, 0, -0.02, 0);
      cuff.rotation.x = Math.PI / 2;
      elbow.add(cuff);
      const hand = mesh(new THREE.SphereGeometry(0.21, 28, 22), gloveMat, 0, -0.16, 0);
      hand.scale.set(0.92, 1.12, 0.62); // flat mitten palm
      elbow.add(hand);
      const thumb = mesh(new THREE.SphereGeometry(0.085, 18, 14), gloveMat, -0.15 * side, -0.1, 0.06);
      thumb.scale.set(0.8, 1.25, 0.7);
      thumb.rotation.z = 0.5 * side;
      elbow.add(thumb);
      return { shoulder, elbow, hand };
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // Book in left hand: cover, pages, spine, bookmark
    const book = new THREE.Group();
    const bookCover = mat(0x7c3aed, 0.45);
    const pages = mesh(new THREE.BoxGeometry(0.52, 0.68, 0.09), whiteMat, 0.02, 0, 0);
    const coverF = mesh(new THREE.BoxGeometry(0.56, 0.72, 0.03), bookCover, 0, 0, 0.06);
    const coverB = mesh(new THREE.BoxGeometry(0.56, 0.72, 0.03), bookCover, 0, 0, -0.06);
    const spine = mesh(new THREE.BoxGeometry(0.05, 0.72, 0.15), mat(0xf97316, 0.45), -0.28, 0, 0);
    const bookmark = mesh(new THREE.BoxGeometry(0.07, 0.3, 0.012), mat(0xef4444, 0.5), 0.14, -0.42, 0.02);
    book.add(pages, coverF, coverB, spine, bookmark);
    book.position.set(-0.08, -0.34, 0.26);
    book.rotation.set(-0.3, 0.4, 0.12);
    armL.elbow.add(book);

    // Short legs with chunky boots and orange soles
    function makeLeg(side: 1 | -1) {
      const hip = new THREE.Group();
      hip.position.set(0.38 * side, -0.7, 0);
      hips.add(hip);
      const hipRing = mesh(new THREE.TorusGeometry(0.2, 0.04, 12, 28), legMat, 0, -0.02, 0);
      hipRing.rotation.x = Math.PI / 2;
      hip.add(hipRing);
      hip.add(mesh(new THREE.CapsuleGeometry(0.2, 0.2, 10, 24), legMat, 0, -0.16, 0));
      const knee = new THREE.Group();
      knee.position.y = -0.28;
      hip.add(knee);
      const bootCuff = mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.16, 28), bootMat, 0, -0.02, 0.02);
      knee.add(bootCuff);
      const boot = mesh(new THREE.SphereGeometry(0.26, 28, 22), bootMat, 0, -0.14, 0.07);
      boot.scale.set(0.95, 0.72, 1.35);
      knee.add(boot);
      const sole = mesh(new THREE.SphereGeometry(0.26, 28, 22), soleMat, 0, -0.27, 0.07);
      sole.scale.set(0.97, 0.34, 1.38);
      knee.add(sole);
      return { hip, knee };
    }
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    /* ---- Costume extras, toggled per form ---- */
    // Astronaut: glass dome helmet, collar, backpack with flames, trim
    const helmet = mesh(new THREE.SphereGeometry(0.86, 48, 36),
      new THREE.MeshPhysicalMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0, clearcoat: 1 }),
      0, 1.1, 0.02);
    helmet.scale.set(1.0, 1.08, 0.98);
    helmet.castShadow = false;
    hips.add(helmet);
    const collar = mesh(new THREE.TorusGeometry(0.84, 0.06, 16, 48), gloss(0xe5e7eb, 0.3), 0, 0.58, 0.02);
    collar.rotation.x = Math.PI / 2 - 0.12;
    collar.scale.set(0.96, 1.04, 1);
    hips.add(collar);
    const jetpack = new THREE.Group();
    jetpack.position.set(0, 0.55, -0.88);
    hips.add(jetpack);
    const tankGeo = new THREE.CapsuleGeometry(0.2, 0.55, 10, 24);
    jetpack.add(mesh(tankGeo, whiteMat, -0.28, 0, 0), mesh(tankGeo, whiteMat, 0.28, 0, 0));
    jetpack.add(mesh(new THREE.BoxGeometry(0.74, 0.62, 0.2), mat(0x9ca3af, 0.4), 0, 0.08, 0.12));
    const flameMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.4, transparent: true, opacity: 0.92 });
    const flameL = mesh(new THREE.ConeGeometry(0.16, 0.65, 22), flameMat, -0.28, -0.82, 0);
    const flameR = mesh(new THREE.ConeGeometry(0.16, 0.65, 22), flameMat, 0.28, -0.82, 0);
    flameL.rotation.x = Math.PI; flameR.rotation.x = Math.PI;
    flameL.castShadow = flameR.castShadow = false;
    jetpack.add(flameL, flameR);
    for (const sx of [-1, 1]) {
      const ear = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 28), gloss(0xe5e7eb, 0.3), 0.87 * sx, 1.1, 0.02);
      ear.rotation.z = Math.PI / 2;
      const earCore = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.11, 24), gloss(0xf97316, 0.25), 0.88 * sx, 1.1, 0.02);
      earCore.rotation.z = Math.PI / 2;
      ear.name = earCore.name = 'astroEar';
      hips.add(ear, earCore);
    }
    for (let i = 0; i < 3; i++) {
      jetpack.add(mesh(new THREE.BoxGeometry(0.5, 0.09, 0.04),
        mat(i === 1 ? 0xf97316 : 0x7c3aed, 0.45), 0, 0.32 - i * 0.24, -0.12));
    }
    const suitBelt = mesh(new THREE.TorusGeometry(0.84, 0.05, 14, 48), mat(0x9ca3af, 0.4), 0, -0.34, 0);
    suitBelt.rotation.x = Math.PI / 2;
    suitBelt.scale.set(0.96, 1.04, 1);
    hips.add(suitBelt);

    // Ninja: purple headband with side tails + purple scarf + belt knot
    const ninjaGear = new THREE.Group();
    hips.add(ninjaGear);
    const bandMat = mat(0x7c3aed, 0.6);
    const band = mesh(new THREE.TorusGeometry(0.66, 0.09, 16, 52), bandMat, 0, 1.4, 0.26);
    band.rotation.x = Math.PI / 2 - 0.1;
    band.scale.set(1.09, 0.88, 1);
    ninjaGear.add(band);
    const tailGeo = new THREE.BoxGeometry(0.62, 0.17, 0.035);
    const tailL = mesh(tailGeo, bandMat, 0.92, 1.46, -0.3); tailL.rotation.y = -0.5;
    tailL.rotation.z = 0.28;
    const tailR = mesh(tailGeo, mat(0x6d28d9, 0.6), 0.88, 1.22, -0.36); tailR.rotation.y = -0.5;
    tailR.rotation.z = -0.18;
    ninjaGear.add(tailL, tailR);
    const scarf = mesh(new THREE.TorusGeometry(0.82, 0.12, 18, 52), bandMat, 0, 0.5, 0.04);
    scarf.rotation.x = Math.PI / 2 - 0.16;
    scarf.scale.set(0.96, 1.04, 1);
    ninjaGear.add(scarf);
    const scarfTail = mesh(new THREE.BoxGeometry(0.2, 0.62, 0.04), bandMat, 0.78, 0.28, -0.3);
    scarfTail.rotation.z = -0.5;
    ninjaGear.add(scarfTail);
    const ninjaBelt = mesh(new THREE.TorusGeometry(0.84, 0.055, 14, 48), mat(0x111111, 0.55), 0, -0.36, 0);
    ninjaBelt.rotation.x = Math.PI / 2;
    ninjaBelt.scale.set(0.96, 1.04, 1);
    ninjaGear.add(ninjaBelt);
    const knot = mesh(new THREE.SphereGeometry(0.11, 18, 14), bandMat, 0, -0.38, 0.84);
    ninjaGear.add(knot);
    const knotTailL = mesh(new THREE.BoxGeometry(0.09, 0.4, 0.03), mat(0x111111, 0.55), -0.09, -0.55, 0.76);
    knotTailL.rotation.z = 0.22;
    const knotTailR = mesh(new THREE.BoxGeometry(0.09, 0.44, 0.03), mat(0x111111, 0.55), 0.1, -0.57, 0.76);
    knotTailR.rotation.z = -0.18;
    ninjaGear.add(knotTailL, knotTailR);

    // Cape hero: red cape behind + gold belt
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.7, 0); capeShape.lineTo(0.7, 0);
    capeShape.quadraticCurveTo(1.3, -1.2, 0.95, -2.0);
    capeShape.quadraticCurveTo(0, -2.25, -0.95, -2.0);
    capeShape.quadraticCurveTo(-1.3, -1.2, -0.7, 0);
    const cape = mesh(new THREE.ShapeGeometry(capeShape, 24),
      new THREE.MeshStandardMaterial({ color: 0xd92b1f, roughness: 0.55, side: THREE.DoubleSide }), 0, 0.95, -0.72);
    hips.add(cape);
    for (const sx of [-1, 1]) {
      const clasp = mesh(new THREE.SphereGeometry(0.09, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xf2b01e, roughness: 0.3, metalness: 0.55 }), 0.62 * sx, 0.62, 0.72);
      clasp.name = 'capeClasp';
      hips.add(clasp);
    }
    const goldBelt = mesh(new THREE.TorusGeometry(0.85, 0.06, 16, 52),
      new THREE.MeshStandardMaterial({ color: 0xf2b01e, roughness: 0.3, metalness: 0.55 }), 0, -0.34, 0);
    goldBelt.rotation.x = Math.PI / 2;
    goldBelt.scale.set(0.96, 1.04, 1);
    hips.add(goldBelt);
    const buckle = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 28),
      new THREE.MeshStandardMaterial({ color: 0xf7c948, roughness: 0.25, metalness: 0.6 }), 0, -0.34, 0.87);
    buckle.rotation.x = Math.PI / 2;
    hips.add(buckle);

    // Web line from right hand upward
    const webGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1.6, 5.6, 0)]);
    const web = new THREE.Line(webGeo, new THREE.LineBasicMaterial({ color: 0xb6c2d2, transparent: true, opacity: 0.95 }));
    web.visible = false;
    scene.add(web);

    // Spark burst particles for transform
    const sparkCount = 90;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel: THREE.Vector3[] = [];
    for (let i = 0; i < sparkCount; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), s = 1.7 + Math.random() * 2.3;
      sparkVel.push(new THREE.Vector3(Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s));
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xc084fc, size: 0.075, transparent: true, opacity: 0 }));
    sparks.position.y = 2.0;
    scene.add(sparks);

    type Palette = {
      body: number; side: number; arm: number; glove: number; leg: number;
      boot: number; sole: number; web?: boolean;
    };
    const PALETTES: Palette[] = [
      // base: white front, purple panels/gloves/boots, orange soles
      { body: 0xffffff, side: 0x6d28d9, arm: 0xffffff, glove: 0x6d28d9, leg: 0x6d28d9, boot: 0x6d28d9, sole: 0xf97316 },
      // web: red web-pattern body, navy sides and legs, red gloves/boots
      { body: 0xffffff, side: 0x1e2a5a, arm: 0xffffff, glove: 0xc81e1e, leg: 0x1e2a5a, boot: 0xffffff, sole: 0x1e2a5a, web: true },
      // astronaut: white suit, light grey sides, purple gloves/boots, orange soles
      { body: 0xf7f8fa, side: 0xdfe3ea, arm: 0xf7f8fa, glove: 0x6d28d9, leg: 0xf7f8fa, boot: 0x6d28d9, sole: 0xf97316 },
      // ninja: black suit, black gloves/boots, purple soles
      { body: 0x17171c, side: 0x101014, arm: 0x17171c, glove: 0x101014, leg: 0x17171c, boot: 0x101014, sole: 0x6d28d9 },
      // cape: blue suit, darker blue sides, purple gloves/boots
      { body: 0x1d4ed8, side: 0x1e3a8a, arm: 0x1d4ed8, glove: 0x6d28d9, leg: 0x1d4ed8, boot: 0x6d28d9, sole: 0x1e3a8a },
    ];

    function applyForm(idx: number) {
      const p = PALETTES[idx];
      const set = (m: THREE.MeshPhysicalMaterial, hex: number, useWeb = false) => {
        m.color.setHex(hex);
        m.map = useWeb ? webTex : null;
        m.needsUpdate = true;
      };
      set(bodyMat, p.body, p.web);
      set(sideMat, p.side);
      set(armMat, p.arm, p.web);
      set(gloveMat, p.glove);
      set(legMat, p.leg);
      set(bootMat, p.boot, p.web);
      set(soleMat, p.sole);
      helmet.visible = collar.visible = jetpack.visible = suitBelt.visible = idx === 2;
      hips.children.forEach((o) => { if (o.name === 'astroEar') o.visible = idx === 2; });
      ninjaGear.visible = idx === 3;
      cape.visible = goldBelt.visible = buckle.visible = idx === 4;
      hips.children.forEach((o) => { if (o.name === 'capeClasp') o.visible = idx === 4; });
      book.visible = idx === 0 && !neutral;
    }
    let formIdx = pinnedForm >= 0 ? pinnedForm : 0;
    applyForm(formIdx);
    setFormName(FORM_LABELS[formIdx]);

    const raycaster = new THREE.Raycaster();
    ctrl.current.raycast = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(button.children, true).length > 0;
    };

    const resize = () => {
      const w = mount.clientWidth || 360, h = mount.clientHeight || 460;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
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
    let sparkT = 99;
    let manualPressAt = -99;
    const ease = (t: number) => t * t * (3 - 2 * t);
    const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) { clock.getDelta(); return; }
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = still ? 1.2 : clock.elapsedTime;
      ctrl.current.clockT = t;
      if (ctrl.current.transformReq) { ctrl.current.transformReq = false; manualPressAt = t; }
      if (reduced && !still) { renderer.render(scene, camera); return; }

      // 12s cycle per form: teach/wave, action, 360 rotate, palm press, transform
      const cycle = still ? (neutral ? 99 : 1.2) : t % 12;
      let heroY = 0, heroX = 0, rotY = Math.sin(t * 0.7) * 0.2;
      let leanX = 0, leanZ = Math.sin(t * 1.6) * 0.03;
      const bob = Math.sin(t * 2.4) * 0.03;
      let shL = { x: -0.35, z: 0.4 }, elL = -0.55;
      let shR = { x: -0.4, z: -0.45 }, elR = -0.5;
      let hipL = 0.05, hipR = -0.05, kneeL = 0.06, kneeR = 0.06;
      web.visible = false;
      glow.intensity = Math.max(0, glow.intensity - dt * 6);
      headReset();

      function headReset() { /* visor/eyes are part of the egg body, nothing to reset */ }

      if (cycle >= 90) {
        // neutral turnaround pose for screenshots
        shL = { x: -0.08, z: 0.32 }; shR = { x: -0.08, z: -0.32 }; elL = elR = -0.12;
        rotY = 0; leanZ = 0;
      } else if (cycle < 3.6) {
        // wave + teach: right mitten waves, book presented in left hand
        const w = Math.sin(t * 7) * 0.45;
        shR = { x: -2.55, z: -0.4 + w * 0.35 };
        elR = -0.3 + w;
        leanZ += Math.sin(t * 2.2) * 0.045;
      } else if (cycle < 7) {
        const a = (cycle - 3.6) / 3.4;
        const s = Math.sin(a * Math.PI);
        if (formIdx === 0) {
          heroY = Math.abs(Math.sin(a * Math.PI * 3)) * 0.5;
          shL = { x: -2.6 * s, z: 0.75 }; shR = { x: -2.6 * s, z: -0.75 };
          elL = elR = -0.2;
          hipL = -0.5 * s; hipR = 0.4 * s; kneeL = kneeR = 0.7 * s;
        } else if (formIdx === 1) {
          heroY = s * 1.15; heroX = Math.sin(a * Math.PI * 2) * 0.85;
          leanZ = Math.cos(a * Math.PI * 2) * 0.32;
          shR = { x: -3.0, z: -0.15 }; elR = -0.1;
          shL = { x: 0.7, z: 0.85 }; elL = -0.6;
          hipL = -0.7; kneeL = 1.1; hipR = 0.5; kneeR = 0.4;
          web.visible = true;
          const handPos = new THREE.Vector3();
          armR.hand.getWorldPosition(handPos);
          webGeo.setFromPoints([handPos, new THREE.Vector3(2.2, 5.8, -0.4)]);
        } else if (formIdx === 2) {
          heroY = 0.55 + Math.sin(a * Math.PI * 4) * 0.22;
          heroX = Math.sin(a * Math.PI * 2) * 0.7;
          leanX = 0.32 * s;
          shL = { x: -1.7, z: 0.95 }; shR = { x: -1.7, z: -0.95 };
          elL = elR = -0.35;
          hipL = 0.45; hipR = 0.45; kneeL = kneeR = 0.55;
          const fl = 0.85 + Math.sin(t * 32) * 0.3;
          flameL.scale.set(1, fl, 1); flameR.scale.set(1, 1.7 - fl * 0.8, 1);
        } else if (formIdx === 3) {
          const run = Math.sin(t * 13);
          heroX = Math.sin(a * Math.PI * 2) * 1.05;
          heroY = Math.abs(Math.sin(t * 13)) * 0.16 + (a > 0.72 ? Math.sin((a - 0.72) / 0.28 * Math.PI) * 0.85 : 0);
          rotY = Math.cos(a * Math.PI * 2) > 0 ? 1.25 : -1.25;
          leanX = 0.4;
          shL = { x: run * 1.15, z: 0.22 }; shR = { x: -run * 1.15, z: -0.22 };
          elL = elR = -1.25;
          hipL = run * 1.05; hipR = -run * 1.05;
          kneeL = Math.max(0, -run) * 1.4; kneeR = Math.max(0, run) * 1.4;
          tailL.rotation.z = 0.28 + Math.sin(t * 11) * 0.18;
          tailR.rotation.z = -0.18 + Math.cos(t * 11) * 0.18;
        } else {
          heroY = s * 1.25; heroX = Math.sin(a * Math.PI * 2) * 0.9;
          leanX = 0.52 * s; leanZ = Math.cos(a * Math.PI * 2) * 0.28;
          shL = { x: -0.9, z: 1.8 }; shR = { x: -2.9, z: -0.3 };
          elL = elR = -0.12;
          hipL = hipR = 0.55; kneeL = kneeR = 0.25;
          cape.rotation.x = 0.5 * s + Math.sin(t * 9) * 0.08;
        }
      } else if (cycle < 9) {
        const a = ease(clamp01((cycle - 7) / 2));
        rotY = a * Math.PI * 2;
        heroY = Math.sin(a * Math.PI) * 0.35;
        shL = { x: -0.6, z: 1.45 }; shR = { x: -0.6, z: -1.45 };
        elL = elR = -0.3;
      } else if (cycle < 10.6) {
        // full palm press on the chest logo with his right mitten
        const a = clamp01((cycle - 9) / 0.55);
        const press = ease(a) * (cycle > 10.15 ? ease(clamp01((10.6 - cycle) / 0.45)) : 1);
        shR = { x: -0.4 - press * 0.55, z: -0.45 + press * 0.85 };
        elR = -0.5 - press * 1.15;
        heroY = -press * 0.06;
        const bs = 1 - press * 0.16;
        button.scale.set(bs, bs, 1);
        glow.intensity = press * 14;
        leanX = press * 0.14;
      } else {
        if (sparkT > 1 && pinnedForm < 0 && t - manualPressAt > 12 && t - ctrl.current.actionAt > 12) {
          sparkT = 0;
          formIdx = (formIdx + 1) % PALETTES.length;
          applyForm(formIdx); setFormName(FORM_LABELS[formIdx]);
          glow.intensity = 18;
        }
        const a = clamp01((cycle - 10.6) / 1.4);
        heroY = Math.sin(a * Math.PI) * 0.55;
        rotY = a * Math.PI * 2;
        shL = { x: -2.7, z: 0.85 }; shR = { x: -2.7, z: -0.85 };
        elL = elR = -0.15;
        button.scale.set(1, 1, 1);
      }
      if (cycle < 10.6) sparkT = 99;

      if (sparkT < 1) {
        sparkT += dt * 1.15;
        const pos = sparkGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkCount; i++) {
          const v = sparkVel[i];
          pos.setXYZ(i, v.x * sparkT, v.y * sparkT - sparkT * sparkT * 1.4, v.z * sparkT);
        }
        pos.needsUpdate = true;
        (sparks.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - sparkT);
      } else {
        (sparks.material as THREE.PointsMaterial).opacity = 0;
      }

      // manual controls override: action buttons + Orynez button press
      const mAge = t - ctrl.current.actionAt;
      if (ctrl.current.action && mAge < 2.6 && !still) {
        const a = mAge / 2.6, s2 = Math.sin(a * Math.PI);
        if (ctrl.current.action === 'wave') {
          shR = { x: -2.55, z: -0.4 + Math.sin(t * 9) * 0.32 }; elR = -0.3 + Math.sin(t * 9) * 0.45;
        } else if (ctrl.current.action === 'jump') {
          heroY = Math.abs(Math.sin(a * Math.PI * 2)) * 0.85;
          shL = { x: -2.6 * s2, z: 0.75 }; shR = { x: -2.6 * s2, z: -0.75 }; elL = elR = -0.2;
          hipL = -0.5 * s2; hipR = 0.4 * s2; kneeL = kneeR = 0.8 * s2;
        } else if (ctrl.current.action === 'run') {
          const run = Math.sin(t * 13);
          heroY = Math.abs(Math.sin(t * 13)) * 0.18; leanX = 0.38;
          shL = { x: run * 1.15, z: 0.22 }; shR = { x: -run * 1.15, z: -0.22 }; elL = elR = -1.25;
          hipL = run * 1.05; hipR = -run * 1.05;
          kneeL = Math.max(0, -run) * 1.4; kneeR = Math.max(0, run) * 1.4;
        } else if (ctrl.current.action === 'fly') {
          heroY = s2 * 1.35; heroX += Math.sin(a * Math.PI * 2) * 0.8; leanX = 0.52 * s2;
          shL = { x: -0.9, z: 1.8 }; shR = { x: -2.9, z: -0.3 }; elL = elR = -0.12;
          hipL = hipR = 0.55; kneeL = kneeR = 0.25;
          if (jetpack.visible) { const fl = 0.9 + Math.sin(t * 32) * 0.3; flameL.scale.set(1, fl, 1); flameR.scale.set(1, fl, 1); }
          if (cape.visible) cape.rotation.x = 0.5 * s2;
        }
      }
      const pAge = t - manualPressAt;
      if (pAge >= 0 && pAge < 1.7 && !still) {
        if (pAge < 1.0) {
          const press = ease(clamp01(pAge / 0.5));
          shR = { x: -0.4 - press * 0.55, z: -0.45 + press * 0.85 }; elR = -0.5 - press * 1.15;
          const bs = 1 - press * 0.16; button.scale.set(bs, bs, 1);
          glow.intensity = press * 14; leanX = press * 0.14;
        } else if (sparkT > 1) {
          sparkT = 0; formIdx = (formIdx + 1) % PALETTES.length; applyForm(formIdx);
          setFormName(FORM_LABELS[formIdx]); glow.intensity = 18; button.scale.set(1, 1, 1);
          heroY = 0.5; rotY += Math.PI * 2;
        }
      }
      // reacts to user cursor/touch: eyes and body follow the pointer
      const pFresh = t - ctrl.current.pointerAt < 4 && !still;
      const px = pFresh ? ctrl.current.px : 0;
      const py = pFresh ? ctrl.current.py : 0;
      eyeL.position.x = -0.28 + px * 0.07; eyeR.position.x = 0.28 + px * 0.07;
      eyeL.position.y = eyeR.position.y = 1.06 - py * 0.05;
      smile.position.x = px * 0.05;
      rotY += px * 0.38;
      leanZ += px * 0.07;
      leanX += py * 0.08;
      // bounce on tap
      const bAge = t - ctrl.current.bounceAt;
      if (bAge >= 0 && bAge < 0.9 && !still) {
        heroY += Math.abs(Math.sin((bAge / 0.9) * Math.PI * 2)) * 0.45 * (1 - bAge / 0.9);
        shL = { x: -2.4, z: 0.8 }; shR = { x: -2.4, z: -0.8 }; elL = elR = -0.2;
      }
      // blink
      const blink = (t % 3.4) > 3.28 && !still ? 0.12 : 1;
      eyeL.scale.y = eyeR.scale.y = 1.3 * blink;

      // smooth pose application
      const k = 1 - Math.pow(0.0001, dt);
      const lerp = (cur: number, target: number) => cur + (target - cur) * Math.min(1, k * 1.6);
      if (still) {
        hero.position.set(ctrl.current.x, heroY, ctrl.current.z);
        hero.rotation.y = rotY + ctrl.current.rot + pinnedRot;
        hips.rotation.x = leanX; hips.rotation.z = leanZ;
        armL.shoulder.rotation.set(shL.x, 0, shL.z); armL.elbow.rotation.x = elL;
        armR.shoulder.rotation.set(shR.x, 0, shR.z); armR.elbow.rotation.x = elR;
        legL.hip.rotation.x = hipL; legR.hip.rotation.x = hipR;
        legL.knee.rotation.x = kneeL; legR.knee.rotation.x = kneeR;
      } else {
        hero.position.x = lerp(hero.position.x, heroX + ctrl.current.x);
        hero.position.z = lerp(hero.position.z, ctrl.current.z);
        hero.position.y = lerp(hero.position.y, heroY + bob);
        hero.rotation.y = (cycle >= 7 && cycle < 9) || cycle >= 10.6
          ? rotY + ctrl.current.rot + pinnedRot
          : lerp(hero.rotation.y, rotY + ctrl.current.rot + pinnedRot);
        hips.rotation.x = lerp(hips.rotation.x, leanX);
        hips.rotation.z = lerp(hips.rotation.z, leanZ);
        armL.shoulder.rotation.x = lerp(armL.shoulder.rotation.x, shL.x);
        armL.shoulder.rotation.z = lerp(armL.shoulder.rotation.z, shL.z);
        armL.elbow.rotation.x = lerp(armL.elbow.rotation.x, elL);
        armR.shoulder.rotation.x = lerp(armR.shoulder.rotation.x, shR.x);
        armR.shoulder.rotation.z = lerp(armR.shoulder.rotation.z, shR.z);
        armR.elbow.rotation.x = lerp(armR.elbow.rotation.x, elR);
        legL.hip.rotation.x = lerp(legL.hip.rotation.x, hipL);
        legR.hip.rotation.x = lerp(legR.hip.rotation.x, hipR);
        legL.knee.rotation.x = lerp(legL.knee.rotation.x, kneeL);
        legR.knee.rotation.x = lerp(legR.knee.rotation.x, kneeR);
      }
      if (cape.visible && cycle < 7) cape.rotation.x = Math.sin(t * 3.2) * 0.1;
      antennaBall.scale.setScalar(1 + Math.sin(t * 5) * 0.1);
      // chest logo glow pulse, always lit so he can be played with anytime
      const pulse = still ? 0.85 : 0.72 + Math.sin(t * 3.2) * 0.28;
      logoMat.emissiveIntensity = 0.16 + pulse * 0.28;
      (halo.material as THREE.MeshBasicMaterial).opacity = 0.1 + pulse * 0.2;
      halo.scale.setScalar(0.92 + pulse * 0.22);
      logoRing.scale.setScalar(1 + pulse * 0.045);
      (logoRing.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.1 + pulse * 1.1;
      logoLight.intensity = 0.9 + pulse * 1.3;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      renderer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.geometry.dispose(); }
      });
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const btn: React.CSSProperties = {
    border: '1px solid #ddd6fe', background: '#fff', color: '#4c1d95', fontWeight: 700,
    borderRadius: 999, padding: '7px 14px', cursor: 'pointer', fontSize: 13,
  };
  const btnActive: React.CSSProperties = { ...btn, background: '#7c3aed', color: '#fff', borderColor: '#7c3aed' };
  return (
    <div style={{ width: '100%', maxWidth: 460, margin: '0 auto' }}>
      <div
        ref={mountRef}
        role="img"
        aria-label="Interactive Orynez 3D character. Drag to rotate or move him, press his chest Orynez button to transform."
        style={{ width: '100%', height, cursor: mode === 'rotate' ? 'grab' : 'move', touchAction: 'none' }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          ctrl.current.px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
          ctrl.current.py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
          ctrl.current.pointerAt = ctrl.current.clockT;
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
          drag.current.moved += Math.abs(dx) + Math.abs(dy);
          if (mode === 'rotate') ctrl.current.rot += dx * 0.012;
          else {
            ctrl.current.x = Math.max(-1.5, Math.min(1.5, ctrl.current.x + dx * 0.008));
            ctrl.current.z = Math.max(-0.9, Math.min(0.9, ctrl.current.z + dy * 0.006));
          }
          drag.current.x = e.clientX; drag.current.y = e.clientY;
        }}
        onPointerUp={(e) => {
          const wasDrag = (drag.current?.moved ?? 99) > 6;
          drag.current = null;
          if (!wasDrag && ctrl.current.raycast(e.clientX, e.clientY)) ctrl.current.transformReq = true;
          else if (!wasDrag) ctrl.current.bounceAt = ctrl.current.clockT;
        }}
      />
      <p style={{ textAlign: 'center', fontWeight: 800, color: '#4c1d95', margin: '2px 0 8px' }}>
        {formName} - drag to {mode} him, tap his chest logo to transform
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <button type="button" style={btnActive} onClick={() => { ctrl.current.transformReq = true; }}>
          Press Orynez Button
        </button>
        <button type="button" style={mode === 'rotate' ? btnActive : btn} onClick={() => setMode('rotate')}>Rotate</button>
        <button type="button" style={mode === 'move' ? btnActive : btn} onClick={() => setMode('move')}>Move</button>
        <button type="button" style={btn} onClick={() => doAction('wave')}>Wave</button>
        <button type="button" style={btn} onClick={() => doAction('jump')}>Jump</button>
        <button type="button" style={btn} onClick={() => doAction('run')}>Run</button>
        <button type="button" style={btn} onClick={() => doAction('fly')}>Fly</button>
        <button type="button" style={btn} onClick={() => { ctrl.current.rot = 0; ctrl.current.x = 0; ctrl.current.z = 0; }}>Reset</button>
      </div>
    </div>
  );
}
