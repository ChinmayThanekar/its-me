import * as THREE from '/vendor/three/three.module.js';

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createVisibilityTracker(el) {
  let visible = true;
  if ('IntersectionObserver' in window && el) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(el);
  }
  return () => visible && !document.hidden;
}

/* ============================================================================
   MACHINE 00: 12,000-POINT 3D PARTICLE CORE WITH CURSOR WAKE REPULSION
   ============================================================================ */
function initHeroParticleCore() {
  const canvas = document.getElementById('heroParticleCanvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
  camera.position.set(0, 0, 10.5);

  const isMobile = window.innerWidth < 768;
  const COUNT = isMobile ? 5500 : 12000;

  const basePositions = new Float32Array(COUNT * 3);
  const curPositions = new Float32Array(COUNT * 3);
  const velocities = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  const cAmber = new THREE.Color(0xf97316);
  const cHot = new THREE.Color(0xfde68a);
  const cCyan = new THREE.Color(0x22d3ee);

  // Build sculptural 3D Torus-Knot + Core Lakehouse Shell point cloud
  for (let i = 0; i < COUNT; i++) {
    let x, y, z;
    if (i < COUNT * 0.72) {
      // Sculptural (2,3) torus knot shell
      const t = (i / (COUNT * 0.72)) * Math.PI * 2 * 3;
      const p = 2;
      const q = 3;
      const r = 2.0 + 0.75 * Math.cos(q * t);
      const spread = (Math.random() - 0.5) * 0.65;
      const spreadY = (Math.random() - 0.5) * 0.65;
      const spreadZ = (Math.random() - 0.5) * 0.65;
      x = r * Math.cos(p * t) + spread;
      y = r * Math.sin(p * t) + spreadY;
      z = 0.9 * Math.sin(q * t) + spreadZ;
    } else {
      // Surrounding telemetry halo sphere
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const rad = 3.2 + Math.random() * 2.6;
      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.sin(phi) * Math.sin(theta);
      z = rad * Math.cos(phi);
    }

    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
    curPositions[i * 3] = x;
    curPositions[i * 3 + 1] = y;
    curPositions[i * 3 + 2] = z;

    const rPick = Math.random();
    const col = rPick < 0.66 ? cAmber : rPick < 0.84 ? cHot : cCyan;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(curPositions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: isMobile ? 0.048 : 0.042,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  points.position.set(2.8, 0.1, -0.5);
  scene.add(points);

  const mouse3D = new THREE.Vector3(999, 999, 0);
  const pointer = new THREE.Vector2(99, 99);
  const rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.5);
  const raycaster = new THREE.Raycaster();
  let hasPointer = false;

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY < rect.top || e.clientY > rect.bottom) {
      hasPointer = false;
      return;
    }
    hasPointer = true;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(rayPlane, mouse3D);
  }, { passive: true });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    points.position.x = w < 900 ? 0.2 : 2.95;
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;

    const t = clock.getElapsedTime();
    if (!prefersReduced) {
      points.rotation.y = t * 0.14;
      points.rotation.x = Math.sin(t * 0.11) * 0.18;
    }

    // Transform world mouse into local point-cloud space for crisp cursor wake
    const localMouse = mouse3D.clone();
    if (hasPointer) {
      points.worldToLocal(localMouse);
    }

    const posArr = geo.attributes.position.array;
    const radiusSq = 2.2 * 2.2;

    for (let i = 0; i < COUNT; i++) {
      const idx = i * 3;
      const bx = basePositions[idx];
      const by = basePositions[idx + 1];
      const bz = basePositions[idx + 2];

      let px = posArr[idx];
      let py = posArr[idx + 1];
      let pz = posArr[idx + 2];

      let vx = velocities[idx];
      let vy = velocities[idx + 1];
      let vz = velocities[idx + 2];

      if (hasPointer && !prefersReduced) {
        const dx = px - localMouse.x;
        const dy = py - localMouse.y;
        const dz = pz - localMouse.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < radiusSq && distSq > 0.0001) {
          const force = (1 - distSq / radiusSq) * 0.14;
          const invDist = 1 / Math.sqrt(distSq);
          // Outward repulsion + slight curl swirl
          vx += (dx * invDist - dy * invDist * 0.35) * force;
          vy += (dy * invDist + dx * invDist * 0.35) * force;
          vz += dz * invDist * force;
        }
      }

      // Spring back to sculptural base
      vx += (bx - px) * 0.045;
      vy += (by - py) * 0.045;
      vz += (bz - pz) * 0.045;

      vx *= 0.88;
      vy *= 0.88;
      vz *= 0.88;

      posArr[idx] = px + vx;
      posArr[idx + 1] = py + vy;
      posArr[idx + 2] = pz + vz;

      velocities[idx] = vx;
      velocities[idx + 1] = vy;
      velocities[idx + 2] = vz;
    }

    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 01: 3D MAGNETIC FIELD LINES BEHIND WORK RING
   ============================================================================ */
