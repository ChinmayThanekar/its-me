import * as THREE from '/vendor/three/three.module.js';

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
   MACHINE 00: 35,000-POINT CUSTOM GLSL GPU LAKEHOUSE REACTOR CORE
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
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 10.6);

  const isMobile = window.innerWidth < 768;
  const COUNT = isMobile ? 16000 : 35000;

  const positions = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);

  const cAmber = new THREE.Color(0xf97316);
  const cHot = new THREE.Color(0xfef08a);
  const cDeep = new THREE.Color(0xc2410c);
  const cCyan = new THREE.Color(0x22d3ee);

  // Build 3-layer sculptural Lakehouse Reactor:
  // Layer 1 (52%): Precision (3,5) Torus-Knot Core
  // Layer 2 (26%): Equatorial Delta-Ring Accretion Disk
  // Layer 3 (22%): Outer Telemetry Constellation Sphere
  for (let i = 0; i < COUNT; i++) {
    let x, y, z, sz;
    let col;
    const r = i / COUNT;

    if (r < 0.52) {
      const t = (r / 0.52) * Math.PI * 2 * 5;
      const p = 3;
      const q = 5;
      const rad = 1.95 + 0.68 * Math.cos(q * t);
      const jitter = (Math.random() - 0.5) * 0.42;
      x = rad * Math.cos(p * t) + jitter;
      y = rad * Math.sin(p * t) + (Math.random() - 0.5) * 0.42;
      z = 0.95 * Math.sin(q * t) + (Math.random() - 0.5) * 0.42;
      col = Math.random() < 0.7 ? cAmber : Math.random() < 0.7 ? cHot : cDeep;
      sz = 1.1 + Math.random() * 1.6;
    } else if (r < 0.78) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 2.6 + Math.random() * 2.2;
      x = Math.cos(angle) * dist;
      y = (Math.random() - 0.5) * 0.28 * (dist / 2.6);
      z = Math.sin(angle) * dist;
      col = Math.random() < 0.58 ? cCyan : cAmber;
      sz = 0.85 + Math.random() * 1.4;
    } else {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const rad = 3.4 + Math.random() * 2.8;
      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.sin(phi) * Math.sin(theta);
      z = rad * Math.cos(phi);
      col = Math.random() < 0.65 ? cAmber : cCyan;
      sz = 0.65 + Math.random() * 1.1;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    seeds[i * 3] = Math.random() * 6.283;
    seeds[i * 3 + 1] = Math.random() * 6.283;
    seeds[i * 3 + 2] = 0.5 + Math.random() * 1.5;

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
    sizes[i] = sz;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uMouseActive: { value: 0 },
    uBurst: { value: 0 },
  };

  const shaderMat = new THREE.ShaderMaterial({
    uniforms,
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

        // GPU 3D trigonometric curl-like organic drift
        float t = uTime * 0.55;
        vec3 curl = vec3(
          sin(pos.y * 1.35 + t + aSeed.x) * cos(pos.z * 1.15 + t * 0.7),
          cos(pos.x * 1.25 - t + aSeed.y) * sin(pos.z * 1.2 + t * 0.8),
          sin(pos.x * 1.1 + pos.y * 1.1 + t * 0.9)
        );
        pos += curl * 0.14 * aSeed.z;

        // Ignition breaker-trip radial shockwave burst
        if (uBurst > 0.001) {
          vec3 dir = normalize(pos + vec3(0.0001));
          pos += dir * uBurst * (1.2 + aSeed.z * 1.8);
        }

        // Cursor 3D wake repulsion + tangential swirl
        vec3 diff = pos - uMouse;
        float dist = length(diff);
        float wakeRadius = 2.65;
        float wake = smoothstep(wakeRadius, 0.0, dist) * uMouseActive;
        if (wake > 0.001) {
          vec3 nDiff = diff / max(dist, 0.001);
          vec3 swirl = vec3(-nDiff.y, nDiff.x, nDiff.z * 0.4);
          pos += (nDiff * 1.35 + swirl * 0.85) * wake;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float pointSize = aSize * uPixelRatio * (24.0 / max(-mvPosition.z, 1.0));
        gl_PointSize = clamp(pointSize * (1.0 + wake * 0.85 + uBurst * 0.6), 1.5, 22.0);

        // Hot glow boost inside cursor wake or burst
        vColor = mix(aColor, vec3(1.0, 0.94, 0.75), clamp(wake * 0.75 + uBurst * 0.5, 0.0, 1.0));
        vAlpha = clamp(0.45 + wake * 0.5 + uBurst * 0.35, 0.35, 0.98);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        // Soft glowing plasma core with bright center
        float glow = exp(-d * d * 14.0);
        float core = smoothstep(0.22, 0.0, d) * 0.65;
        gl_FragColor = vec4(vColor + core, (glow + core) * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geo, shaderMat);
  points.position.set(2.95, 0.1, -0.5);
  scene.add(points);

  const worldMouse = new THREE.Vector3(99, 99, 0);
  const pointer = new THREE.Vector2();
  const rayPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.5);
  const raycaster = new THREE.Raycaster();
  let mouseTargetActive = 0;

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY < rect.top || e.clientY > rect.bottom) {
      mouseTargetActive = 0;
      return;
    }
    mouseTargetActive = 1;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(rayPlane, worldMouse);
  }, { passive: true });

  window.addEventListener('workshop:igniteBurst', () => {
    uniforms.uBurst.value = 1.65;
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    const w = p.clientWidth || window.innerWidth;
    const h = p.clientHeight || window.innerHeight;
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
    uniforms.uTime.value = t;
    uniforms.uBurst.value *= 0.93;
    uniforms.uMouseActive.value += (mouseTargetActive - uniforms.uMouseActive.value) * 0.08;

    points.rotation.y = t * 0.14;
    points.rotation.x = Math.sin(t * 0.12) * 0.16;

    const localMouse = worldMouse.clone();
    points.worldToLocal(localMouse);
    uniforms.uMouse.value.lerp(localMouse, 0.16);

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 01: 3D MAGNETIC FIELD LINES WITH SUPPLY-OVERLOAD SURGE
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
  camera.position.set(0, 1.1, 10.8);

  const fieldGroup = new THREE.Group();
  scene.add(fieldGroup);

  const lineMats = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 24; i++) {
    const pts = [];
    const loopR = 2.5 + (i % 5) * 0.85;
    for (let s = 0; s <= 44; s++) {
      const a = (s / 44) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(a) * loopR, Math.cos(a) * (loopR * 0.56), Math.sin(a * 2) * 0.72));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(52));
    const baseOpacity = i % 4 === 0 ? 0.18 : 0.24;
    const mat = new THREE.LineBasicMaterial({
      color: i % 4 === 0 ? 0x22d3ee : 0xf97316,
      transparent: true,
      opacity: baseOpacity,
    });
    mat.userData.baseOpacity = baseOpacity;
    lineMats.push(mat);

    const line = new THREE.Line(geo, mat);
    line.rotation.y = i * golden;
    line.rotation.x = (i % 3) * 0.24;
    fieldGroup.add(line);
  }

  let ringSpinBoost = 0;
  let overloadFlash = 0;

  window.addEventListener('workshop:ringVelocity', (e) => {
    ringSpinBoost = Math.min(3.5, Math.abs(e.detail?.velocity || 0) * 0.09);
  });

  window.addEventListener('workshop:supplyOverload', () => {
    overloadFlash = 1.0;
    ringSpinBoost = 4.0;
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
    overloadFlash *= 0.9;

    fieldGroup.rotation.y += 0.0028 + ringSpinBoost * 0.022;
    fieldGroup.rotation.z += 0.0009;

    if (overloadFlash > 0.02) {
      lineMats.forEach((m) => {
        m.opacity = Math.min(0.92, m.userData.baseOpacity + overloadFlash * 0.65);
      });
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
  const torchLight = new THREE.PointLight(0xf97316, 24, 18);
  torchLight.position.set(1.8, 0, 3.2);
  scene.add(torchLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 16, 18);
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

    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, r * 2, 8), rungMat);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -t;
    helixGroup.add(rung);

    const beadA = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    beadA.position.copy(pA);
    const beadB = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    beadB.position.copy(pB);
    helixGroup.add(beadA, beadB);
  }

  helixGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), 90, 0.052, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, metalness: 0.65, roughness: 0.22 })
    ),
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), 90, 0.052, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, metalness: 0.65, roughness: 0.22 })
    )
  );

  // Welding sparks
  const SPARKS = 110;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = [];
  for (let i = 0; i < SPARKS; i++) {
    sparkVel.push(new THREE.Vector3((Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.14));
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMesh = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ color: 0xfde68a, size: 0.085, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })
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

    helixGroup.rotation.y = t * 0.35 + window.scrollY * 0.003;
    helixGroup.rotation.z = Math.sin(t * 0.3) * 0.14;
    torchLight.intensity = 20 + scrollVel * 32;
    torchLight.position.y = Math.sin(t * 2.2) * 1.5;

    if (speedTag) {
      speedTag.textContent = scrollVel > 0.2 ? `ARC: WELDING (${(scrollVel * 140).toFixed(0)}W)` : 'ARC: STANDBY';
    }

    const arr = sparkGeo.attributes.position.array;
    for (let i = 0; i < SPARKS; i++) {
      const idx = i * 3;
      arr[idx] += sparkVel[i].x * (0.45 + scrollVel * 1.7);
      arr[idx + 1] += sparkVel[i].y * (0.45 + scrollVel * 1.7) - 0.016;
      arr[idx + 2] += sparkVel[i].z * (0.45 + scrollVel * 1.7);

      if (Math.abs(arr[idx]) > 2.4 || Math.abs(arr[idx + 1]) > 2.6) {
        arr[idx] = Math.cos(t * 3.2 + i) * 1.45;
        arr[idx + 1] = torchLight.position.y;
        arr[idx + 2] = Math.sin(t * 3.2 + i) * 1.45;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 04: INTERACTIVE 3D WIRED LATTICE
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

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const dir = new THREE.DirectionalLight(0xf97316, 1.9);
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
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(boxGeo, mat);
      const wire = new THREE.LineSegments(
        edgeGeo,
        new THREE.LineBasicMaterial({ color: 0x57534e, transparent: true, opacity: 0.72 })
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

  canvas.addEventListener('pointerleave', () => { hoveredCell = null; });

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

    latticeGroup.rotation.y = Math.sin(t * 0.25) * 0.24;

    cells.forEach((c) => {
      if (shattered) {
        c.position.add(c.userData.shatterVel);
        c.userData.shatterVel.y -= 0.008;
        c.rotation.x += 0.06;
        c.rotation.z += 0.05;
      } else {
        const wave = Math.sin(t * 1.4 + c.userData.bx * 0.7 + c.userData.bz * 0.7) * 0.08;
        const targetY = c.userData.locked ? 0.65 : c === hoveredCell ? 0.44 : wave;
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
   MACHINE 05: CUSTOM GLSL BLACK-HOLE GRAVITATIONAL LENS SHADER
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
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1000, 700) },
    uWarp: { value: 0 },
  };

  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uResolution;
        uniform float uWarp;
        varying vec2 vUv;

        void main() {
          vec2 uv = (vUv - vec2(0.72, 0.5)) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
          float r = length(uv);
          float angle = atan(uv.y, uv.x);

          // Gravitational Einstein ring + swirling accretion plasma
          float swirl = angle + (2.6 + uWarp * 4.5) / (r + 0.14) - uTime * (0.9 + uWarp * 2.8);
          float bands = sin(swirl * 6.0) * 0.5 + 0.5;
          float fine = sin(swirl * 14.0 - r * 18.0) * 0.5 + 0.5;

          // Photon ring around event horizon
          float ring = exp(-pow((r - 0.175) * 18.0, 2.0));
          float halo = exp(-r * 3.4) * (0.45 + 0.55 * bands);
          float horizon = smoothstep(0.11, 0.155, r);

          vec3 amber = vec3(0.98, 0.45, 0.09);
          vec3 hot = vec3(1.0, 0.92, 0.68);
          vec3 cyan = vec3(0.13, 0.83, 0.93);

          vec3 col = mix(amber, cyan, fine * 0.32) * halo * (0.55 + uWarp * 0.7);
          col += hot * ring * (0.85 + uWarp * 1.1);
          col *= horizon;

          float alpha = clamp((halo * 0.55 + ring * 0.85) * horizon, 0.0, 0.78);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    })
  );
  scene.add(quad);

  window.addEventListener('workshop:vortexWarp', () => {
    uniforms.uWarp.value = 1.6;
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    const w = p.clientWidth || 1000;
    const h = p.clientHeight || 700;
    renderer.setSize(w, h, false);
    uniforms.uResolution.value.set(w, h);
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uWarp.value *= 0.96;
    renderer.render(scene, camera);
  }
  animate();
}

initHeroParticleCore();
initMagneticField();
initWeldedHelix();
initWiredLattice();
initVortexLens();
