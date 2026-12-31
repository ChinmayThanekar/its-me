import * as THREE from 'three';

function initUnifiedWorkshopWorld() {
  const canvas = document.getElementById('workshopWorldCanvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080706, 0.011);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 0, 11.2);

  // Global Workshop Lighting
  scene.add(new THREE.AmbientLight(0x989087, 0.75));
  const keyAmber = new THREE.PointLight(0xf97316, 36, 48);
  keyAmber.position.set(6, 4, 8);
  scene.add(keyAmber);

  const fillCyan = new THREE.PointLight(0x22d3ee, 22, 48);
  fillCyan.position.set(-6, -2, 7);
  scene.add(fillCyan);

  // Vertical spacing for 6 continuous stations along Y
  const STEP_Y = -22;
  const isMobile = window.innerWidth < 900;

  /* --------------------------------------------------------------------------
     AMBIENT CONTINUOUS STARFIELD / DUST COLUMN (CONNECTS ALL 6 CHAPTERS)
     -------------------------------------------------------------------------- */
  const DUST = isMobile ? 1200 : 2800;
  const dustPos = new Float32Array(DUST * 3);
  const dustCol = new Float32Array(DUST * 3);
  const cAmber = new THREE.Color(0xf97316);
  const cHot = new THREE.Color(0xfde68a);
  const cCyan = new THREE.Color(0x22d3ee);
  const cWarm = new THREE.Color(0xd6d0c4);

  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26;
    dustPos[i * 3 + 1] = 10 - Math.random() * 136;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
    const c = Math.random() < 0.52 ? cWarm : Math.random() < 0.65 ? cAmber : cCyan;
    dustCol[i * 3] = c.r;
    dustCol[i * 3 + 1] = c.g;
    dustCol[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  const dustField = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.52 })
  );
  scene.add(dustField);

  /* --------------------------------------------------------------------------
     STATION 00 (y = 0): SCULPTURAL 3D DATA MONOLITH & 55,000-POINT GPU CLOUD
     -------------------------------------------------------------------------- */
  const heroGroup = new THREE.Group();
  heroGroup.position.set(isMobile ? 0.2 : 3.35, 0, -0.4);
  scene.add(heroGroup);

  // Dark Obsidian Faceted Monolith Core
  const monolith = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.55, 0),
    new THREE.MeshStandardMaterial({
      color: 0x171412,
      emissive: 0x431407,
      emissiveIntensity: 0.5,
      metalness: 0.88,
      roughness: 0.16,
      flatShading: true,
    })
  );
  monolith.scale.set(0.85, 1.35, 0.85);
  heroGroup.add(monolith);

  // Precision amber wireframe edge cage
  const monolithEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.62, 0)),
    new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
  );
  monolithEdges.scale.set(0.85, 1.35, 0.85);
  heroGroup.add(monolithEdges);

  // Counter-rotating machined gyro rings
  const gyroA = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.018, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 })
  );
  gyroA.rotation.x = Math.PI * 0.36;
  const gyroB = new THREE.Mesh(
    new THREE.TorusGeometry(3.05, 0.014, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.52 })
  );
  gyroB.rotation.x = -Math.PI * 0.28;
  gyroB.rotation.y = Math.PI * 0.25;
  heroGroup.add(gyroA, gyroB);

  // 55,000-point High-Density GPU GLSL Particle Field
  const PCOUNT = isMobile ? 22000 : 55000;
  const pPos = new Float32Array(PCOUNT * 3);
  const pSeed = new Float32Array(PCOUNT * 3);
  const pCol = new Float32Array(PCOUNT * 3);
  const pSize = new Float32Array(PCOUNT);

  const tiltA = new THREE.Euler(Math.PI * 0.36, 0, 0);
  const tiltB = new THREE.Euler(-Math.PI * 0.28, Math.PI * 0.25, 0);
  const tmpV = new THREE.Vector3();

  for (let i = 0; i < PCOUNT; i++) {
    const frac = i / PCOUNT;
    let col;
    let sz;

    if (frac < 0.38) {
      // Dense inner aura tightly hugging the obsidian Monolith
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = 1.65 + Math.pow(Math.random(), 1.4) * 1.15;
      tmpV.set(
        rad * Math.sin(phi) * Math.cos(theta) * 0.92,
        rad * Math.sin(phi) * Math.sin(theta) * 1.32,
        rad * Math.cos(phi) * 0.92
      );
      col = Math.random() < 0.68 ? cAmber : Math.random() < 0.65 ? cHot : cCyan;
      sz = 1.0 + Math.random() * 1.45;
    } else if (frac < 0.74) {
      // Dense orbital streams tracing both gyro rings
      const onRingA = frac < 0.57;
      const angle = Math.random() * Math.PI * 2;
      const baseR = onRingA ? 2.45 : 3.05;
      const bandR = baseR + (Math.random() - 0.5) * 0.78;
      const thickness = (Math.random() - 0.5) * 0.34;
      tmpV.set(Math.cos(angle) * bandR, Math.sin(angle) * bandR, thickness);
      tmpV.applyEuler(onRingA ? tiltA : tiltB);
      col = onRingA ? (Math.random() < 0.78 ? cAmber : cHot) : (Math.random() < 0.72 ? cCyan : cHot);
      sz = 0.95 + Math.random() * 1.5;
    } else {
      // Outer high-density telemetry sphere
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = 2.6 + Math.random() * 1.95;
      tmpV.set(
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.sin(phi) * Math.sin(theta),
        rad * Math.cos(phi)
      );
      col = Math.random() < 0.62 ? cAmber : cCyan;
      sz = 0.75 + Math.random() * 1.2;
    }

    pPos[i * 3] = tmpV.x;
    pPos[i * 3 + 1] = tmpV.y;
    pPos[i * 3 + 2] = tmpV.z;

    pSeed[i * 3] = Math.random() * 6.283;
    pSeed[i * 3 + 1] = Math.random() * 6.283;
    pSeed[i * 3 + 2] = 0.45 + Math.random() * 1.25;

    pCol[i * 3] = col.r;
    pCol[i * 3 + 1] = col.g;
    pCol[i * 3 + 2] = col.b;
    pSize[i] = sz;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));
  pGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));

  const heroUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uMouseActive: { value: 0 },
    uBurst: { value: 0 },
  };

  const heroPoints = new THREE.Points(
    pGeo,
    new THREE.ShaderMaterial({
      uniforms: heroUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec3 uMouse;
        uniform float uMouseActive;
        uniform float uBurst;
        attribute vec3 aSeed;
        attribute vec3 aColor;
        attribute float aSize;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float t = uTime * 0.48;
          pos += vec3(
            sin(pos.y * 1.25 + t + aSeed.x),
            cos(pos.x * 1.25 - t + aSeed.y),
            sin(pos.z * 1.15 + t)
          ) * 0.10 * aSeed.z;

          if (uBurst > 0.001) {
            pos += normalize(pos + vec3(0.001)) * uBurst * (1.2 + aSeed.z * 1.5);
          }

          vec3 diff = pos - uMouse;
          float dist = length(diff);
          float wake = smoothstep(2.6, 0.0, dist) * uMouseActive;
          if (wake > 0.001) {
            vec3 n = diff / max(dist, 0.001);
            pos += (n * 1.3 + vec3(-n.y, n.x, 0.0) * 0.75) * wake;
          }

          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aSize * uPixelRatio * (26.0 / max(-mv.z, 1.0)) * (1.0 + wake * 0.75), 1.8, 18.0);
          vColor = mix(aColor, vec3(1.0, 0.95, 0.78), clamp(wake * 0.65 + uBurst * 0.45, 0.0, 1.0));
          vAlpha = clamp(0.52 + wake * 0.45 + uBurst * 0.3, 0.44, 0.96);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float g = exp(-d * d * 20.0);
          float core = smoothstep(0.22, 0.0, d) * 0.55;
          gl_FragColor = vec4(vColor + core * 0.4, (g + core) * vAlpha);
        }
      `,
    })
  );
  heroGroup.add(heroPoints);

  /* --------------------------------------------------------------------------
     STATION 01 (y = -22): 3D MAGNETIC FIELD LINES + ORBITAL PULSES
     -------------------------------------------------------------------------- */
  const workGroup = new THREE.Group();
  workGroup.position.set(0, STEP_Y * 1, -2.0);
  scene.add(workGroup);

  const magMats = [];
  const magPulses = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pSphere = new THREE.SphereGeometry(0.06, 8, 8);

  for (let i = 0; i < 24; i++) {
    const pts = [];
    const loopR = 3.2 + (i % 5) * 0.95;
    for (let s = 0; s <= 44; s++) {
      const a = (s / 44) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(a) * loopR, Math.cos(a) * (loopR * 0.55), Math.sin(a * 2) * 0.8));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const isCyan = i % 4 === 0;
    const baseOp = isCyan ? 0.16 : 0.22;
    const mat = new THREE.LineBasicMaterial({ color: isCyan ? 0x22d3ee : 0xf97316, transparent: true, opacity: baseOp });
    mat.userData.baseOp = baseOp;
    magMats.push(mat);

    const loop = new THREE.Group();
    loop.rotation.y = i * golden;
    loop.rotation.x = (i % 3) * 0.22;
    loop.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(50)), mat));

    if (i % 2 === 0) {
      const pm = new THREE.Mesh(pSphere, new THREE.MeshBasicMaterial({ color: isCyan ? 0x22d3ee : 0xfde68a }));
      loop.add(pm);
      magPulses.push({ mesh: pm, curve, t: Math.random(), speed: 0.002 + Math.random() * 0.0025 });
    }
    workGroup.add(loop);
  }

  /* --------------------------------------------------------------------------
     STATION 02 (y = -44): FULL-BLEED FLOATING 3D WELDED DOUBLE-HELIX
     -------------------------------------------------------------------------- */
  const helixGroup = new THREE.Group();
  helixGroup.position.set(isMobile ? 0 : 3.25, STEP_Y * 2, -0.5);
  scene.add(helixGroup);

  const strandA = [];
  const strandB = [];
  const RUNGS = 34;
  const rungMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, metalness: 0.7, roughness: 0.22 });

  for (let i = 0; i < RUNGS; i++) {
    const t = i * 0.42;
    const y = (i - RUNGS / 2) * 0.34;
    const r = 1.65;
    const pA = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
    const pB = new THREE.Vector3(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);
    strandA.push(pA);
    strandB.push(pB);

    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, r * 2, 8), rungMat);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -t;
    helixGroup.add(rung);

    const bA = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    bA.position.copy(pA);
    const bB = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    bB.position.copy(pB);
    helixGroup.add(bA, bB);
  }

  helixGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), 90, 0.055, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, metalness: 0.65, roughness: 0.2 })
    ),
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), 90, 0.055, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, metalness: 0.65, roughness: 0.2 })
    )
  );

  const weldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.98, 0.025, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.6 })
  );
  weldRing.rotation.x = Math.PI / 2;
  helixGroup.add(weldRing);

  const SPARKS = 110;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = Array.from({ length: SPARKS }, () => new THREE.Vector3((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16));
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  helixGroup.add(
    new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({ color: 0xfef08a, size: 0.09, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })
    )
  );

  /* --------------------------------------------------------------------------
     STATION 03 (y = -66): FLOATING 3D HEXAGONAL CONSTELLATION HALO
     -------------------------------------------------------------------------- */
  const stackHalo = new THREE.Group();
  stackHalo.position.set(0, STEP_Y * 3, -3.5);
  scene.add(stackHalo);

  [4.4, 5.6, 6.8].forEach((rad, idx) => {
    const hexRing = new THREE.Mesh(
      new THREE.RingGeometry(rad, rad + 0.035, 6),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? 0x22d3ee : 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.18 })
    );
    hexRing.rotation.z = idx * 0.25;
    stackHalo.add(hexRing);
  });

  /* --------------------------------------------------------------------------
     STATION 04 (y = -88): FULL-BLEED INTERACTIVE 3D WIRED LATTICE
     -------------------------------------------------------------------------- */
  const latticeGroup = new THREE.Group();
  latticeGroup.position.set(isMobile ? 0 : 2.65, STEP_Y * 4 - 0.2, 0.2);
  latticeGroup.rotation.x = 0.58;
  scene.add(latticeGroup);

  const latticeCells = [];
  const GRID = 6;
  const GAP = 0.98;
  const cellGeo = new THREE.BoxGeometry(0.8, 0.22, 0.8);
  const cellEdge = new THREE.EdgesGeometry(cellGeo);

  for (let gx = 0; gx < GRID; gx++) {
    for (let gz = 0; gz < GRID; gz++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x171412,
        emissive: 0x080706,
        metalness: 0.6,
        roughness: 0.28,
        transparent: true,
        opacity: 0.88,
      });
      const mesh = new THREE.Mesh(cellGeo, mat);
      const wire = new THREE.LineSegments(cellEdge, new THREE.LineBasicMaterial({ color: 0x57534e, transparent: true, opacity: 0.72 }));
      mesh.add(wire);

      const bx = (gx - (GRID - 1) / 2) * GAP;
      const bz = (gz - (GRID - 1) / 2) * GAP;
      mesh.position.set(bx, 0, bz);
      mesh.userData = { bx, bz, locked: false, wire, pulseBoost: 0, shatterVel: new THREE.Vector3() };
      latticeGroup.add(mesh);
      latticeCells.push(mesh);
    }
  }

  let lockedCount = 0;
  let shattered = false;
  let hoveredCell = null;
  const latticeCounterEl = document.getElementById('latticeCounter');
  const latticeResetBtn = document.getElementById('latticeResetBtn');

  function updateLatticeHud() {
    if (latticeCounterEl) {
      latticeCounterEl.textContent = shattered ? 'SHATTER PULSE · REFORMING...' : `LOCKED NODES: ${lockedCount} / 8`;
    }
  }

  function resetLattice() {
    shattered = false;
    lockedCount = 0;
    latticeCells.forEach((c) => {
      c.userData.locked = false;
      c.userData.pulseBoost = 0;
      c.material.color.setHex(0x171412);
      c.material.emissive.setHex(0x080706);
      c.userData.wire.material.color.setHex(0x57534e);
      c.rotation.set(0, 0, 0);
    });
    updateLatticeHud();
  }
  if (latticeResetBtn) latticeResetBtn.addEventListener('click', resetLattice);

  /* --------------------------------------------------------------------------
     STATION 05 (y = -110): FULL-BLEED 3D BLACK HOLE & ACCRETION DISK
     -------------------------------------------------------------------------- */
  const blackHoleGroup = new THREE.Group();
  blackHoleGroup.position.set(isMobile ? 0 : 2.6, STEP_Y * 5, -1.8);
  scene.add(blackHoleGroup);

  // Event Horizon Sphere
  const horizonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x020202 })
  );
  blackHoleGroup.add(horizonSphere);

  // Einstein Photon Ring
  const photonRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.035, 16, 96),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  blackHoleGroup.add(photonRing);

  // Swirling 3D Accretion Disk (5,500 particles)
  const DISK_N = isMobile ? 2400 : 5500;
  const dPos = new Float32Array(DISK_N * 3);
  const dCol = new Float32Array(DISK_N * 3);
  const dRad = new Float32Array(DISK_N);
  const dAng = new Float32Array(DISK_N);

  for (let i = 0; i < DISK_N; i++) {
    const r = 1.75 + Math.random() * 4.4;
    const a = Math.random() * Math.PI * 2;
    dRad[i] = r;
    dAng[i] = a;
    dPos[i * 3] = Math.cos(a) * r;
    dPos[i * 3 + 1] = (Math.random() - 0.5) * 0.28;
    dPos[i * 3 + 2] = Math.sin(a) * r;
    const c = Math.random() < 0.78 ? cAmber : cCyan;
    dCol[i * 3] = c.r;
    dCol[i * 3 + 1] = c.g;
    dCol[i * 3 + 2] = c.b;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  const diskMesh = new THREE.Points(
    dGeo,
    new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
  );
  diskMesh.rotation.x = 0.45;
  diskMesh.rotation.z = -0.18;
  blackHoleGroup.add(diskMesh);

  /* --------------------------------------------------------------------------
     UNIFIED SCROLL CAMERA + RAYCASTING (NATIVE HIDPI MSAA RENDERING)
     -------------------------------------------------------------------------- */
  let ringSpinBoost = 0;
  let overloadFlash = 0;
  let vortexWarp = 1;
  let mouseTargetActive = 0;

  const pointer = new THREE.Vector2(-9, -9);
  const raycaster = new THREE.Raycaster();
  const heroPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.4);
  const worldMouse = new THREE.Vector3(99, 99, 0);

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    mouseTargetActive = 1;
  }, { passive: true });

  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, textarea, .ring-stage, .radial-menu')) return;
    if (!hoveredCell || shattered) return;
    const cell = hoveredCell;
    if (!cell.userData.locked) {
      cell.userData.locked = true;
      lockedCount += 1;
      cell.material.color.setHex(0xf97316);
      cell.material.emissive.setHex(0x9a3412);
      cell.userData.wire.material.color.setHex(0xfde68a);

      latticeCells.forEach((other) => {
        const d = Math.hypot(other.userData.bx - cell.userData.bx, other.userData.bz - cell.userData.bz);
        if (d > 0.1 && d < 2.5) other.userData.pulseBoost = Math.max(other.userData.pulseBoost, 0.55 * (1 - d / 2.5));
      });

      window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'lock' } }));
      if (lockedCount >= 8) {
        shattered = true;
        window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'shatter' } }));
        latticeCells.forEach((c) => c.userData.shatterVel.set((Math.random() - 0.5) * 0.24, 0.14 + Math.random() * 0.22, (Math.random() - 0.5) * 0.24));
        setTimeout(resetLattice, 2400);
      }
      updateLatticeHud();
    }
  });

  window.addEventListener('workshop:igniteBurst', () => {
    heroUniforms.uBurst.value = 1.65;
  });
  window.addEventListener('workshop:ringVelocity', (e) => {
    ringSpinBoost = Math.min(3.5, Math.abs(e.detail?.velocity || 0) * 0.09);
  });
  window.addEventListener('workshop:supplyOverload', () => {
    overloadFlash = 1.0;
    ringSpinBoost = 4.2;
  });
  window.addEventListener('workshop:vortexWarp', () => {
    vortexWarp = 9.5;
  });

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const mobile = w < 900;
    heroGroup.position.x = mobile ? 0.2 : 3.35;
    helixGroup.position.x = mobile ? 0.2 : 3.25;
    latticeGroup.position.x = mobile ? 0 : 2.65;
    blackHoleGroup.position.x = mobile ? 0 : 2.6;
  }
  window.addEventListener('resize', resize);

  const sectionEls = [...document.querySelectorAll('.w-section')];
  const speedTag = document.getElementById('helixSpeedTag');
  const clock = new THREE.Clock();
  let smoothCamY = 0;

  function getScrollProgressInStations() {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return (window.scrollY / docH) * 5; // 0..5 across 6 stations
  }

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return;

    const t = clock.getElapsedTime();
    const stationProgress = getScrollProgressInStations();
    const targetCamY = stationProgress * STEP_Y;
    smoothCamY += (targetCamY - smoothCamY) * 0.085;

    // Gentle parallax camera across unified 3D void
    camera.position.y = smoothCamY;
    camera.position.x += (pointer.x * 0.45 - camera.position.x) * 0.04;
    camera.lookAt(0, smoothCamY - 0.15, 0);

    keyAmber.position.y = smoothCamY + 4;
    fillCyan.position.y = smoothCamY - 2;

    // Station 00 animation
    heroUniforms.uTime.value = t;
    heroUniforms.uBurst.value *= 0.93;
    heroUniforms.uMouseActive.value += (mouseTargetActive - heroUniforms.uMouseActive.value) * 0.08;
    monolith.rotation.y = t * 0.28;
    monolithEdges.rotation.y = t * 0.28;
    monolith.position.y = Math.sin(t * 1.1) * 0.14;
    monolithEdges.position.y = monolith.position.y;
    gyroA.rotation.z = t * 0.25;
    gyroB.rotation.z = -t * 0.19;
    heroPoints.rotation.y = t * 0.1;

    if (stationProgress < 0.85) {
      raycaster.setFromCamera(pointer, camera);
      raycaster.ray.intersectPlane(heroPlane, worldMouse);
      const localM = worldMouse.clone();
      heroPoints.worldToLocal(localM);
      heroUniforms.uMouse.value.lerp(localM, 0.16);
    }

    // Station 01 Magnetic Field
    ringSpinBoost *= 0.94;
    overloadFlash *= 0.9;
    workGroup.rotation.y += 0.0025 + ringSpinBoost * 0.022;
    magPulses.forEach((p) => {
      p.t = (p.t + p.speed * (1 + ringSpinBoost * 2.5)) % 1;
      p.curve.getPointAt(p.t, p.mesh.position);
    });
    if (overloadFlash > 0.02) {
      magMats.forEach((m) => { m.opacity = Math.min(0.95, m.userData.baseOp + overloadFlash * 0.65); });
    }

    // Station 02 Welded Helix
    const scrollVel = Math.min(3.5, Math.abs(window.__workshopScrollVel || 0) * 0.06);
    helixGroup.rotation.y = t * 0.3 + window.scrollY * 0.0028;
    const torchY = Math.sin(t * 2.0) * 2.4;
    weldRing.position.y = torchY;
    weldRing.material.opacity = 0.35 + Math.min(0.65, scrollVel * 0.35);
    if (speedTag) speedTag.textContent = scrollVel > 0.15 ? `ARC: WELDING (${(scrollVel * 160).toFixed(0)}W)` : 'ARC: STANDBY';

    const sArr = sparkGeo.attributes.position.array;
    for (let i = 0; i < SPARKS; i++) {
      const idx = i * 3;
      sArr[idx] += sparkVel[i].x * (0.4 + scrollVel * 1.8);
      sArr[idx + 1] += sparkVel[i].y * (0.4 + scrollVel * 1.8) - 0.015;
      sArr[idx + 2] += sparkVel[i].z * (0.4 + scrollVel * 1.8);
      if (Math.abs(sArr[idx]) > 2.6 || Math.abs(sArr[idx + 1]) > 3.6) {
        sArr[idx] = Math.cos(t * 3.4 + i) * 1.65;
        sArr[idx + 1] = torchY;
        sArr[idx + 2] = Math.sin(t * 3.4 + i) * 1.65;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;

    // Station 03 Stack Halo
    stackHalo.rotation.z = t * 0.08;

    // Station 04 Interactive Wired Lattice
    latticeGroup.rotation.y = Math.sin(t * 0.25) * 0.22;
    if (stationProgress > 3.2 && stationProgress < 4.7) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(latticeCells, false);
      hoveredCell = hits.length > 0 ? hits[0].object : null;
    } else {
      hoveredCell = null;
    }

    latticeCells.forEach((c) => {
      if (shattered) {
        c.position.add(c.userData.shatterVel);
        c.userData.shatterVel.y -= 0.008;
        c.rotation.x += 0.06;
        c.rotation.z += 0.05;
      } else {
        c.userData.pulseBoost *= 0.9;
        const wave = Math.sin(t * 1.4 + c.userData.bx * 0.7 + c.userData.bz * 0.7) * 0.08;
        const targetY = (c.userData.locked ? 0.65 : c === hoveredCell ? 0.44 : wave) + c.userData.pulseBoost;
        c.position.x += (c.userData.bx - c.position.x) * 0.12;
        c.position.z += (c.userData.bz - c.position.z) * 0.12;
        c.position.y += (targetY - c.position.y) * 0.14;
      }
    });

    // Station 05 Black Hole & Accretion Disk
    vortexWarp += (1 - vortexWarp) * 0.035;
    photonRing.lookAt(camera.position);
    const dArr = dGeo.attributes.position.array;
    for (let i = 0; i < DISK_N; i++) {
      dAng[i] += (0.011 / (dRad[i] * 0.42)) * vortexWarp;
      dArr[i * 3] = Math.cos(dAng[i]) * dRad[i];
      dArr[i * 3 + 2] = Math.sin(dAng[i]) * dRad[i];
    }
    dGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();
}

initUnifiedWorkshopWorld();