function initMagneticField() {
  const canvas = document.getElementById('magneticFieldCanvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
  camera.position.set(0, 1.2, 11);

  const fieldGroup = new THREE.Group();
  scene.add(fieldGroup);

  // 20 golden-angle magnetic dipole field loops
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 20; i++) {
    const pts = [];
    const loopR = 2.6 + (i % 4) * 0.95;
    for (let s = 0; s <= 40; s++) {
      const a = (s / 40) * Math.PI * 2;
      const x = Math.sin(a) * loopR;
      const y = Math.cos(a) * (loopR * 0.55);
      const z = Math.sin(a * 2) * 0.65;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
    const mat = new THREE.LineBasicMaterial({
      color: i % 4 === 0 ? 0x22d3ee : 0xf97316,
      transparent: true,
      opacity: i % 4 === 0 ? 0.16 : 0.22,
    });
    const line = new THREE.Line(geo, mat);
    line.rotation.y = i * golden;
    line.rotation.x = (i % 3) * 0.22;
    fieldGroup.add(line);
  }

  let ringSpinBoost = 0;
  window.addEventListener('workshop:ringVelocity', (e) => {
    ringSpinBoost = Math.min(2.5, Math.abs(e.detail?.velocity || 0) * 0.08);
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    renderer.setSize(p.clientWidth, p.clientHeight, false);
    camera.aspect = p.clientWidth / p.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;
    ringSpinBoost *= 0.94;
    if (!prefersReduced) {
      fieldGroup.rotation.y += 0.0025 + ringSpinBoost * 0.018;
      fieldGroup.rotation.z += 0.0008;
    }
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 02: SCROLL-DRIVEN WELDED 3D DOUBLE-HELIX
   ============================================================================ */
function initWeldedHelix() {
  const canvas = document.getElementById('helixCanvas3D');
  const speedTag = document.getElementById('helixSpeedTag');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 80);
  camera.position.set(0, 0, 8.8);

  scene.add(new THREE.AmbientLight(0x9a938b, 0.9));
  const torchLight = new THREE.PointLight(0xf97316, 22, 18);
  torchLight.position.set(1.8, 0, 3.2);
  scene.add(torchLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 14, 18);
  cyanLight.position.set(-2.5, 1.5, 3);
  scene.add(cyanLight);

  const helixGroup = new THREE.Group();
  scene.add(helixGroup);

  const strandA = [];
  const strandB = [];
  const RUNGS = 34;

  const rungMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0x9a3412,
    metalness: 0.7,
    roughness: 0.25,
  });

  for (let i = 0; i < RUNGS; i++) {
    const t = i * 0.42;
    const y = (i - RUNGS / 2) * 0.28;
    const r = 1.45;
    const pA = new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
    const pB = new THREE.Vector3(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);
    strandA.push(pA);
    strandB.push(pB);

    // Welded cross-rung
    const rungGeo = new THREE.CylinderGeometry(0.032, 0.032, r * 2, 8);
    const rung = new THREE.Mesh(rungGeo, rungMat);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -t;
    helixGroup.add(rung);

    // Node beads
    const beadA = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    beadA.position.copy(pA);
    const beadB = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    beadB.position.copy(pB);
    helixGroup.add(beadA, beadB);
  }

  const tubeA = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), 90, 0.05, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, metalness: 0.6, roughness: 0.25 })
  );
  const tubeB = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), 90, 0.05, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, metalness: 0.6, roughness: 0.25 })
  );
  helixGroup.add(tubeA, tubeB);

  // Welding spark particles
  const SPARKS = 90;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = [];
  for (let i = 0; i < SPARKS; i++) {
    sparkVel.push(new THREE.Vector3((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12));
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMesh = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ color: 0xfde68a, size: 0.08, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
  );
  scene.add(sparkMesh);

  let lastScrollY = window.scrollY;
  let scrollVel = 0;

  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    scrollVel = Math.min(3.5, Math.abs(dy) * 0.05 + scrollVel * 0.5);
  }, { passive: true });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    renderer.setSize(p.clientWidth, p.clientHeight, false);
    camera.aspect = p.clientWidth / p.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;

    const t = clock.getElapsedTime();
    scrollVel *= 0.92;

    if (!prefersReduced) {
      helixGroup.rotation.y = t * 0.35 + window.scrollY * 0.003;
      helixGroup.rotation.z = Math.sin(t * 0.3) * 0.14;
    }

    // Arc brightness scales with scroll velocity
    torchLight.intensity = 18 + scrollVel * 28;
    torchLight.position.y = Math.sin(t * 2.2) * 1.4;

    if (speedTag) {
      speedTag.textContent = scrollVel > 0.25 ? `ARC: WELDING (${(scrollVel * 120).toFixed(0)}W)` : 'ARC: STANDBY';
    }

    const arr = sparkGeo.attributes.position.array;
    for (let i = 0; i < SPARKS; i++) {
      const idx = i * 3;
      arr[idx] += sparkVel[i].x * (0.4 + scrollVel * 1.6);
      arr[idx + 1] += sparkVel[i].y * (0.4 + scrollVel * 1.6) - 0.015;
      arr[idx + 2] += sparkVel[i].z * (0.4 + scrollVel * 1.6);

      if (Math.abs(arr[idx]) > 2.4 || Math.abs(arr[idx + 1]) > 2.6) {
        arr[idx] = Math.cos(t * 3 + i) * 1.45;
        arr[idx + 1] = torchLight.position.y;
        arr[idx + 2] = Math.sin(t * 3 + i) * 1.45;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 04: INTERACTIVE 3D WIRED LATTICE (HOVER LIFT, CLICK LOCK, SHATTER)
   ============================================================================ */
function initWiredLattice() {
  const canvas = document.getElementById('latticeCanvas3D');
  const counterEl = document.getElementById('latticeCounter');
  const resetBtn = document.getElementById('latticeResetBtn');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 6.2, 7.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  const dir = new THREE.DirectionalLight(0xf97316, 1.8);
  dir.position.set(4, 8, 5);
  scene.add(dir);

  const latticeGroup = new THREE.Group();
  scene.add(latticeGroup);

  const cells = [];
  const GRID = 6;
  const GAP = 1.05;
  const boxGeo = new THREE.BoxGeometry(0.84, 0.24, 0.84);
  const edgeGeo = new THREE.EdgesGeometry(boxGeo);

  for (let gx = 0; gx < GRID; gx++) {
    for (let gz = 0; gz < GRID; gz++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x1c1917,
        emissive: 0x0a0908,
        metalness: 0.55,
        roughness: 0.3,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(boxGeo, mat);
      const wire = new THREE.LineSegments(
        edgeGeo,
        new THREE.LineBasicMaterial({ color: 0x57534e, transparent: true, opacity: 0.7 })
      );
      mesh.add(wire);

      const bx = (gx - (GRID - 1) / 2) * GAP;
      const bz = (gz - (GRID - 1) / 2) * GAP;
      mesh.position.set(bx, 0, bz);
      mesh.userData = { bx, bz, locked: false, wire, shatterVel: new THREE.Vector3() };

      latticeGroup.add(mesh);
      cells.push(mesh);
    }
  }

  let lockedCount = 0;
  let shattered = false;
  let hoveredCell = null;

  function updateCounter() {
    if (counterEl) {
      counterEl.textContent = shattered
        ? 'TELEMETRY SHATTER COMPLETE · REFORMING...'
        : `LOCKED NODES: ${lockedCount} / 8`;
    }
  }

  function resetLattice() {
    shattered = false;
    lockedCount = 0;
    cells.forEach((c) => {
      c.userData.locked = false;
      c.material.color.setHex(0x1c1917);
      c.material.emissive.setHex(0x0a0908);
      c.userData.wire.material.color.setHex(0x57534e);
      c.rotation.set(0, 0, 0);
    });
    updateCounter();
  }

  if (resetBtn) resetBtn.addEventListener('click', resetLattice);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(cells, false);
    hoveredCell = hits.length > 0 ? hits[0].object : null;
  });

  canvas.addEventListener('pointerleave', () => {
    hoveredCell = null;
  });

  canvas.addEventListener('click', () => {
    if (!hoveredCell || shattered) return;
    const cell = hoveredCell;
    if (!cell.userData.locked) {
      cell.userData.locked = true;
      lockedCount += 1;
      cell.material.color.setHex(0xf97316);
      cell.material.emissive.setHex(0x9a3412);
      cell.userData.wire.material.color.setHex(0xfde68a);
      window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'lock' } }));

      if (lockedCount >= 8) {
        shattered = true;
        window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'shatter' } }));
        cells.forEach((c) => {
          c.userData.shatterVel.set(
            (Math.random() - 0.5) * 0.25,
            0.14 + Math.random() * 0.22,
            (Math.random() - 0.5) * 0.25
          );
        });
        setTimeout(resetLattice, 2400);
      }
      updateCounter();
    }
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    renderer.setSize(p.clientWidth, p.clientHeight, false);
    camera.aspect = p.clientWidth / p.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;
    const t = clock.getElapsedTime();

    if (!prefersReduced) {
      latticeGroup.rotation.y = Math.sin(t * 0.25) * 0.22;
    }

    cells.forEach((c) => {
      if (shattered) {
        c.position.add(c.userData.shatterVel);
        c.userData.shatterVel.y -= 0.008;
        c.rotation.x += 0.06;
        c.rotation.z += 0.05;
      } else {
        const wave = Math.sin(t * 1.4 + c.userData.bx * 0.7 + c.userData.bz * 0.7) * 0.08;
        const targetY = c.userData.locked ? 0.62 : c === hoveredCell ? 0.42 : wave;
        c.position.x += (c.userData.bx - c.position.x) * 0.12;
        c.position.z += (c.userData.bz - c.position.z) * 0.12;
        c.position.y += (targetY - c.position.y) * 0.14;
      }
    });

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 05: GRAVITATIONAL LENS VORTEX IN CONTACT
   ============================================================================ */
