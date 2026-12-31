(() => {
  /* ==========================================================================
     0. PASSIVE NATIVE SCROLL VELOCITY TRACKER (ZERO WHEEL HIJACKING)
     ========================================================================== */
  window.__workshopScrollVel = 0;
  let lastNativeY = window.scrollY;
  let velDecayRaf = null;

  window.addEventListener(
    'scroll',
    () => {
      const nowY = window.scrollY;
      window.__workshopScrollVel = nowY - lastNativeY;
      lastNativeY = nowY;
      if (!velDecayRaf) {
        const decay = () => {
          window.__workshopScrollVel *= 0.85;
          if (Math.abs(window.__workshopScrollVel) < 0.2) {
            window.__workshopScrollVel = 0;
            velDecayRaf = null;
          } else {
            velDecayRaf = requestAnimationFrame(decay);
          }
        };
        velDecayRaf = requestAnimationFrame(decay);
      }
    },
    { passive: true }
  );

  /* ==========================================================================
     0B. PRECISION WORKSHOP RETICLE POINTER (DESKTOP FINE-POINTER ONLY)
     ========================================================================== */
  const wsDot = document.getElementById('wsCursorDot');
  const wsRing = document.getElementById('wsCursorRing');
  if (wsDot && wsRing && window.matchMedia('(pointer: fine)').matches) {
    document.documentElement.classList.add('has-custom-cursor');
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let cursorVisible = false;

    const INTERACTIVE_SEL = 'a, button, input, textarea, [role="tab"], .ring-stage, .h-hex, .jarvis-orb';

    window.addEventListener(
      'pointermove',
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        wsDot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        if (!cursorVisible) {
          rx = mx;
          ry = my;
          cursorVisible = true;
          wsDot.classList.add('is-visible');
          wsRing.classList.add('is-visible');
        }
        const overInteractive = Boolean(e.target?.closest?.(INTERACTIVE_SEL));
        wsDot.classList.toggle('is-hover', overInteractive);
        wsRing.classList.toggle('is-hover', overInteractive);
      },
      { passive: true }
    );

    window.addEventListener('pointerdown', () => wsRing.classList.add('is-down'), { passive: true });
    window.addEventListener('pointerup', () => wsRing.classList.remove('is-down'), { passive: true });
    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      wsDot.classList.remove('is-visible');
      wsRing.classList.remove('is-visible');
    });

    function tickCursor() {
      requestAnimationFrame(tickCursor);
      if (!cursorVisible) return;
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      wsRing.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
    }
    tickCursor();
  }

  /* ==========================================================================
     1. PROCEDURAL WEB AUDIO SYNTHESIZER (OPT-IN + TURBINE SPIN-UP)
     ========================================================================== */
  let audioCtx = null;
  let audioEnabled = false;
  const audioToggle = document.getElementById('audioToggle');

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSfx(type = 'tick', intensity = 1) {
    if (!audioEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'tick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'flip') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === 'hex') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 + Math.random() * 260, now);
      gain.gain.setValueAtTime(0.038, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (type === 'lock') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
      gain.gain.setValueAtTime(0.038, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'breaker' || type === 'overload') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110 * intensity, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.42);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'shatter' || type === 'vortex') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'vortex' ? 140 : 480, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'vortex' ? 560 : 65, now + 0.36);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  }

  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      audioToggle.setAttribute('aria-pressed', String(audioEnabled));
      if (audioEnabled) {
        ensureAudio();
        playSfx('flip');
        showToast('Web Audio Synth: ONLINE');
      } else {
        showToast('Web Audio Synth: MUTED');
      }
    });
  }

  window.addEventListener('workshop:sfx', (e) => {
    playSfx(e.detail?.type || 'tick');
  });

  /* ==========================================================================
     2. PRESS-AND-HOLD MECHANICAL ROTOR + BREAKER-TRIP IGNITION
     ========================================================================== */
  const rotorOverlay = document.getElementById('rotorOverlay');
  const rotorTrigger = document.getElementById('rotorTrigger');
  const rotorProgress = document.getElementById('rotorProgress');
  const rotorBlades = document.getElementById('rotorBlades');
  const rotorPct = document.getElementById('rotorPct');
  const rotorSub = document.getElementById('rotorSub');
  const rotorRpm = document.getElementById('rotorRpm');
  const rotorVoltage = document.getElementById('rotorVoltage');
  const rotorSkip = document.getElementById('rotorSkip');
  const replayRotorBtn = document.getElementById('replayRotorBtn');
  const breakerFlash = document.getElementById('breakerFlash');

  const CIRCUMFERENCE = 704;
  let rotorCharge = 0; // 0..1
  let rotorAngle = 0;
  let rotorHolding = false;
  let rotorActive = true;

  function completeIgnition(withFlash = true) {
    rotorActive = false;
    rotorHolding = false;
    if (rotorOverlay) rotorOverlay.classList.add('is-hidden');
    if (withFlash && breakerFlash) {
      breakerFlash.classList.remove('is-tripping');
      void breakerFlash.offsetWidth;
      breakerFlash.classList.add('is-tripping');
      playSfx('breaker');
    }
    window.dispatchEvent(new CustomEvent('workshop:igniteBurst'));
  }

  function resetRotorOverlay() {
    rotorCharge = 0;
    rotorHolding = false;
    rotorActive = true;
    if (rotorOverlay) rotorOverlay.classList.remove('is-hidden');
    if (rotorPct) rotorPct.textContent = 'HOLD';
    if (rotorSub) rotorSub.textContent = 'TO IGNITE';
  }

  if (rotorTrigger) {
    rotorTrigger.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      rotorHolding = true;
      if (rotorSub) rotorSub.textContent = 'SPINNING UP...';
    });
    window.addEventListener('pointerup', () => { rotorHolding = false; });
    window.addEventListener('pointercancel', () => { rotorHolding = false; });
  }

  if (rotorSkip) {
    rotorSkip.addEventListener('click', () => completeIgnition(false));
  }

  if (replayRotorBtn) {
    replayRotorBtn.addEventListener('click', resetRotorOverlay);
  }

  function tickRotor() {
    requestAnimationFrame(tickRotor);
    if (!rotorActive) return;

    if (rotorHolding) {
      rotorCharge = Math.min(1, rotorCharge + 0.017);
    } else {
      rotorCharge = Math.max(0, rotorCharge - 0.012);
    }

    const rpm = Math.round(rotorCharge * 4800);
    const kv = (rotorCharge * 14.4).toFixed(1);
    rotorAngle += 0.6 + rotorCharge * 18;

    if (rotorBlades) rotorBlades.style.transform = `rotate(${rotorAngle.toFixed(1)}deg)`;
    if (rotorProgress) rotorProgress.style.strokeDashoffset = String((CIRCUMFERENCE * (1 - rotorCharge)).toFixed(1));
    if (rotorRpm) rotorRpm.textContent = `TURBINE: ${rpm} RPM`;
    if (rotorVoltage) rotorVoltage.textContent = `BUS: ${kv} kV`;
    if (rotorPct) rotorPct.textContent = rotorCharge > 0.02 ? `${Math.round(rotorCharge * 100)}%` : 'HOLD';

    if (rotorCharge >= 1) {
      completeIgnition(true);
    }
  }
  tickRotor();

  /* ==========================================================================
     3. DARK / LIGHT WORKSHOP THEME TOGGLE & HOVER LETTER-DECODING
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      themeToggle.setAttribute('aria-pressed', String(next === 'light'));
      playSfx('tick');
      showToast(next === 'light' ? 'Workshop: Daylight Mode' : 'Workshop: Night Mode');
    });
  }

  const DECODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/#';
  function runDecode(targetEl, finalText) {
    let iter = 0;
    clearInterval(targetEl._decodeId);
    targetEl._decodeId = setInterval(() => {
      targetEl.textContent = finalText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < iter) return finalText[idx];
          return DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)];
        })
        .join('');
      iter += 1.25;
      if (iter >= finalText.length) {
        targetEl.textContent = finalText;
        clearInterval(targetEl._decodeId);
      }
    }, 22);
  }

  document.querySelectorAll('[data-decode]').forEach((el) => {
    const target = el.querySelector('.decode-target') || el;
    const text = el.dataset.decode;
    el.addEventListener('pointerenter', () => runDecode(target, text));
  });

  /* ==========================================================================
     4. CONDUCTOR CABLE PULSE, VOLTAGE ARC IGNITERS & SECTION RAIL
     ========================================================================== */
  const conductorPulse = document.getElementById('conductorPulse');
  const railItems = document.querySelectorAll('#sectionRail .rail-item');
  const sections = document.querySelectorAll('.w-section');
  const markers = document.querySelectorAll('.section-marker');

  function updateScrollChrome() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    if (conductorPulse) {
      const y = 70 + progress * (window.innerHeight - 140);
      conductorPulse.style.transform = `translateY(${y.toFixed(1)}px)`;
    }

    let currentId = 'start';
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.45) {
        currentId = sec.id;
      }
    });

    railItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.section === currentId);
    });

    markers.forEach((m) => {
      m.classList.toggle('is-ignited', m.dataset.marker === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  window.addEventListener('resize', updateScrollChrome);
  updateScrollChrome();

  /* ==========================================================================
     5. MACHINE 01: 3D MAGNETIC RING + LIVE PROCEDURAL CARD ART + OVERLOAD
     ========================================================================== */
  const WORK_ITEMS = [
    {
      num: '001',
      year: '2025',
      disc: 'performance',
      artType: 'shards',
      cat: 'PERFORMANCE · PYSPARK JDBC',
      metric: '40×',
      title: 'Distributed Oracle Extraction Optimization',
      summary: '2M-row Oracle load cut from 2 hours to 3 minutes via configurable JDBC partitioning.',
      problem: 'Single-threaded JDBC retrieval of a 2M-row Oracle dataset took 2 hours per run, straining downstream SLAs.',
      approach: 'Engineered configurable JDBC partitioning in PySpark to parallelize extraction evenly across Spark executors into AWS S3.',
      result: 'Cut extraction time from 2 hours to 3 minutes (40× speedup) and stabilized daily SLA compliance.',
      tags: ['PySpark', 'JDBC Partitioning', 'Oracle', 'AWS S3'],
    },
    {
      num: '002',
      year: '2025',
      disc: 'lakehouse',
      artType: 'lakehouse',
      cat: 'LAKEHOUSE · DATABRICKS',
      metric: '27 APPS',
      title: 'Enterprise Lakehouse on Databricks & Delta Lake',
      summary: 'Scaled distributed Spark pipelines maintaining ACID consistency across 27 enterprise apps.',
      problem: 'Fragmented enterprise systems risked schema drift and inconsistent analytical views across 27 applications.',
      approach: 'Designed and scaled unified Databricks & Delta Lake pipelines alongside AWS EMR/Glue batch ETL across AWS & Azure.',
      result: 'Maintained enterprise-wide consistency and delivered 10–20 curated datasets (1–5M rows/batch) to 3–5 consumers.',
      tags: ['Databricks', 'Delta Lake', 'Apache Spark', 'AWS EMR'],
    },
    {
      num: '003',
      year: '2024',
      disc: 'lakehouse',
      artType: 'conduit',
      cat: 'FRAMEWORK · ZERO-CODE ETL',
      metric: '0 CODE',
      title: 'Reusable Config-Driven JDBC Hydration Framework',
      summary: 'Metadata-driven ingestion engine onboarding Oracle, MySQL & SQL Server into S3.',
      problem: 'Every new client database onboarding previously required bespoke ingestion code and repetitive QA cycles.',
      approach: 'Architected a reusable, config-driven JDBC hydration framework abstracting connectors, partitioning, and target schemas.',
      result: 'Accelerated multi-client onboarding into AWS S3 with zero per-client code changes.',
      tags: ['Python', 'PySpark', 'AWS S3', 'Oracle / MySQL'],
    },
    {
      num: '004',
      year: '2024',
      disc: 'performance',
      artType: 'sqlbars',
      cat: 'WAREHOUSE · SQL TUNING',
      metric: '30–50%',
      title: 'Enterprise SQL & Redshift Execution-Plan Tuning',
      summary: 'Cut warehouse query runtimes by 30–50% across Redshift, Oracle, MySQL & SQL Server.',
      problem: 'Heavy analytical queries and legacy stored procedures caused warehouse bottlenecks and delayed reporting.',
      approach: 'Analyzed execution plans, redesigned join strategies, partitioning, and refactored complex SQL & stored procedures.',
      result: 'Achieved 30–50% faster query runtimes across multi-engine enterprise data warehouse workloads.',
      tags: ['Redshift', 'SQL', 'Oracle', 'SQL Server'],
    },
    {
      num: '005',
      year: '2025',
      disc: 'governance',
      artType: 'shield',
      cat: 'GOVERNANCE · GXP & IAM',
      metric: '10–20 GXP',
      title: 'Regulated GxP Governance & Least-Privilege IAM',
      summary: 'Automated DQ rules, legal-hold, retention, lineage & least-privilege IAM at scale.',
      problem: 'Regulated workloads demanded airtight GxP auditability, legal-hold enforcement, and fast root-cause debugging.',
      approach: 'Built automated data quality validation, CloudWatch lineage/alerting, and least-privilege IAM across Lambda, Glue & EMR.',
      result: 'Full GxP compliance across 10–20 regulated pipelines and diagnosis time cut from 60–90m to 20–30m.',
      tags: ['GxP', 'AWS IAM', 'CloudWatch', 'Lineage'],
    },
    {
      num: '006',
      year: '2025',
      disc: 'governance',
      artType: 'dag',
      cat: 'DEVOPS · SERVERLESS & IAC',
      metric: '10–15h/wk',
      title: 'Serverless AWS Automation, Airflow & CloudFormation',
      summary: 'Event-driven ETL saving 10–15 hrs/wk and 3× faster CI/CD releases (90m → 30m).',
      problem: 'Manual pipeline runs, 90-minute deployments, and fragile dependencies created high operational toil.',
      approach: 'Orchestrated resilient Airflow DAGs, automated serverless flows with Lambda & Step Functions, and codified infra in CloudFormation.',
      result: 'Saved 10–15 hrs/week, cut manual intervention by 20%, and sped up deployments 3× (90m → 30m).',
      tags: ['Lambda', 'Step Functions', 'Airflow', 'CloudFormation'],
    },
    {
      num: '007',
      year: '2023',
      disc: 'research',
      artType: 'biometric',
      cat: 'PUBLICATION · GOOGLE SCHOLAR',
      metric: '60 CITES',
      title: 'Face Recognition-Based Attendance System',
      summary: 'Peer-reviewed computer vision research paper published April 2023, cited 60 times.',
      problem: 'Manual attendance tracking is error-prone and time-consuming across institutional environments.',
      approach: 'Designed and published an automated computer vision face-recognition attendance pipeline with real-time identity matching.',
      result: 'Published April 2023 and recognized across the academic community with 60 Google Scholar citations.',
      tags: ['Computer Vision', 'Python', 'April 2023', '60 Citations'],
    },
  ];

  const ringCarousel = document.getElementById('ringCarousel');
  const ringStage = document.getElementById('ringStage');
  const ringCounter = document.getElementById('ringCounter');
  const overloadBadge = document.getElementById('overloadBadge');
  const discButtons = document.querySelectorAll('#disciplineFilters .disc-btn');
  const btnPrev = document.getElementById('ringPrev');
  const btnNext = document.getElementById('ringNext');

  let activeItems = [...WORK_ITEMS];
  let ringAngle = 0;
  let targetAngle = 0;
  let velocity = 0;
  let isDraggingRing = false;
  let lastDragX = 0;
  let dragDistance = 0;
  let cardArtCanvases = [];

  function drawCardArt(t) {
    cardArtCanvases.forEach(({ canvas, ctx, type }) => {
      const w = 336;
      const h = 310;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.46;

      // Moody radial obsidian ambient wash
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.72);
      grad.addColorStop(0, type === 'lakehouse' || type === 'shield' ? 'rgba(34,211,238,0.16)' : 'rgba(249,115,22,0.18)');
      grad.addColorStop(0.55, 'rgba(18,14,11,0.92)');
      grad.addColorStop(1, '#070605');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (type === 'shards') {
        // 12 parallel high-speed JDBC extraction lanes filling tablet
        for (let i = 0; i < 12; i++) {
          const y = 36 + i * 20;
          ctx.strokeStyle = 'rgba(249,115,22,0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          for (let k = 0; k < 2; k++) {
            const x = ((t * (120 + i * 16) + i * 53 + k * 170) % (w + 60)) - 30;
            ctx.fillStyle = (i + k) % 3 === 0 ? '#22d3ee' : '#f97316';
            ctx.fillRect(x, y - 2, 28, 4);
          }
        }
      } else if (type === 'lakehouse') {
        // 27 orbiting enterprise app nodes linked to glowing Delta diamond
        for (let i = 0; i < 24; i++) {
          const a = t * 0.42 + (i / 24) * Math.PI * 2;
          const rx = 68 + (i % 4) * 26;
          const ry = 54 + (i % 3) * 22;
          const nx = cx + Math.cos(a) * rx;
          const ny = cy + Math.sin(a) * ry;
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(34,211,238,0.2)' : 'rgba(249,115,22,0.16)';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          ctx.fillStyle = i % 3 === 0 ? '#22d3ee' : '#fb923c';
          ctx.beginPath();
          ctx.arc(nx, ny, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 26);
        ctx.lineTo(cx + 26, cy);
        ctx.lineTo(cx, cy + 26);
        ctx.lineTo(cx - 26, cy);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = 'rgba(249,115,22,0.35)';
        ctx.fill();
      } else if (type === 'conduit') {
        // Flowing ribbon wave harmonics converging into S3 core
        for (let l = 0; l < 9; l++) {
          ctx.strokeStyle = l % 3 === 0 ? 'rgba(34,211,238,0.45)' : 'rgba(249,115,22,0.42)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) {
            const p = x / w;
            const amp = (110 - l * 7) * (1 - p * 0.72);
            const y = cy + Math.sin(x * 0.024 - t * 2.4 + l * 0.55) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (type === 'sqlbars') {
        // Concentric execution-plan waveform horizon
        for (let row = 0; row < 10; row++) {
          const baseY = 62 + row * 21;
          ctx.strokeStyle = row > 5 ? 'rgba(34,211,238,0.5)' : 'rgba(249,115,22,0.48)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let x = 18; x <= w - 18; x += 6) {
            const d = Math.abs(x - cx) / (w * 0.5);
            const peak = Math.max(0, 1 - d * 1.45);
            const y = baseY - Math.sin(x * 0.06 + t * 2.5 + row) * 18 * peak;
            if (x === 18) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (type === 'shield') {
        // Concentric GxP orbital security arcs
        [34, 58, 84, 110].forEach((r, idx) => {
          ctx.strokeStyle = idx % 2 === 1 ? 'rgba(34,211,238,0.52)' : 'rgba(249,115,22,0.48)';
          ctx.lineWidth = 1.8;
          const dir = idx % 2 === 0 ? 1 : -1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, t * 0.7 * dir + idx, t * 0.7 * dir + idx + Math.PI * 1.35);
          ctx.stroke();
        });
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'dag') {
        // Full-height Airflow & Serverless DAG pulse graph
        const nodes = [
          [48, cy], [118, cy - 64], [118, cy + 64], [198, cy], [278, cy - 54], [278, cy + 54],
        ];
        const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 4], [2, 5]];
        edges.forEach(([a, b], idx) => {
          ctx.strokeStyle = 'rgba(249,115,22,0.34)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(nodes[a][0], nodes[a][1]);
          ctx.lineTo(nodes[b][0], nodes[b][1]);
          ctx.stroke();
          const prog = (t * 0.75 + idx * 0.17) % 1;
          const px = nodes[a][0] + (nodes[b][0] - nodes[a][0]) * prog;
          const py = nodes[a][1] + (nodes[b][1] - nodes[a][1]) * prog;
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        nodes.forEach(([nx, ny]) => {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(nx, ny, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Full-height Biometric face-recognition wireframe lattice
        ctx.strokeStyle = 'rgba(34,211,238,0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 62, 84, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          const px = cx + Math.cos(a) * 50;
          const py = cy + Math.sin(a) * 68;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        const scanY = 42 + ((t * 72) % (h - 90));
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - 88, scanY);
        ctx.lineTo(cx + 88, scanY);
        ctx.stroke();
      }
    });
  }

  function triggerSupplyOverload() {
    if (!ringCarousel) return;
    window.dispatchEvent(new CustomEvent('workshop:supplyOverload'));
    playSfx('overload', 1.4);
    if (ringStage) {
      ringStage.classList.remove('is-overloaded');
      void ringStage.offsetWidth;
      ringStage.classList.add('is-overloaded');
    }
    if (overloadBadge) {
      overloadBadge.hidden = false;
      setTimeout(() => { overloadBadge.hidden = true; }, 2200);
    }
    ringCarousel.querySelectorAll('.ring-card-wrap').forEach((c) => c.classList.toggle('is-flipped'));
  }

  function renderRingCards() {
    if (!ringCarousel) return;
    ringCarousel.innerHTML = activeItems
      .map(
        (item, idx) => `
      <div class="ring-card-wrap" data-idx="${idx}">
        <div class="ring-card-inner">
          <div class="ring-face ring-front">
            <div class="tablet-art-wrap">
              <canvas class="rc-art-canvas" width="672" height="620" data-art="${item.artType}"></canvas>
              <div class="tablet-top-overlay">
                <span class="rc-num">${item.num}</span>
                <span>${item.year}</span>
              </div>
              <div class="tablet-metric-overlay">${item.metric}</div>
            </div>
            <div class="tablet-footer">
              <h3>${item.title}</h3>
              <div class="tablet-footer-row">
                <span class="tablet-cat">${item.cat}</span>
                <button type="button" class="flip-link" data-flip="1">TURN OVER ↻</button>
              </div>
            </div>
          </div>
          <div class="ring-face ring-back">
            <div class="back-top">
              <span>${item.num} // DOSSIER</span>
              <span>${item.year}</span>
            </div>
            <div class="back-block"><strong>PROBLEM</strong>${item.problem}</div>
            <div class="back-block"><strong>APPROACH</strong>${item.approach}</div>
            <div class="back-block"><strong>RESULT</strong>${item.result}</div>
            <div class="back-tags">
              ${item.tags.map((t) => `<span class="rc-tag">${t}</span>`).join('')}
            </div>
            <button type="button" class="flip-link" data-flip="1" style="text-align:left;">← BACK TO FRONT</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    cardArtCanvases = [...ringCarousel.querySelectorAll('.rc-art-canvas')].map((canvas) => ({
      canvas,
      ctx: canvas.getContext('2d'),
      type: canvas.dataset.art,
    }));

    ringCarousel.querySelectorAll('.ring-card-wrap').forEach((cardEl) => {
      cardEl.addEventListener('click', (e) => {
        if (dragDistance > 8) return;
        const idx = Number(cardEl.dataset.idx);
        const flipTrigger = e.target.closest('[data-flip]');
        if (flipTrigger && cardEl.classList.contains('is-front')) {
          cardEl.classList.toggle('is-flipped');
          playSfx('flip');
          return;
        }
        const n = activeItems.length;
        const curMod = ((Math.round(targetAngle) % n) + n) % n;
        let diff = idx - curMod;
        if (diff > n / 2) diff -= n;
        if (diff < -n / 2) diff += n;
        if (diff !== 0) {
          targetAngle = Math.round(targetAngle) + diff;
          playSfx('tick');
        }
      });
    });

    ringAngle = 0;
    targetAngle = 0;
    velocity = 0;
    layoutRing();
  }

  function layoutRing() {
    if (!ringCarousel) return;
    const cards = ringCarousel.querySelectorAll('.ring-card-wrap');
    const n = cards.length;
    if (n === 0) return;

    const radius = window.innerWidth < 680 ? 290 : Math.min(480, Math.max(330, n * 64));
    const stepRad = (Math.PI * 2) / Math.max(n, 3);
    const frontIdx = ((Math.round(ringAngle) % n) + n) % n;

    cards.forEach((card, i) => {
      let delta = i - ringAngle;
      delta = ((delta + n * 100 + n / 2) % n) - n / 2;

      const theta = delta * stepRad;
      const x = Math.sin(theta) * radius;
      const z = (Math.cos(theta) - 1) * (radius * 0.78);
      const rotY = -theta * (180 / Math.PI) * 0.72;
      const cosT = Math.cos(theta);
      const isFront = i === frontIdx && Math.abs(delta) < 0.45;
      const opacity = cosT < 0.08 ? 0 : Math.min(0.92, cosT * 0.72 + 0.25);

      card.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg)`;
      card.style.opacity = isFront ? '1' : opacity.toFixed(2);
      card.style.pointerEvents = cosT < 0.08 ? 'none' : 'auto';
      card.style.zIndex = String(Math.round(100 + z));
      card.classList.toggle('is-front', isFront);
    });

    if (ringCounter) ringCounter.textContent = `${frontIdx + 1} OF ${n}`;
  }

  let ringClock = 0;
  function tickRing() {
    requestAnimationFrame(tickRing);
    ringClock += 0.016;
    if (!isDraggingRing) {
      ringAngle += velocity;
      velocity *= 0.9;
      if (Math.abs(velocity) < 0.002) {
        velocity = 0;
        ringAngle += (targetAngle - ringAngle) * 0.14;
      } else {
        targetAngle = Math.round(ringAngle);
      }
    }
    layoutRing();
    drawCardArt(ringClock);
  }
  tickRing();

  if (ringStage) {
    ringStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDraggingRing = true;
      lastDragX = e.clientX;
      dragDistance = 0;
      velocity = 0;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingRing) return;
      const dx = e.clientX - lastDragX;
      dragDistance += Math.abs(dx);
      lastDragX = e.clientX;
      const deltaIdx = -dx / 210;
      ringAngle += deltaIdx;
      velocity = deltaIdx * 0.72;
      targetAngle = Math.round(ringAngle);
      window.dispatchEvent(new CustomEvent('workshop:ringVelocity', { detail: { velocity: dx } }));
    });

    window.addEventListener('pointerup', () => {
      if (!isDraggingRing) return;
      isDraggingRing = false;
      if (Math.abs(velocity) > 0.24) {
        triggerSupplyOverload();
      }
      targetAngle = Math.round(ringAngle + velocity * 3.5);
    });
  }

  if (btnPrev) btnPrev.addEventListener('click', () => { targetAngle = Math.round(targetAngle) - 1; playSfx('tick'); });
  if (btnNext) btnNext.addEventListener('click', () => { targetAngle = Math.round(targetAngle) + 1; playSfx('tick'); });

  discButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      discButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = btn.dataset.disc;
      activeItems = d === 'all' ? [...WORK_ITEMS] : WORK_ITEMS.filter((w) => w.disc === d);
      playSfx('tick');
      renderRingCards();
    });
  });

  renderRingCards();

  window.addEventListener('workshop:focusWorkNum', (e) => {
    const num = e.detail?.num;
    if (!num) return;
    discButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.disc === 'all'));
    activeItems = [...WORK_ITEMS];
    renderRingCards();
    const idx = activeItems.findIndex((item) => item.num === num);
    if (idx >= 0) {
      targetAngle = idx;
      playSfx('tick');
      setTimeout(() => {
        const card = ringCarousel?.querySelector(`.ring-card-wrap[data-idx="${idx}"]`);
        if (card) {
          card.classList.add('is-flipped');
          playSfx('flip');
        }
      }, 620);
    }
  });

  /* ==========================================================================
     6. MACHINE 03: TRUE RADIAL INTERLOCKING HONEYCOMB SKILL TREE
     ========================================================================== */
  const honeycombNodes = document.getElementById('honeycombNodes');
  const honeycombTraces = document.getElementById('honeycombTraces');
  const hexInspectorText = document.getElementById('hexInspectorText');
  const skillPointsVal = document.getElementById('skillPointsVal');
  const hexReplayBtn = document.getElementById('hexReplayBtn');
  const hexClearBtn = document.getElementById('hexClearBtn');

  // Axial hex coordinates (q, r) around center (0, 0) in 6 radial sectors
  const CX = 480;
  const CY = 370;
  const HEX_SIZE = 54;

  function axialToPixel(q, r) {
    const x = CX + HEX_SIZE * (1.5 * q);
    const y = CY + HEX_SIZE * (Math.sqrt(3) * (r + q / 2));
    return { x, y };
  }

  const SKILL_NOTES = {
    aws: 'AWS Certified Cloud Practitioner · Core cloud platform across S3, Glue, EMR, Redshift & Lambda',
    databricks: 'Scaled distributed Apache Spark lakehouse pipelines across 27 enterprise applications',
    pyspark: '40× Oracle JDBC extraction speedup (2h → 3m) & 1–5M rows/batch ETL pipelines',
    gxp: 'Met GxP, legal-hold & retention controls across 10–20 regulated enterprise pipelines',
    airflow: 'Orchestrated resilient ETL DAGs with retries & alerting, cutting manual ops by 20%',
    redshift: 'Reduced enterprise warehouse query runtimes by 30–50% via execution-plan tuning',
    s3: 'Target lakehouse storage for reusable zero-code JDBC hydration framework',
    glue: 'Serverless ETL jobs, Data Catalog & Crawlers powering automated ingestion',
    lambda: 'Event-driven serverless ETL saving 10–15 hours/week of manual effort',
    stepf: 'Orchestrated serverless AWS ingestion & ETL state machines',
    emr: 'Distributed Spark batch processing for 10–20 curated analytics-ready datasets',
    delta: 'ACID-compliant Delta Lake tables maintaining consistency across 27 apps',
    cfn: 'CloudFormation IaC cutting release deployment time 3× (90m → 30m)',
    cw: 'CloudWatch monitoring & lineage cutting incident diagnosis 60–90m → 20–30m',
    iam: 'Least-privilege AWS IAM policies securing Lambda, Glue, and EMR workloads',
    jdbc: 'Configurable parallel JDBC partitioning & zero-code multi-DB hydration engine',
  };

  const HONEYCOMB_SKILLS = [
    // Inner Ring (6 core pillars — 1 per sector)
    { id: 'aws', q: 0, r: -1, name: 'AWS Cloud', max: 5, target: 5, parent: 'core' },
    { id: 'databricks', q: 1, r: -1, name: 'Databricks', max: 5, target: 5, cyan: true, parent: 'core' },
    { id: 'pyspark', q: 1, r: 0, name: 'PySpark', max: 5, target: 5, parent: 'core' },
    { id: 'gxp', q: 0, r: 1, name: 'GxP Gov', max: 5, target: 5, cyan: true, parent: 'core' },
    { id: 'airflow', q: -1, r: 1, name: 'Airflow', max: 5, target: 5, cyan: true, parent: 'core' },
    { id: 'redshift', q: -1, r: 0, name: 'Redshift', max: 5, target: 5, parent: 'core' },

    // Ring 2 & 3 — Sector 01: AWS (North)
    { id: 's3', q: 0, r: -2, name: 'AWS S3', max: 5, target: 5, parent: 'aws' },
    { id: 'glue', q: -1, r: -1, name: 'AWS Glue', max: 5, target: 5, parent: 'aws' },
    { id: 'lambda', q: 1, r: -2, name: 'Lambda', max: 5, target: 5, parent: 'aws' },
    { id: 'stepf', q: 0, r: -3, name: 'Step Funcs', max: 5, target: 5, cyan: true, parent: 's3' },
    { id: 'emr', q: -1, r: -2, name: 'AWS EMR', max: 5, target: 5, parent: 'glue' },

    // Sector 02: LAKEHOUSE (North-East)
    { id: 'delta', q: 2, r: -2, name: 'Delta Lake', max: 5, target: 5, cyan: true, parent: 'databricks' },
    { id: 'lakehouse', q: 2, r: -1, name: 'Lakehouse', max: 5, target: 5, parent: 'databricks' },
    { id: 'azure', q: 3, r: -2, name: 'Azure', max: 5, target: 4, cyan: true, parent: 'delta' },
    { id: 'gcp', q: 3, r: -1, name: 'GCP', max: 5, target: 4, cyan: true, parent: 'lakehouse' },

    // Sector 03: SPARK & LANGUAGES (South-East)
    { id: 'spark', q: 2, r: 0, name: 'Spark', max: 5, target: 5, parent: 'pyspark' },
    { id: 'python', q: 2, r: 1, name: 'Python', max: 5, target: 5, parent: 'pyspark' },
    { id: 'sql', q: 1, r: 1, name: 'SQL', max: 5, target: 5, parent: 'pyspark' },
    { id: 'hive', q: 3, r: 0, name: 'Hive / QL', max: 5, target: 4, parent: 'spark' },
    { id: 'bash', q: 3, r: 1, name: 'Unix Bash', max: 5, target: 4, parent: 'python' },

    // Sector 04: GOVERNANCE & SECURITY (South)
    { id: 'iam', q: 0, r: 2, name: 'AWS IAM', max: 5, target: 5, parent: 'gxp' },
    { id: 'dq', q: 1, r: 2, name: 'Auto DQ', max: 5, target: 5, parent: 'gxp' },
    { id: 'lineage', q: -1, r: 2, name: 'Lineage', max: 5, target: 5, parent: 'gxp' },
    { id: 'cw', q: 0, r: 3, name: 'CloudWatch', max: 5, target: 5, cyan: true, parent: 'iam' },

    // Sector 05: OPS & IAC (South-West)
    { id: 'cfn', q: -2, r: 2, name: 'CloudForm', max: 5, target: 5, cyan: true, parent: 'airflow' },
    { id: 'cicd', q: -2, r: 1, name: 'CI / CD', max: 5, target: 5, parent: 'airflow' },
    { id: 'informatica', q: -3, r: 2, name: 'Informatica', max: 5, target: 4, parent: 'cfn' },
    { id: 'jdbc', q: -3, r: 1, name: 'JDBC Core', max: 5, target: 5, cyan: true, parent: 'cicd' },

    // Sector 06: WAREHOUSES & DBS (North-West)
    { id: 'oracle', q: -2, r: 0, name: 'Oracle', max: 5, target: 5, parent: 'redshift' },
    { id: 'athena', q: -2, r: -1, name: 'Athena', max: 5, target: 5, parent: 'redshift' },
    { id: 'sqlsrv', q: -3, r: 0, name: 'SQL Server', max: 5, target: 5, parent: 'oracle' },
    { id: 'pg', q: -3, r: -1, name: 'PostgreSQL', max: 5, target: 4, parent: 'athena' },
  ];

  const SECTOR_LABELS = [
    { text: '01 · AWS', x: 480, y: 20 },
    { text: '02 · LAKEHOUSE', x: 830, y: 120 },
    { text: '03 · BIG DATA', x: 845, y: 540 },
    { text: '04 · GOVERNANCE', x: 480, y: 720 },
    { text: '05 · OPS & IAC', x: 118, y: 550 },
    { text: '06 · WAREHOUSE', x: 118, y: 145 },
  ];

  const POOL_MAX = 175;
  const levels = {};
  HONEYCOMB_SKILLS.forEach((s) => { levels[s.id] = 0; });
  let cascadeTimer = null;

  function remainingPool() {
    const spent = Object.values(levels).reduce((a, b) => a + b, 0);
    return Math.max(0, POOL_MAX - spent);
  }

  function updateInspector(spec) {
    if (!hexInspectorText || !spec) return;
    const lvl = levels[spec.id] || 0;
    const detail = SKILL_NOTES[spec.id] || 'Production data engineering stack deployed across enterprise pipelines';
    hexInspectorText.innerHTML = `<strong>${spec.name.toUpperCase()} (${lvl}/${spec.max})</strong> — ${detail}`;
  }

  function renderHoneycomb() {
    if (!honeycombNodes || !honeycombTraces) return;
    if (skillPointsVal) skillPointsVal.textContent = String(remainingPool());

    const posMap = { core: { x: CX, y: CY } };
    HONEYCOMB_SKILLS.forEach((s) => { posMap[s.id] = axialToPixel(s.q, s.r); });

    honeycombTraces.innerHTML = HONEYCOMB_SKILLS.map((s) => {
      const p1 = posMap[s.parent];
      const p2 = posMap[s.id];
      const lit = levels[s.id] > 0;
      const cls = lit ? (s.cyan ? 'trace-line is-lit-cyan' : 'trace-line is-lit') : 'trace-line';
      return `<line class="${cls}" x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" />`;
    }).join('');

    const labelsHtml = SECTOR_LABELS.map(
      (l) => `<span class="sector-tag-float" style="left:${l.x}px;top:${l.y}px">${l.text}</span>`
    ).join('');

    const coreHtml = `
      <button type="button" class="h-hex is-core" id="loadSkillsCore" style="left:${CX}px;top:${CY}px">
        <span class="h-name">LOAD</span>
        <span class="h-name">SKILLS</span>
      </button>
    `;

    const hexesHtml = HONEYCOMB_SKILLS.map((s) => {
      const { x, y } = posMap[s.id];
      const lvl = levels[s.id];
      const stateCls = lvl >= s.max ? 'is-mastered' : lvl > 0 ? 'is-partial' : '';
      return `
        <button type="button"
          class="h-hex ${s.cyan ? 'is-cyan' : ''} ${stateCls}"
          data-id="${s.id}"
          style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"
          title="Left-click allocate · Right-click refund">
          <span class="h-name">${s.name}</span>
          <span class="h-lvl">${lvl >= s.max ? '★ ' : ''}${lvl}/${s.max}</span>
        </button>
      `;
    }).join('');

    honeycombNodes.innerHTML = labelsHtml + coreHtml + hexesHtml;

    const coreBtn = document.getElementById('loadSkillsCore');
    if (coreBtn) coreBtn.addEventListener('click', runHexCascade);

    honeycombNodes.querySelectorAll('.h-hex[data-id]').forEach((btn) => {
      const id = btn.dataset.id;
      const spec = HONEYCOMB_SKILLS.find((x) => x.id === id);
      btn.addEventListener('pointerenter', () => updateInspector(spec));
      btn.addEventListener('click', () => {
        if (levels[id] < spec.max && remainingPool() > 0) {
          levels[id] += 1;
          playSfx('hex');
          renderHoneycomb();
        }
        updateInspector(spec);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (levels[id] > 0) {
          levels[id] -= 1;
          playSfx('tick');
          renderHoneycomb();
          updateInspector(spec);
        }
      });
    });
  }

  function clearHoneycomb() {
    clearInterval(cascadeTimer);
    HONEYCOMB_SKILLS.forEach((s) => { levels[s.id] = 0; });
    renderHoneycomb();
  }

  function runHexCascade() {
    clearHoneycomb();
    let idx = 0;
    cascadeTimer = setInterval(() => {
      if (idx >= HONEYCOMB_SKILLS.length) {
        clearInterval(cascadeTimer);
        return;
      }
      const s = HONEYCOMB_SKILLS[idx++];
      levels[s.id] = s.target;
      if (idx % 2 === 0) playSfx('hex');
      renderHoneycomb();
    }, 24);
  }

  if (hexReplayBtn) hexReplayBtn.addEventListener('click', runHexCascade);
  if (hexClearBtn) hexClearBtn.addEventListener('click', clearHoneycomb);
  window.addEventListener('workshop:cascadeSkills', runHexCascade);
  renderHoneycomb();

  const stackSec = document.getElementById('stack');
  if (stackSec && 'IntersectionObserver' in window) {
    let cascaded = false;
    new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !cascaded) {
          cascaded = true;
          runHexCascade();
        }
      },
      { threshold: 0.2 }
    ).observe(stackSec);
  }

  /* ==========================================================================
     7. CHARACTER-SCRAMBLE DECODING IN 04 · METHOD
     ========================================================================== */
  const methodSec = document.getElementById('method');
  if (methodSec && 'IntersectionObserver' in window) {
    let decoded = false;
    new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !decoded) {
          decoded = true;
          methodSec.querySelectorAll('.scramble-heading, .scramble-sub').forEach((el) => {
            runDecode(el, el.dataset.text || el.textContent);
          });
        }
      },
      { threshold: 0.2 }
    ).observe(methodSec);
  }

  /* ==========================================================================
     8. HOLD-ANYWHERE RADIAL NAVIGATION WHEEL
     ========================================================================== */
  const radialMenu = document.getElementById('radialMenu');
  const mobileRadialBtn = document.getElementById('mobileRadialBtn');
  let holdTimer = null;

  function openRadial(x, y) {
    if (!radialMenu) return;
    radialMenu.style.left = `${Math.max(130, Math.min(window.innerWidth - 130, x))}px`;
    radialMenu.style.top = `${Math.max(130, Math.min(window.innerHeight - 130, y))}px`;
    radialMenu.hidden = false;
    radialMenu.setAttribute('aria-hidden', 'false');
    playSfx('flip');
  }

  function closeRadial() {
    if (!radialMenu) return;
    radialMenu.hidden = true;
    radialMenu.setAttribute('aria-hidden', 'true');
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || rotorActive) return;
    if (e.target.closest('a, button, input, textarea, .ring-stage, .lattice-canvas, .radial-menu')) return;
    holdTimer = setTimeout(() => openRadial(e.clientX, e.clientY), 380);
  });

  window.addEventListener('pointerup', () => clearTimeout(holdTimer));
  window.addEventListener('pointermove', () => clearTimeout(holdTimer));

  if (radialMenu) {
    radialMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { closeRadial(); playSfx('tick'); }));
  }
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeRadial(); });
  document.addEventListener('click', (e) => {
    if (radialMenu && !radialMenu.hidden && !e.target.closest('.radial-menu') && !e.target.closest('#mobileRadialBtn')) {
      closeRadial();
    }
  });
  if (mobileRadialBtn) {
    mobileRadialBtn.addEventListener('click', () => {
      if (radialMenu && !radialMenu.hidden) closeRadial();
      else openRadial(window.innerWidth / 2, window.innerHeight / 2);
    });
  }

  /* ==========================================================================
     9. GRAVITATIONAL LENS TILE-SPIRAL FORM DISPATCH
     ========================================================================== */
  document.querySelectorAll('#needChips .chip-opt').forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
      playSfx('tick');
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formTileCanvas = document.getElementById('formTileCanvas');

  function runTileVortex(onComplete) {
    if (!formTileCanvas) {
      onComplete();
      return;
    }
    const rect = formTileCanvas.getBoundingClientRect();
    formTileCanvas.width = rect.width;
    formTileCanvas.height = rect.height;
    const ctx = formTileCanvas.getContext('2d');

    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    const TILE = 18;
    const tiles = [];

    for (let x = 44; x < rect.width - 44; x += TILE) {
      for (let y = 44; y < rect.height - 44; y += TILE) {
        const dx = x - cx;
        const dy = y - cy;
        tiles.push({
          angle: Math.atan2(dy, dx),
          radius: Math.hypot(dx, dy),
          size: TILE - 3,
          color: Math.random() < 0.72 ? '#f97316' : Math.random() < 0.6 ? '#22d3ee' : '#fde68a',
          speed: 0.08 + Math.random() * 0.06,
        });
      }
    }

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, formTileCanvas.width, formTileCanvas.height);

      let alive = 0;
      tiles.forEach((t) => {
        t.angle += t.speed * (1 + (220 / Math.max(t.radius, 18)) * 0.18);
        t.radius *= 0.915;
        if (t.radius > 4) {
          alive += 1;
          const px = cx + Math.cos(t.angle) * t.radius;
          const py = cy + Math.sin(t.angle) * t.radius;
          const scale = Math.min(1, t.radius / 140);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t.angle);
          ctx.fillStyle = t.color;
          ctx.globalAlpha = Math.min(0.95, scale + 0.15);
          ctx.fillRect(-t.size * scale * 0.5, -t.size * scale * 0.5, t.size * scale, t.size * scale);
          ctx.restore();
        }
      });

      if (alive > 0 && frame < 52) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, formTileCanvas.width, formTileCanvas.height);
        onComplete();
      }
    }
    step();
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cName')?.value.trim() || '';
      const email = document.getElementById('cEmail')?.value.trim() || '';
      const message = document.getElementById('cMessage')?.value.trim() || '';
      const topics = [...document.querySelectorAll('#needChips .chip-opt.is-selected')]
        .map((c) => c.dataset.val)
        .join(', ');

      contactForm.classList.add('is-vanished');
      window.dispatchEvent(new CustomEvent('workshop:vortexWarp'));
      playSfx('vortex');
      showToast('Slicing transmission into gravitational lens...');

      const subject = encodeURIComponent(`[It's Me] ${topics || 'Inquiry'} from ${name}`);
      const body = encodeURIComponent(`Hi Chinmay,\n\nFrom: ${name} (${email})\nTopics: ${topics || 'General'}\n\n${message}`);

      runTileVortex(() => {
        window.location.href = `mailto:chinmaythanekar.work@gmail.com?subject=${subject}&body=${body}`;
        contactForm.classList.remove('is-vanished');
      });
    });
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(`Ready: ${val}`);
      }
      playSfx('tick');
    });
  });

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
