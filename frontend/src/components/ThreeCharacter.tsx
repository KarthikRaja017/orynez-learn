'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/* Real Three.js 3D Orynez character for the Learn promo section.
   Built from geometry with joints: he rotates 360, waves, teaches with
   a book, runs, jumps, presses his chest logo with his full palm and
   transforms. Real directional-light shadows on a ground plane. */

const FORMS = [
  { name: 'base', body: 0x7c3aed, limb: 0x5b21b6, accent: 0xf97316, belly: 0xede9fe },
  { name: 'web', body: 0xdc2626, limb: 0x1d4ed8, accent: 0xffffff, belly: 0x1e40af },
  { name: 'astronaut', body: 0xf8fafc, limb: 0xe2e8f0, accent: 0xf97316, belly: 0x7c3aed },
  { name: 'ninja', body: 0x1e293b, limb: 0x0f172a, accent: 0xef4444, belly: 0x334155 },
  { name: 'cape', body: 0x2563eb, limb: 0x1e3a8a, accent: 0xef4444, belly: 0xfacc15 },
];

export default function ThreeCharacter({ height = 480 }: { height?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'rotate' | 'move'>('rotate');
  const [formName, setFormName] = useState('Orynez Bot');
  const ctrl = useRef({
    rot: 0, x: 0, z: 0, action: '', actionAt: -99, clockT: 0,
    transformReq: false, raycast: (_x: number, _y: number): boolean => false,
  });
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const FORM_LABELS = ['Orynez Bot', 'Web-Slinger', 'Astronaut', 'Ninja', 'Cape Hero'];
  const doAction = (a: string) => { ctrl.current.action = a; ctrl.current.actionAt = ctrl.current.clockT; };


  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 2.1, 8.2);
    camera.lookAt(0, 1.55, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xc4b5fd, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 2.6);
    sun.position.set(3.5, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -4; sun.shadow.camera.right = 4;
    sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -2;
    sun.shadow.radius = 6; sun.shadow.bias = -0.0004;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xa78bfa, 1.1);
    rim.position.set(-4, 3, -3);
    scene.add(rim);
    const glow = new THREE.PointLight(0x8b5cf6, 0, 6);
    glow.position.set(0, 1.8, 1.2);
    scene.add(glow);

    // Ground: shadow catcher + soft disc he stands on
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.28 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 48),
      new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.9 }),
    );
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.005;
    disc.receiveShadow = true;
    scene.add(disc);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.68, 48),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5 }),
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.008;
    ring.receiveShadow = true;
    scene.add(ring);

    const mat = (color: number, rough = 0.35, metal = 0.08) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const bodyMat = mat(FORMS[0].body, 0.28, 0.15);
    const limbMat = mat(FORMS[0].limb, 0.35, 0.1);
    const accentMat = mat(FORMS[0].accent, 0.4);
    const bellyMat = mat(FORMS[0].belly, 0.5);
    const darkMat = mat(0x111827, 0.25, 0.2);
    const whiteMat = mat(0xffffff, 0.4);

    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      return o;
    };

    const hero = new THREE.Group();
    scene.add(hero);
    const hips = new THREE.Group();
    hips.position.y = 1.02;
    hero.add(hips);

    // Body: rounded capsule torso + belly
    const torso = mesh(new THREE.CapsuleGeometry(0.62, 0.55, 12, 32), bodyMat, 0, 0.62, 0);
    torso.scale.set(1, 1, 0.88);
    hips.add(torso);
    const belly = mesh(new THREE.SphereGeometry(0.5, 32, 24), bellyMat, 0, 0.32, 0.3);
    belly.scale.set(0.72, 0.82, 0.42);
    hips.add(belly);

    // Chest logo button: white disc + real Orynez mark texture + glow ring
    const button = new THREE.Group();
    button.position.set(0, 0.88, 0.56);
    hips.add(button);
    const btnBase = mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.1, 40), whiteMat);
    btnBase.rotation.x = Math.PI / 2;
    button.add(btnBase);
    const btnRing = mesh(new THREE.TorusGeometry(0.27, 0.035, 14, 44),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3, emissive: 0xf97316, emissiveIntensity: 0.35 }));
    btnRing.position.z = 0.05;
    button.add(btnRing);
    new THREE.TextureLoader().load('/site/logo-icon.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const logo = new THREE.Mesh(
        new THREE.CircleGeometry(0.23, 40),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.35 }),
      );
      logo.position.z = 0.056;
      button.add(logo);
    });

    // Head with visor face, eyes, antenna
    const headG = new THREE.Group();
    headG.position.y = 1.62;
    hips.add(headG);
    const head = mesh(new THREE.SphereGeometry(0.56, 40, 32), bodyMat, 0, 0.18, 0);
    head.scale.set(1, 0.94, 0.94);
    headG.add(head);
    const visor = mesh(new THREE.SphereGeometry(0.47, 36, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.12, metalness: 0.35 }), 0, 0.16, 0.16);
    visor.scale.set(0.92, 0.72, 0.72);
    headG.add(visor);
    const eyeGeo = new THREE.SphereGeometry(0.075, 20, 16);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x67e8f9, emissiveIntensity: 1.6 });
    const eyeL = mesh(eyeGeo, eyeMat, -0.17, 0.22, 0.52);
    const eyeR = mesh(eyeGeo, eyeMat, 0.17, 0.22, 0.52);
    eyeL.scale.set(1, 1.35, 0.5); eyeR.scale.copy(eyeL.scale);
    headG.add(eyeL, eyeR);
    const smile = mesh(new THREE.TorusGeometry(0.13, 0.028, 10, 24, Math.PI), eyeMat, 0, 0.02, 0.52);
    smile.rotation.z = Math.PI;
    headG.add(smile);
    const antenna = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 12), limbMat, 0, 0.82, 0);
    const antennaBall = mesh(new THREE.SphereGeometry(0.09, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.9 }), 0, 1.02, 0);
    headG.add(antenna, antennaBall);
    const earGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24);
    const earL = mesh(earGeo, accentMat, -0.56, 0.18, 0); earL.rotation.z = Math.PI / 2;
    const earR = mesh(earGeo, accentMat, 0.56, 0.18, 0); earR.rotation.z = Math.PI / 2;
    headG.add(earL, earR);

    // Arms with shoulder + elbow joints, flat palm hands
    function makeArm(side: 1 | -1) {
      const shoulder = new THREE.Group();
      shoulder.position.set(0.62 * side, 1.08, 0);
      hips.add(shoulder);
      shoulder.add(mesh(new THREE.SphereGeometry(0.2, 24, 18), accentMat));
      const upper = mesh(new THREE.CapsuleGeometry(0.15, 0.34, 8, 20), limbMat, 0, -0.3, 0);
      shoulder.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.58;
      shoulder.add(elbow);
      elbow.add(mesh(new THREE.SphereGeometry(0.14, 20, 16), accentMat));
      elbow.add(mesh(new THREE.CapsuleGeometry(0.13, 0.3, 8, 20), limbMat, 0, -0.26, 0));
      const hand = mesh(new THREE.SphereGeometry(0.19, 24, 18), whiteMat, 0, -0.56, 0);
      hand.scale.set(1, 1.15, 0.45); // flat palm
      elbow.add(hand);
      // fingers hint
      for (let i = -1; i <= 1; i++) {
        const f = mesh(new THREE.CapsuleGeometry(0.045, 0.1, 6, 12), whiteMat, i * 0.11, -0.78, 0);
        elbow.add(f);
      }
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
    book.position.set(-0.05, -0.7, 0.22);
    book.rotation.set(-0.25, 0.35, 0.1);
    armL.elbow.add(book);

    // Legs with hip + knee joints and shoes
    function makeLeg(side: 1 | -1) {
      const hip = new THREE.Group();
      hip.position.set(0.3 * side, 0.05, 0);
      hips.add(hip);
      hip.add(mesh(new THREE.CapsuleGeometry(0.18, 0.3, 8, 20), limbMat, 0, -0.28, 0));
      const knee = new THREE.Group();
      knee.position.y = -0.55;
      hip.add(knee);
      knee.add(mesh(new THREE.CapsuleGeometry(0.15, 0.26, 8, 20), limbMat, 0, -0.24, 0));
      const shoe = mesh(new THREE.SphereGeometry(0.22, 24, 18), accentMat, 0, -0.5, 0.09);
      shoe.scale.set(0.95, 0.55, 1.45);
      knee.add(shoe);
      return { hip, knee };
    }
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    // Costume geometry, toggled per form
    const helmet = mesh(new THREE.SphereGeometry(0.72, 40, 32),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, clearcoat: 1 }), 0, 0.2, 0);
    helmet.castShadow = false;
    headG.add(helmet);
    const jetpack = new THREE.Group();
    jetpack.position.set(0, 0.72, -0.62);
    hips.add(jetpack);
    const tankGeo = new THREE.CapsuleGeometry(0.17, 0.5, 8, 20);
    jetpack.add(mesh(tankGeo, whiteMat, -0.24, 0, 0), mesh(tankGeo, whiteMat, 0.24, 0, 0));
    jetpack.add(mesh(new THREE.BoxGeometry(0.62, 0.5, 0.18), mat(0x94a3b8, 0.4, 0.4), 0, 0.05, 0.1));
    const flameMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.2, transparent: true, opacity: 0.9 });
    const flameL = mesh(new THREE.ConeGeometry(0.14, 0.55, 20), flameMat, -0.24, -0.68, 0);
    const flameR = mesh(new THREE.ConeGeometry(0.14, 0.55, 20), flameMat, 0.24, -0.68, 0);
    flameL.rotation.x = Math.PI; flameR.rotation.x = Math.PI;
    flameL.castShadow = flameR.castShadow = false;
    jetpack.add(flameL, flameR);

    const headband = new THREE.Group();
    headband.position.y = 0.42;
    headG.add(headband);
    const band = mesh(new THREE.TorusGeometry(0.54, 0.09, 14, 40), mat(0xef4444, 0.55));
    band.rotation.x = Math.PI / 2 - 0.18;
    headband.add(band);
    const tailGeo = new THREE.BoxGeometry(0.13, 0.55, 0.03);
    const tailL = mesh(tailGeo, mat(0xef4444, 0.55), -0.18, -0.3, -0.52);
    const tailR = mesh(tailGeo, mat(0xdc2626, 0.55), 0.05, -0.34, -0.54);
    headband.add(tailL, tailR);

    // Cape: shaped plane behind body
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.55, 0); capeShape.lineTo(0.55, 0);
    capeShape.quadraticCurveTo(0.85, -1.1, 0.55, -1.75);
    capeShape.quadraticCurveTo(0, -1.95, -0.55, -1.75);
    capeShape.quadraticCurveTo(-0.85, -1.1, -0.55, 0);
    const cape = mesh(new THREE.ShapeGeometry(capeShape, 20),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6, side: THREE.DoubleSide }), 0, 1.25, -0.5);
    hips.add(cape);

    // Web line from right hand upward
    const webMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.95 });
    const webGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1.6, 5.2, 0)]);
    const web = new THREE.Line(webGeo, webMat);
    web.visible = false;
    scene.add(web);

    // Spark burst particles for transform
    const sparkCount = 90;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel: THREE.Vector3[] = [];
    for (let i = 0; i < sparkCount; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), s = 1.6 + Math.random() * 2.2;
      sparkVel.push(new THREE.Vector3(Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s));
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.07, transparent: true, opacity: 0 }));
    sparks.position.y = 1.9;
    scene.add(sparks);

    function applyForm(idx: number) {
      const f = FORMS[idx];
      bodyMat.color.setHex(f.body);
      limbMat.color.setHex(f.limb);
      accentMat.color.setHex(f.accent);
      bellyMat.color.setHex(f.belly);
      helmet.visible = f.name === 'astronaut';
      jetpack.visible = f.name === 'astronaut';
      headband.visible = f.name === 'ninja';
      cape.visible = f.name === 'cape';
      antenna.visible = antennaBall.visible = f.name === 'base';
      book.visible = f.name !== 'web';
    }
    applyForm(0);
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
    let formIdx = 0;
    let sparkT = 99;
    let manualPressAt = -99;
    const ease = (t: number) => t * t * (3 - 2 * t);
    const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) { clock.getDelta(); return; }
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      ctrl.current.clockT = t;
      if (ctrl.current.transformReq) { ctrl.current.transformReq = false; manualPressAt = t; }
      if (reduced) { renderer.render(scene, camera); return; }

      // 12s cycle per form: teach/wave, action, 360 rotate, palm press, transform
      const cycle = t % 12;
      const idx = Math.floor(t / 12) % FORMS.length;
      if (idx !== formIdx && cycle > 0.05) { /* form changes at press end below */ }
      const form = FORMS[formIdx];

      // defaults, eased each frame by direct pose computation
      let heroY = 0, heroX = 0, rotY = Math.sin(t * 0.7) * 0.22;
      let leanX = 0, leanZ = Math.sin(t * 1.6) * 0.03;
      const bob = Math.sin(t * 2.4) * 0.035;
      // teaching pose: left arm holds book up, right arm points/waves
      let shL = { x: -0.3, z: 0.42 }, elL = -0.5;
      let shR = { x: -0.4, z: -0.5 }, elR = -0.5;
      let hipL = 0.06, hipR = -0.06, kneeL = 0.08, kneeR = 0.08;
      web.visible = false;
      glow.intensity = Math.max(0, glow.intensity - dt * 6);

      if (cycle < 3.6) {
        // wave + teach: right hand waves, head nods, book presented
        const w = Math.sin(t * 7) * 0.45;
        shR = { x: -2.5, z: -0.45 + w * 0.4 };
        elR = -0.25 + w;
        headG.rotation.z = Math.sin(t * 2.2) * 0.07;
        headG.rotation.x = Math.sin(t * 1.8) * 0.06;
      } else if (cycle < 7) {
        // action per form
        const a = (cycle - 3.6) / 3.4;
        const s = Math.sin(a * Math.PI);
        if (form.name === 'base') {
          heroY = Math.abs(Math.sin(a * Math.PI * 3)) * 0.5; // jumps
          shL = { x: -2.6 * s, z: 0.8 }; shR = { x: -2.6 * s, z: -0.8 };
          elL = elR = -0.2;
          hipL = -0.5 * s; hipR = 0.4 * s; kneeL = kneeR = 0.7 * s;
        } else if (form.name === 'web') {
          heroY = s * 1.15; heroX = Math.sin(a * Math.PI * 2) * 0.85;
          leanZ = Math.cos(a * Math.PI * 2) * 0.35;
          shR = { x: -3.0, z: -0.2 }; elR = -0.1;
          shL = { x: 0.7, z: 0.9 }; elL = -0.6;
          hipL = -0.7; kneeL = 1.1; hipR = 0.5; kneeR = 0.4;
          web.visible = true;
          const handPos = new THREE.Vector3();
          armR.hand.getWorldPosition(handPos);
          const pts = [handPos, new THREE.Vector3(2.1, 5.4, -0.4)];
          webGeo.setFromPoints(pts);
        } else if (form.name === 'astronaut') {
          heroY = 0.55 + Math.sin(a * Math.PI * 4) * 0.22;
          heroX = Math.sin(a * Math.PI * 2) * 0.7;
          leanX = 0.35 * s;
          shL = { x: -1.8, z: 1.0 }; shR = { x: -1.8, z: -1.0 };
          elL = elR = -0.35;
          hipL = 0.45; hipR = 0.45; kneeL = kneeR = 0.55;
          const fl = 0.85 + Math.sin(t * 32) * 0.3;
          flameL.scale.set(1, fl, 1); flameR.scale.set(1, 1.7 - fl * 0.8, 1);
        } else if (form.name === 'ninja') {
          const run = Math.sin(t * 13);
          heroX = Math.sin(a * Math.PI * 2) * 1.05;
          heroY = Math.abs(Math.sin(t * 13)) * 0.16 + (a > 0.72 ? Math.sin((a - 0.72) / 0.28 * Math.PI) * 0.85 : 0);
          rotY = Math.cos(a * Math.PI * 2) > 0 ? 1.25 : -1.25;
          leanX = 0.42;
          shL = { x: run * 1.15, z: 0.25 }; shR = { x: -run * 1.15, z: -0.25 };
          elL = elR = -1.25;
          hipL = run * 1.05; hipR = -run * 1.05;
          kneeL = Math.max(0, -run) * 1.4; kneeR = Math.max(0, run) * 1.4;
          tailL.rotation.x = tailR.rotation.x = 0.9 + Math.sin(t * 11) * 0.25;
        } else {
          // cape hero flies in an arc, arms out
          heroY = s * 1.25; heroX = Math.sin(a * Math.PI * 2) * 0.9;
          leanX = 0.55 * s; leanZ = Math.cos(a * Math.PI * 2) * 0.3;
          shL = { x: -0.9, z: 1.85 }; shR = { x: -2.9, z: -0.35 };
          elL = elR = -0.12;
          hipL = hipR = 0.55; kneeL = kneeR = 0.25;
          cape.rotation.x = 0.55 * s + Math.sin(t * 9) * 0.08;
        }
      } else if (cycle < 9) {
        // rotate himself full 360 to show he is real 3D
        const a = ease(clamp01((cycle - 7) / 2));
        rotY = a * Math.PI * 2;
        heroY = Math.sin(a * Math.PI) * 0.35;
        shL = { x: -0.6, z: 1.5 }; shR = { x: -0.6, z: -1.5 };
        elL = elR = -0.3;
      } else if (cycle < 10.6) {
        // full palm press on chest logo button with right hand
        const a = clamp01((cycle - 9) / 0.55);
        const press = ease(a) * (cycle > 10.15 ? ease(clamp01((10.6 - cycle) / 0.45)) : 1);
        shR = { x: -0.4 - press * 0.75, z: -0.5 + press * 0.62 };
        elR = -0.5 - press * 1.65;
        heroY = -press * 0.07;
        const bs = 1 - press * 0.14;
        button.scale.set(bs, bs, 1);
        (btnRing.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + press * 2.4;
        glow.intensity = press * 14;
        headG.rotation.x = press * 0.22;
      } else {
        // transform burst at cycle end, then next form
        if (sparkT > 1) {
          sparkT = 0;
          formIdx = (formIdx + 1) % FORMS.length;
          applyForm(formIdx); setFormName(FORM_LABELS[formIdx]);
          glow.intensity = 18;
        }
        const a = clamp01((cycle - 10.6) / 1.4);
        heroY = Math.sin(a * Math.PI) * 0.55;
        rotY = a * Math.PI * 2;
        shL = { x: -2.7, z: 0.9 }; shR = { x: -2.7, z: -0.9 };
        elL = elR = -0.15;
        button.scale.set(1, 1, 1);
      }
      if (cycle < 10.6) sparkT = 99;

      // sparks update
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
      if (ctrl.current.action && mAge < 2.6) {
        const a = mAge / 2.6, s2 = Math.sin(a * Math.PI);
        if (ctrl.current.action === 'wave') {
          shR = { x: -2.5, z: -0.45 + Math.sin(t * 9) * 0.35 }; elR = -0.25 + Math.sin(t * 9) * 0.45;
        } else if (ctrl.current.action === 'jump') {
          heroY = Math.abs(Math.sin(a * Math.PI * 2)) * 0.85;
          shL = { x: -2.6 * s2, z: 0.8 }; shR = { x: -2.6 * s2, z: -0.8 }; elL = elR = -0.2;
          hipL = -0.5 * s2; hipR = 0.4 * s2; kneeL = kneeR = 0.8 * s2;
        } else if (ctrl.current.action === 'run') {
          const run = Math.sin(t * 13);
          heroY = Math.abs(Math.sin(t * 13)) * 0.18; leanX = 0.4;
          shL = { x: run * 1.15, z: 0.25 }; shR = { x: -run * 1.15, z: -0.25 }; elL = elR = -1.25;
          hipL = run * 1.05; hipR = -run * 1.05;
          kneeL = Math.max(0, -run) * 1.4; kneeR = Math.max(0, run) * 1.4;
        } else if (ctrl.current.action === 'fly') {
          heroY = s2 * 1.35; heroX += Math.sin(a * Math.PI * 2) * 0.8; leanX = 0.55 * s2;
          shL = { x: -0.9, z: 1.85 }; shR = { x: -2.9, z: -0.35 }; elL = elR = -0.12;
          hipL = hipR = 0.55; kneeL = kneeR = 0.25;
          if (jetpack.visible) { const fl = 0.9 + Math.sin(t * 32) * 0.3; flameL.scale.set(1, fl, 1); flameR.scale.set(1, fl, 1); }
        }
      }
      const pAge = t - manualPressAt;
      if (pAge >= 0 && pAge < 1.7) {
        if (pAge < 1.0) {
          const press = ease(clamp01(pAge / 0.5));
          shR = { x: -0.4 - press * 0.75, z: -0.5 + press * 0.62 }; elR = -0.5 - press * 1.65;
          const bs = 1 - press * 0.14; button.scale.set(bs, bs, 1);
          (btnRing.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + press * 2.4;
          glow.intensity = press * 14; headG.rotation.x = press * 0.22;
        } else if (sparkT > 1) {
          sparkT = 0; formIdx = (formIdx + 1) % FORMS.length; applyForm(formIdx);
          setFormName(FORM_LABELS[formIdx]); glow.intensity = 18; button.scale.set(1, 1, 1);
          heroY = 0.5; rotY += Math.PI * 2;
        }
      }
      // blink
      const blink = (t % 3.4) > 3.28 ? 0.12 : 1;
      eyeL.scale.y = eyeR.scale.y = 1.35 * blink;

      // smooth pose application
      const k = 1 - Math.pow(0.0001, dt); // frame-rate independent smoothing
      const lerp = (cur: number, target: number) => cur + (target - cur) * Math.min(1, k * 1.6);
      hero.position.x = lerp(hero.position.x, heroX + ctrl.current.x);
      hero.position.z = lerp(hero.position.z, ctrl.current.z);
      hero.position.y = lerp(hero.position.y, heroY + bob);
      hero.rotation.y = cycle >= 7 && cycle < 9 || cycle >= 10.6 ? rotY + ctrl.current.rot : lerp(hero.rotation.y, rotY + ctrl.current.rot);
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
      if (cape.visible && cycle < 7) cape.rotation.x = Math.sin(t * 3.2) * 0.12;
      antennaBall.scale.setScalar(1 + Math.sin(t * 5) * 0.12);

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
