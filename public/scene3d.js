import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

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

function createBloomComposer(renderer, scene, camera, w, h, strength = 0.78, radius = 0.55, threshold = 0.18) {
  try {
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), strength, radius, threshold);
    composer.addPass(bloomPass);
    return { composer, bloomPass };
  } catch {
    return null;
  }
}

/* ============================================================================
   MACHINE 00: 35,000-POINT GPU GLSL REACTOR + UNREAL BLOOM + SCROLL CAMERA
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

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

  for (let i = 0; i < COUNT; i++) {
    let x, y, z, sz, col;
    const r = i / COUNT;

    if (r < 0.52) {
      const t = (r / 0.52) * Math.PI * 2 * 5;
      const p = 3;
      const q = 5;
      const rad = 1.95 + 0.68 * Math.cos(q * t);
      x = rad * Math.cos(p * t) + (Math.random() - 0.5) * 0.42;
      y = rad * Math.sin(p * t) + (Math.random() - 0.5) * 0.42;
      z = 0.95 * Math.sin(q * t) + (Math.random() - 0.5) * 0.42;
      col = Math.random() < 0.68 ? cAmber : Math.random() < 0.68 ? cHot : cDeep;
      sz = 1.15 + Math.random() * 1.65;
    } else if (r < 0.78) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 2.6 + Math.random() * 2.25;
      x = Math.cos(angle) * dist;
      y = (Math.random() - 0.5) * 0.28 * (dist / 2.6);
      z = Math.sin(angle) * dist;
      col = Math.random() < 0.6 ? cCyan : cAmber;
      sz = 0.9 + Math.random() * 1.45;
    } else {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const rad = 3.4 + Math.random() * 2.9;
      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.sin(phi) * Math.sin(theta);
      z = rad * Math.cos(phi);
      col = Math.random() < 0.64 ? cAmber : cCyan;
      sz = 0.7 + Math.random() * 1.1;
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

  const reactorGroup = new THREE.Group();
  reactorGroup.position.set(2.95, 0.1, -0.5);
  scene.add(reactorGroup);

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

        float t = uTime * 0.55;
        vec3 curl = vec3(
          sin(pos.y * 1.35 + t + aSeed.x) * cos(pos.z * 1.15 + t * 0.7),
          cos(pos.x * 1.25 - t + aSeed.y) * sin(pos.z * 1.2 + t * 0.8),
          sin(pos.x * 1.1 + pos.y * 1.1 + t * 0.9)
        );
        pos += curl * 0.15 * aSeed.z;

        if (uBurst > 0.001) {
          vec3 dir = normalize(pos + vec3(0.0001));
          pos += dir * uBurst * (1.25 + aSeed.z * 1.85);
        }

        vec3 diff = pos - uMouse;
        float dist = length(diff);
        float wakeRadius = 2.7;
        float wake = smoothstep(wakeRadius, 0.0, dist) * uMouseActive;
        if (wake > 0.001) {
          vec3 nDiff = diff / max(dist, 0.001);
          vec3 swirl = vec3(-nDiff.y, nDiff.x, nDiff.z * 0.45);
          pos += (nDiff * 1.42 + swirl * 0.92) * wake;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float pointSize = aSize * uPixelRatio * (24.0 / max(-mvPosition.z, 1.0));
        gl_PointSize = clamp(pointSize * (1.0 + wake * 0.9 + uBurst * 0.65), 1.5, 24.0);

        vColor = mix(aColor, vec3(1.0, 0.92, 0.72), clamp(wake * 0.65 + uBurst * 0.45, 0.0, 1.0));
        vAlpha = clamp(0.30 + wake * 0.42 + uBurst * 0.28, 0.24, 0.78);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float glow = exp(-d * d * 16.0);
        float core = smoothstep(0.20, 0.0, d) * 0.42;
        gl_FragColor = vec4(vColor + core * 0.5, (glow + core) * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geo, shaderMat);
  reactorGroup.add(points);

  // Volumetric Fresnel Inner Plasma Shell + Geodesic Containment Cage
  const fresnelUniforms = { uTime: { value: 0 } };
  const innerShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.12, 3),
    new THREE.ShaderMaterial({
      uniforms: fresnelUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), V), 0.0), 2.8);
          float pulse = 0.8 + 0.2 * sin(uTime * 2.4);
          vec3 col = mix(vec3(0.98, 0.45, 0.09), vec3(0.13, 0.83, 0.93), fresnel * 0.45);
          gl_FragColor = vec4(col * 1.05, fresnel * 0.36 * pulse);
        }
      `,
    })
  );
  reactorGroup.add(innerShell);

  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.58, 1),
    new THREE.MeshBasicMaterial({ color: 0xf97316, wireframe: true, transparent: true, opacity: 0.14 })
  );
  reactorGroup.add(cage);

  let bloomRig = null;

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
    if (bloomRig) bloomRig.bloomPass.strength = 1.05;
  });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    const w = p.clientWidth || window.innerWidth;
    const h = p.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    reactorGroup.position.x = w < 900 ? 0.2 : 3.55;
    if (!bloomRig) {
      bloomRig = createBloomComposer(renderer, scene, camera, w, h, 0.36, 0.45, 0.34);
    } else {
      bloomRig.composer.setSize(w, h);
    }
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
    fresnelUniforms.uTime.value = t;
    uniforms.uBurst.value *= 0.93;
    uniforms.uMouseActive.value += (mouseTargetActive - uniforms.uMouseActive.value) * 0.08;

    // Scroll-driven 3D camera dive & bank
    const scrollFrac = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    camera.position.z = 10.6 - scrollFrac * 2.8;
    camera.position.y = -scrollFrac * 0.95;
    camera.position.x = scrollFrac * 0.65;
    camera.lookAt(reactorGroup.position.x * 0.22, -scrollFrac * 0.35, -0.5);

    points.rotation.y = t * 0.14 + scrollFrac * 0.9;
    points.rotation.x = Math.sin(t * 0.12) * 0.16;
    cage.rotation.y = -t * 0.18;
    cage.rotation.z = t * 0.09;

    const localMouse = worldMouse.clone();
    points.worldToLocal(localMouse);
    uniforms.uMouse.value.lerp(localMouse, 0.16);

    if (bloomRig) {
      bloomRig.bloomPass.strength += (0.36 - bloomRig.bloomPass.strength) * 0.05;
      bloomRig.composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }
  animate();
}

/* ============================================================================
   MACHINE 01: 3D MAGNETIC FIELD LINES + ORBITING ENERGY PULSES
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
  const pulses = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pulseGeo = new THREE.SphereGeometry(0.055, 8, 8);

  for (let i = 0; i < 24; i++) {
    const pts = [];
    const loopR = 2.5 + (i % 5) * 0.85;
    for (let s = 0; s <= 44; s++) {
      const a = (s / 44) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(a) * loopR, Math.cos(a) * (loopR * 0.56), Math.sin(a * 2) * 0.72));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(52));
    const isCyan = i % 4 === 0;
    const baseOpacity = isCyan ? 0.18 : 0.24;
    const mat = new THREE.LineBasicMaterial({
      color: isCyan ? 0x22d3ee : 0xf97316,
      transparent: true,
      opacity: baseOpacity,
    });
    mat.userData.baseOpacity = baseOpacity;
    lineMats.push(mat);

    const loopContainer = new THREE.Group();
    loopContainer.rotation.y = i * golden;
    loopContainer.rotation.x = (i % 3) * 0.24;
    loopContainer.add(new THREE.Line(geo, mat));

    if (i % 2 === 0) {
      const pMesh = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: isCyan ? 0x22d3ee : 0xfde68a }));
      loopContainer.add(pMesh);
      pulses.push({ mesh: pMesh, curve, t: Math.random(), speed: 0.002 + Math.random() * 0.003 });
    }
    fieldGroup.add(loopContainer);
  }

  let ringSpinBoost = 0;
  let overloadFlash = 0;

  window.addEventListener('workshop:ringVelocity', (e) => {
    ringSpinBoost = Math.min(3.5, Math.abs(e.detail?.velocity || 0) * 0.09);
  });

  window.addEventListener('workshop:supplyOverload', () => {
    overloadFlash = 1.0;
    ringSpinBoost = 4.2;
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

    fieldGroup.rotation.y += 0.0028 + ringSpinBoost * 0.024;
    fieldGroup.rotation.z += 0.0009;
    camera.rotation.z = ringSpinBoost * 0.012;

    pulses.forEach((p) => {
      p.t = (p.t + p.speed * (1 + ringSpinBoost * 2.5)) % 1;
      p.curve.getPointAt(p.t, p.mesh.position);
    });

    if (overloadFlash > 0.02) {
      lineMats.forEach((m) => {
        m.opacity = Math.min(0.95, m.userData.baseOpacity + overloadFlash * 0.68);
      });
    }
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   MACHINE 02: SCROLL-DRIVEN WELDED 3D HELIX + TWIN TORCHES + UNREAL BLOOM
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

  scene.add(new THREE.AmbientLight(0x9a938b, 0.85));
  const torchLight = new THREE.PointLight(0xf97316, 26, 20);
  torchLight.position.set(1.8, 0, 3.2);
  scene.add(torchLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 18, 20);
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
    metalness: 0.72,
    roughness: 0.22,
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
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandA), 90, 0.055, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, metalness: 0.65, roughness: 0.2 })
    ),
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandB), 90, 0.055, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, metalness: 0.65, roughness: 0.2 })
    )
  );

  // Twin visible welding torch arc rings sliding vertically
  const weldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.026, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 })
  );
  weldRing.rotation.x = Math.PI / 2;
  scene.add(weldRing);

  const SPARKS = 140;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = [];
  for (let i = 0; i < SPARKS; i++) {
    sparkVel.push(new THREE.Vector3((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16));
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMesh = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.095, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
  );
  scene.add(sparkMesh);

  let bloomRig = null;
  let lastScrollY = window.scrollY;
  let scrollVel = 0;

  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    scrollVel = Math.min(3.8, Math.abs(dy) * 0.055 + scrollVel * 0.5);
  }, { passive: true });

  function resize() {
    const p = canvas.parentElement;
    if (!p) return;
    const w = p.clientWidth || 460;
    const h = p.clientHeight || 520;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!bloomRig) {
      bloomRig = createBloomComposer(renderer, scene, camera, w, h, 0.65, 0.45, 0.25);
    } else {
      bloomRig.composer.setSize(w, h);
    }
  }
  resize();
  window.addEventListener('resize', resize);

  const isVisible = createVisibilityTracker(canvas.parentElement);
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible()) return;
    const t = clock.getElapsedTime();
    const extVel = Math.abs(window.__workshopScrollVel || 0) * 0.04;
    scrollVel = Math.max(scrollVel * 0.92, Math.min(3.8, extVel));

    helixGroup.rotation.y = t * 0.35 + window.scrollY * 0.0032;
    helixGroup.rotation.z = Math.sin(t * 0.3) * 0.14;

    const torchY = Math.sin(t * 2.1) * 1.9;
    torchLight.position.y = torchY;
    torchLight.intensity = 22 + scrollVel * 36;
    weldRing.position.y = torchY;
    weldRing.material.opacity = 0.35 + Math.min(0.65, scrollVel * 0.32);

    if (speedTag) {
      speedTag.textContent = scrollVel > 0.18 ? `ARC: WELDING (${(scrollVel * 160).toFixed(0)}W)` : 'ARC: STANDBY';
    }

    const arr = sparkGeo.attributes.position.array;
    for (let i = 0; i < SPARKS; i++) {
      const idx = i * 3;
      arr[idx] += sparkVel[i].x * (0.45 + scrollVel * 1.9);
      arr[idx + 1] += sparkVel[i].y * (0.45 + scrollVel * 1.9) - 0.017;
      arr[idx + 2] += sparkVel[i].z * (0.45 + scrollVel * 1.9);

      if (Math.abs(arr[idx]) > 2.4 || Math.abs(arr[idx + 1]) > 2.8) {
        arr[idx] = Math.cos(t * 3.5 + i) * 1.48;
        arr[idx + 1] = torchY;
        arr[idx + 2] = Math.sin(t * 3.5 + i) * 1.48;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;

    if (bloomRig) {
      bloomRig.bloomPass.strength = 0.55 + Math.min(0.9, scrollVel * 0.3);
      bloomRig.composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }
  animate();
}

/* ============================================================================
   MACHINE 04: INTERACTIVE 3D WIRED LATTICE + RADIATING LOCK PULSE WAVE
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
  const dir = new THREE.DirectionalLight(0xf97316, 2.0);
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
        metalness: 0.58,
        roughness: 0.28,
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
      mesh.userData = { bx, bz, locked: false, wire, pulseBoost: 0, shatterVel: new THREE.Vector3() };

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
      c.userData.pulseBoost = 0;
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

      // Radiate ripple wave to nearby cells
      cells.forEach((other) => {
        const d = Math.hypot(other.userData.bx - cell.userData.bx, other.userData.bz - cell.userData.bz);
        if (d > 0.1 && d < 2.6) {
          other.userData.pulseBoost = Math.max(other.userData.pulseBoost, 0.55 * (1 - d / 2.6));
        }
      });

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
        c.userData.pulseBoost *= 0.9;
        const wave = Math.sin(t * 1.4 + c.userData.bx * 0.7 + c.userData.bz * 0.7) * 0.08;
        const targetY = (c.userData.locked ? 0.68 : c === hoveredCell ? 0.45 : wave) + c.userData.pulseBoost;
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
   MACHINE 05: GLSL BLACK-HOLE GRAVITATIONAL LENS + STARFIELD WARPING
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

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec2 uv = (vUv - vec2(0.72, 0.5)) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
          float r = length(uv);
          float angle = atan(uv.y, uv.x);

          // Gravitational lensing warp of background starfield
          vec2 lensedUv = uv * (1.0 - (0.045 + uWarp * 0.04) / max(r * r, 0.025));
          vec2 cell = floor(lensedUv * 28.0);
          vec2 f = fract(lensedUv * 28.0) - 0.5;
          float starSeed = hash(cell);
          float star = step(0.965, starSeed) * smoothstep(0.18, 0.0, length(f));

          float swirl = angle + (2.8 + uWarp * 5.0) / (r + 0.13) - uTime * (0.95 + uWarp * 3.0);
          float bands = sin(swirl * 6.0) * 0.5 + 0.5;
          float fine = sin(swirl * 15.0 - r * 20.0) * 0.5 + 0.5;

          float ring = exp(-pow((r - 0.175) * 20.0, 2.0));
          float halo = exp(-r * 3.2) * (0.48 + 0.52 * bands);
          float horizon = smoothstep(0.115, 0.155, r);

          vec3 amber = vec3(0.98, 0.45, 0.09);
          vec3 hot = vec3(1.0, 0.94, 0.72);
          vec3 cyan = vec3(0.13, 0.83, 0.93);

          vec3 col = mix(amber, cyan, fine * 0.34) * halo * (0.6 + uWarp * 0.75);
          col += hot * ring * (0.95 + uWarp * 1.25);
          col += vec3(0.95, 0.92, 0.85) * star * 0.65;
          col *= horizon;

          float alpha = clamp((halo * 0.58 + ring * 0.9 + star * 0.5) * horizon, 0.0, 0.82);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    })
  );
  scene.add(quad);

  window.addEventListener('workshop:vortexWarp', () => {
    uniforms.uWarp.value = 1.75;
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
