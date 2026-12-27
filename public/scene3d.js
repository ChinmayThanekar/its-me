import * as THREE from '/vendor/three/three.module.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. HERO AMBIENT 3D CONSTELLATION & LAKEHOUSE CORE
   ============================================================================ */
function initHero3D() {
  const canvas = document.getElementById('heroCanvas3D');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 9.5);

  // Lights
  scene.add(new THREE.AmbientLight(0x94a3b8, 0.9));
  const cyanLight = new THREE.PointLight(0x22d3ee, 28, 30);
  cyanLight.position.set(5, 4, 6);
  scene.add(cyanLight);

  const amberLight = new THREE.PointLight(0xf59e0b, 18, 25);
  amberLight.position.set(-6, -3, 5);
  scene.add(amberLight);

  // Floating Lakehouse Core Group (subtle backdrop sculpture)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(2.8, 0.15, -1.5);
  scene.add(coreGroup);

  const innerGeo = new THREE.OctahedronGeometry(1.15, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    emissive: 0x083344,
    metalness: 0.75,
    roughness: 0.2,
    flatShading: true,
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  coreGroup.add(innerCore);

  const wireGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const outerCage = new THREE.Mesh(wireGeo, wireMat);
  coreGroup.add(outerCage);

  // Gyroscopic data rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.018, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.38 })
  );
  ring1.rotation.x = Math.PI * 0.38;
  coreGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.014, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.26 })
  );
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.y = Math.PI * 0.25;
  coreGroup.add(ring2);

  // 3D Starfield / Telemetry Particles
  const particleCount = 300;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cCyan = new THREE.Color(0x22d3ee);
  const cAmber = new THREE.Color(0xf59e0b);
  const cSlate = new THREE.Color(0x94a3b8);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;

    const pick = Math.random();
    const col = pick < 0.55 ? cCyan : pick < 0.78 ? cSlate : cAmber;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  let targetMX = 0;
  let targetMY = 0;
  let curMX = 0;
  let curMY = 0;

  window.addEventListener('pointermove', (e) => {
    targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMY = -(e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || 560;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    coreGroup.position.x = w < 900 ? 0.2 : 3.0;
  }

  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let isVisible = true;
  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
  });

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    curMX += (targetMX - curMX) * 0.04;
    curMY += (targetMY - curMY) * 0.04;

    if (!prefersReducedMotion) {
      innerCore.rotation.y = t * 0.35;
      innerCore.rotation.x = Math.sin(t * 0.25) * 0.3;
      outerCage.rotation.y = -t * 0.14;
      outerCage.rotation.z = t * 0.08;
      ring1.rotation.z = t * 0.22;
      ring2.rotation.z = -t * 0.16;
      stars.rotation.y = t * 0.018;
    }

    camera.position.x = curMX * 0.65;
    camera.position.y = curMY * 0.42;
    camera.lookAt(0.5, 0, -1.5);

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   2. INTERACTIVE 3D LAKEHOUSE ARCHITECTURE VIEWPORT
   ============================================================================ */