function initVortexLens() {
  const canvas = document.getElementById('vortexCanvas3D');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
  camera.position.set(0, 1.5, 9.5);
  camera.lookAt(0, 0, 0);

  const COUNT = 1400;
  const pos = new Float32Array(COUNT * 3);
  const cols = new Float32Array(COUNT * 3);
  const radii = new Float32Array(COUNT);
  const angles = new Float32Array(COUNT);
  const cAmber = new THREE.Color(0xf97316);
  const cCyan = new THREE.Color(0x22d3ee);

  for (let i = 0; i < COUNT; i++) {
    const r = 1.6 + Math.random() * 5.2;
    const a = Math.random() * Math.PI * 2;
    radii[i] = r;
    angles[i] = a;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
    pos[i * 3 + 2] = Math.sin(a) * r;

    const c = Math.random() < 0.78 ? cAmber : cCyan;
    cols[i * 3] = c.r;
    cols[i * 3 + 1] = c.g;
    cols[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

  const disk = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    })
  );
  disk.rotation.x = 0.42;
  scene.add(disk);

  let warpBoost = 1;
  window.addEventListener('workshop:vortexWarp', () => {
    warpBoost = 9;
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    renderer.setSize(p.clientWidth, p.clientHeight, false);
    camera.aspect = p.clientWidth / p.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;
    warpBoost += (1 - warpBoost) * 0.03;

    if (!prefersReduced) {
      const arr = geo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        angles[i] += (0.012 / (radii[i] * 0.45)) * warpBoost;
        arr[i * 3] = Math.cos(angles[i]) * radii[i];
        arr[i * 3 + 2] = Math.sin(angles[i]) * radii[i];
      }
      geo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }
  animate();
}

initHeroParticleCore();
initMagneticField();
initWeldedHelix();
initWiredLattice();
initVortexLens();