function initLakehouse3D() {
  const canvas = document.getElementById('lakehouseCanvas3D');
  const wrap = document.getElementById('viewport3DWrap');
  const hoverLabel = document.getElementById('canvas3DHoverLabel');
  const btnOverview = document.getElementById('btn3DOverview');
  const btnOrbit = document.getElementById('btn3DAutoOrbit');
  const btnSpeed = document.getElementById('btn3DFlowBoost');

  if (!canvas || !wrap) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    wrap.classList.add('webgl-fallback');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b12, 0.032);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);

  // Lighting
  scene.add(new THREE.AmbientLight(0xbcd3e8, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(6, 10, 8);
  scene.add(keyLight);

  const cyanFill = new THREE.PointLight(0x22d3ee, 24, 24);
  cyanFill.position.set(-5, 3, 4);
  scene.add(cyanFill);

  const amberFill = new THREE.PointLight(0xf59e0b, 20, 24);
  amberFill.position.set(6, 2.5, 4);
  scene.add(amberFill);

  // Subtle holographic floor grid
  const grid = new THREE.GridHelper(22, 22, 0x22d3ee, 0x1e293b);
  grid.position.y = -1.65;
  grid.material.transparent = true;
  grid.material.opacity = 0.24;
  scene.add(grid);

  // 4 Interactive 3D Lakehouse Stages
  const STAGE_DEFS = [
    {
      key: 'ingestion',
      label: '01 · Ingestion & Hydration (40× JDBC)',
      color: 0x22d3ee,
      pos: new THREE.Vector3(-4.8, 0.15, 0.4),
    },
    {
      key: 'lakehouse',
      label: '02 · Lakehouse & Compute (27 Apps · Delta Lake)',
      color: 0x38bdf8,
      pos: new THREE.Vector3(-1.6, 0.45, -0.5),
    },
    {
      key: 'governance',
      label: '03 · Governance & Ops (GxP · Airflow · IaC)',
      color: 0x10b981,
      pos: new THREE.Vector3(1.6, 0.45, -0.5),
    },
    {
      key: 'warehouse',
      label: '04 · Warehouse & Analytics (30–50% Faster SQL)',
      color: 0xf59e0b,
      pos: new THREE.Vector3(4.8, 0.15, 0.4),
    },
  ];

  const stageObjects = {};
  const pickTargets = [];

  function createStageSculpture(def) {
    const group = new THREE.Group();
    group.position.copy(def.pos);
    group.userData.stageKey = def.key;

    const accentMat = new THREE.MeshStandardMaterial({
      color: def.color,
      emissive: def.color,
      emissiveIntensity: 0.28,
      metalness: 0.65,
      roughness: 0.22,
      flatShading: true,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: def.color,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });

    const spinner = new THREE.Group();
    group.add(spinner);

    if (def.key === 'ingestion') {
      // Parallel partitioned JDBC shard ring (8 shards)
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 6), accentMat);
      spinner.add(core);
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.14), accentMat);
        shard.position.set(Math.cos(angle) * 0.85, Math.sin(angle * 2) * 0.12, Math.sin(angle) * 0.85);
        spinner.add(shard);
      }
    } else if (def.key === 'lakehouse') {
      // Delta Lake stacked crystal prism + Spark orbital rings
      const topPrism = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.85, 4), accentMat);
      topPrism.position.y = 0.42;
      const botPrism = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.85, 4), accentMat);
      botPrism.rotation.x = Math.PI;
      botPrism.position.y = -0.42;
      spinner.add(topPrism, botPrism);

      const orbitA = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.028, 12, 64), wireMat);
      orbitA.rotation.x = Math.PI * 0.35;
      const orbitB = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.02, 12, 64), wireMat);
      orbitB.rotation.y = Math.PI * 0.4;
      orbitB.rotation.x = -Math.PI * 0.25;
      spinner.add(orbitA, orbitB);
    } else if (def.key === 'governance') {
      // Shielded GxP icosahedron + geodesic security cage
      const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), accentMat);
      const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 1), wireMat);
      spinner.add(inner, shield);
    } else {
      // Tuned Warehouse analytics monolith cluster
      const heights = [0.55, 0.95, 1.32, 0.78];
      const offsets = [
        [-0.36, -0.32],
        [0.36, -0.32],
        [-0.36, 0.32],
        [0.36, 0.32],
      ];
      heights.forEach((h, idx) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, 0.46), accentMat);
        bar.position.set(offsets[idx][0], h / 2 - 0.55, offsets[idx][1]);
        spinner.add(bar);
      });
    }

    // Glowing base selection ring
    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.24, 48),
      new THREE.MeshBasicMaterial({
        color: def.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
      })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = -1.15;
    group.add(baseRing);

    // Invisible larger hit sphere for effortless raycast picking
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.userData.stageKey = def.key;
    hitSphere.userData.label = def.label;
    group.add(hitSphere);
    pickTargets.push(hitSphere);

    scene.add(group);
    stageObjects[def.key] = { group, spinner, baseRing, accentMat, def };
  }

  STAGE_DEFS.forEach(createStageSculpture);

  // Curved 3D Pipeline Tubes & Streaming Data Packets
  const curves = [];
  for (let i = 0; i < STAGE_DEFS.length - 1; i++) {
    const start = STAGE_DEFS[i].pos;
    const end = STAGE_DEFS[i + 1].pos;
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 0.55;
    mid.z += i === 1 ? -0.45 : 0.25;

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    curves.push(curve);

    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.035, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.3,
    });
    scene.add(new THREE.Mesh(tubeGeo, tubeMat));
  }

  const packets = [];
  const packetGeo = new THREE.SphereGeometry(0.085, 10, 10);
  curves.forEach((curve, curveIdx) => {
    const color = curveIdx === 2 ? 0xf59e0b : curveIdx === 1 ? 0x10b981 : 0x22d3ee;
    const packetMat = new THREE.MeshBasicMaterial({ color });
    for (let j = 0; j < 14; j++) {
      const mesh = new THREE.Mesh(packetGeo, packetMat);
      scene.add(mesh);
      packets.push({ mesh, curve, offset: j / 14 });
    }
  });

  // Camera orbit + fly-to state
  let activeStage = 'ingestion';
  let autoOrbit = !prefersReducedMotion;
  let flowBoost = 1;

  // Spherical coordinates around target
  const camTarget = new THREE.Vector3(0, 0.15, 0);
  const desiredTarget = new THREE.Vector3(0, 0.15, 0);
  let yaw = 0;
  let desiredYaw = 0;
  let pitch = 0.24;
  let desiredPitch = 0.24;
  let radius = 12.2;
  let desiredRadius = 12.2;

  function focusStage(stageKey, shouldFly = true) {
    activeStage = stageKey;
    Object.entries(stageObjects).forEach(([key, obj]) => {
      const isSelected = key === stageKey;
      obj.baseRing.material.opacity = isSelected ? 0.85 : 0.18;
      obj.accentMat.emissiveIntensity = isSelected ? 0.62 : 0.22;
    });

    if (shouldFly && stageObjects[stageKey]) {
      const p = stageObjects[stageKey].def.pos;
      desiredTarget.set(p.x * 0.72, p.y, p.z);
      desiredRadius = 7.4;
      desiredPitch = 0.22;
      desiredYaw = p.x * 0.06;
    }
  }

  function resetOverview() {
    desiredTarget.set(0, 0.15, 0);
    desiredRadius = 12.2;
    desiredPitch = 0.24;
    desiredYaw = 0;
  }

  focusStage('ingestion', false);

  // Sync with external UI stage buttons
  window.addEventListener('lakehouse:selectStage', (e) => {
    const key = e.detail?.stage;
    if (key && stageObjects[key]) {
      focusStage(key, true);
    }
  });

  // HUD control buttons
  if (btnOverview) {
    btnOverview.addEventListener('click', () => {
      resetOverview();
    });
  }

  if (btnOrbit) {
    btnOrbit.setAttribute('aria-pressed', String(autoOrbit));
    btnOrbit.addEventListener('click', () => {
      autoOrbit = !autoOrbit;
      btnOrbit.setAttribute('aria-pressed', String(autoOrbit));
      btnOrbit.textContent = autoOrbit ? 'Auto-Orbit: On' : 'Auto-Orbit: Off';
    });
  }

  if (btnSpeed) {
    btnSpeed.addEventListener('click', () => {
      flowBoost = flowBoost === 1 ? 3 : 1;
      btnSpeed.setAttribute('aria-pressed', String(flowBoost > 1));
      btnSpeed.textContent = flowBoost > 1 ? 'Flow Speed: 3×' : 'Flow Speed: 1×';
    });
  }

  // Pointer drag orbit + raycast hover & click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDragging = false;
  let dragMoved = false;
  let prevX = 0;
  let prevY = 0;
  let hoveredKey = null;

  function updatePointerCoords(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragMoved = false;
    prevX = e.clientX;
    prevY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    updatePointerCoords(e);

    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
      prevX = e.clientX;
      prevY = e.clientY;
      desiredYaw -= dx * 0.0075;
      desiredPitch = Math.max(-0.25, Math.min(0.85, desiredPitch + dy * 0.0055));
      return;
    }

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickTargets, false);
    if (hits.length > 0) {
      const hit = hits[0].object;
      hoveredKey = hit.userData.stageKey;
      canvas.style.cursor = 'pointer';
      if (hoverLabel) {
        hoverLabel.textContent = hit.userData.label;
        hoverLabel.hidden = false;
      }
    } else {
      hoveredKey = null;
      canvas.style.cursor = 'grab';
      if (hoverLabel) hoverLabel.hidden = true;
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    isDragging = false;
    if (!dragMoved) {
      updatePointerCoords(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickTargets, false);
      if (hits.length > 0) {
        const selectedKey = hits[0].object.userData.stageKey;
        focusStage(selectedKey, true);
        window.dispatchEvent(new CustomEvent('lakehouse:nodeClicked', { detail: { stage: selectedKey } }));
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    isDragging = false;
    hoveredKey = null;
    if (hoverLabel) hoverLabel.hidden = true;
  });

  canvas.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.shiftKey) return;
    e.preventDefault();
    desiredRadius = Math.max(5.5, Math.min(16, desiredRadius + e.deltaY * 0.01));
  }, { passive: false });

  function resize() {
    const w = wrap.clientWidth || 800;
    const h = wrap.clientHeight || 360;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let isVisible = true;
  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
  });

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    if (autoOrbit && !isDragging) {
      desiredYaw += dt * 0.14;
    }

    // Smooth camera interpolation
    yaw += (desiredYaw - yaw) * 0.07;
    pitch += (desiredPitch - pitch) * 0.07;
    radius += (desiredRadius - radius) * 0.07;
    camTarget.lerp(desiredTarget, 0.07);

    camera.position.x = camTarget.x + Math.sin(yaw) * Math.cos(pitch) * radius;
    camera.position.y = camTarget.y + Math.sin(pitch) * radius;
    camera.position.z = camTarget.z + Math.cos(yaw) * Math.cos(pitch) * radius;
    camera.lookAt(camTarget);

    // Animate stage sculptures
    Object.entries(stageObjects).forEach(([key, obj], idx) => {
      const isSelected = key === activeStage;
      const isHovered = key === hoveredKey;
      const targetScale = isSelected ? 1.14 : isHovered ? 1.07 : 0.96;
      obj.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

      if (!prefersReducedMotion) {
        obj.spinner.rotation.y += dt * (isSelected ? 0.85 : 0.42);
        obj.group.position.y = obj.def.pos.y + Math.sin(t * 1.4 + idx * 1.2) * 0.1;
        obj.baseRing.rotation.z = t * (isSelected ? 0.6 : 0.2);
      }
    });

    // Stream 3D data packets along curves
    if (!prefersReducedMotion) {
      packets.forEach((p) => {
        p.offset = (p.offset + dt * 0.24 * flowBoost) % 1;
        p.curve.getPointAt(p.offset, p.mesh.position);
      });
    }

    renderer.render(scene, camera);
  }

  animate();
}

/* ============================================================================
   3. HARDWARE-ACCELERATED 3D CARD TILT & SPECULAR SPOTLIGHT
   ============================================================================ */
function init3DCardTilt() {
  if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

  function attachTilt(el) {
    if (el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';
    el.classList.add('tilt-3d');

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 9;
      const rotX = (0.5 - y) * 9;

      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      el.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }

  function scanCards() {
    document.querySelectorAll('.kpi-card, .case-card, .telemetry-card, .cred-card').forEach(attachTilt);
  }

  scanCards();

  // Re-bind when case study filters re-render cards
  const caseGrid = document.getElementById('caseGrid');
  if (caseGrid) {
    new MutationObserver(scanCards).observe(caseGrid, { childList: true });
  }
}

initHero3D();
initLakehouse3D();
init3DCardTilt();
