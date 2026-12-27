(() => {
  /* ==========================================================================
     1. PROCEDURAL WEB AUDIO SYNTHESIZER (OPT-IN VIA HEADER TOGGLE)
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

  function playSfx(type = 'tick') {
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
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'flip') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === 'hex') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 + Math.random() * 260, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (type === 'lock') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'shatter' || type === 'vortex') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(type === 'vortex' ? 140 : 480, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'vortex' ? 520 : 65, now + 0.35);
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
     2. DARK / LIGHT WORKSHOP THEME TOGGLE
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const root = document.documentElement;
      const isLight = root.getAttribute('data-theme') === 'light';
      const next = isLight ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      themeToggle.setAttribute('aria-pressed', String(next === 'light'));
      playSfx('tick');
      showToast(next === 'light' ? 'Workshop: Daylight Mode' : 'Workshop: Night Mode');
    });
  }

  /* ==========================================================================
     3. CONDUCTOR CABLE PULSE & RIGHT-EDGE SECTION RAIL
     ========================================================================== */
  const conductorPulse = document.getElementById('conductorPulse');
  const railItems = document.querySelectorAll('#sectionRail .rail-item');
  const sections = document.querySelectorAll('.w-section');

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
      if (rect.top <= window.innerHeight * 0.42) {
        currentId = sec.id;
      }
    });

    railItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.section === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  window.addEventListener('resize', updateScrollChrome);
  updateScrollChrome();

  /* ==========================================================================
     4. MACHINE 01: 3D MAGNETIC RING CAROUSEL (DRAG + INERTIA + FLIP)
     ========================================================================== */
  const WORK_ITEMS = [
    {
      num: '001',
      year: '2025',
      disc: 'performance',
      cat: 'PERFORMANCE · PYSPARK JDBC',
      metric: '40×',
      title: 'Distributed Oracle Extraction Optimization',
      summary: 'Transformed a 2-hour 2M-row Oracle load into a 3-minute parallel PySpark extraction.',
      problem: 'Single-threaded JDBC retrieval of a 2-million-row Oracle dataset took 2 hours per run, jeopardizing downstream SLAs.',
      approach: 'Engineered configurable JDBC partitioning in PySpark to parallelize extraction evenly across Spark executors into AWS S3.',
      result: 'Cut extraction time from 2 hours to 3 minutes (40× speedup) and stabilized daily SLA compliance.',
      tags: ['PySpark', 'JDBC Partitioning', 'Oracle', 'AWS S3'],
    },
    {
      num: '002',
      year: '2025',
      disc: 'lakehouse',
      cat: 'LAKEHOUSE · DATABRICKS',
      metric: '27 APPS',
      title: 'Enterprise Lakehouse on Databricks & Delta Lake',
      summary: 'Scaled distributed Apache Spark pipelines maintaining ACID consistency across 27 enterprise apps.',
      problem: 'Fragmented enterprise systems risked schema drift and inconsistent analytical views across 27 applications.',
      approach: 'Designed and scaled unified Databricks & Delta Lake pipelines alongside AWS EMR/Glue batch ETL across AWS & Azure.',
      result: 'Maintained enterprise-wide consistency and delivered 10–20 curated analytics datasets (1–5M rows/batch) to 3–5 consumers.',
      tags: ['Databricks', 'Delta Lake', 'Apache Spark', 'AWS EMR', 'AWS Glue'],
    },
    {
      num: '003',
      year: '2024',
      disc: 'lakehouse',
      cat: 'FRAMEWORK · ZERO-CODE ETL',
      metric: '0 CODE',
      title: 'Reusable Config-Driven JDBC Hydration Framework',
      summary: 'Metadata-driven ingestion engine onboarding Oracle, MySQL & SQL Server into S3 with zero code changes.',
      problem: 'Every new client database onboarding previously required bespoke ingestion code and repetitive QA cycles.',
      approach: 'Architected a reusable, configuration-driven JDBC hydration framework abstracting connectors, partitioning, and target schemas.',
      result: 'Accelerated multi-client onboarding into AWS S3 with zero per-client code changes.',
      tags: ['Python', 'PySpark', 'AWS S3', 'Oracle / MySQL / SQL Server'],
    },
    {
      num: '004',
      year: '2024',
      disc: 'performance',
      cat: 'WAREHOUSE · SQL TUNING',
      metric: '30–50%',
      title: 'Enterprise SQL & Redshift Execution-Plan Tuning',
      summary: 'Cut enterprise warehouse query runtimes by 30–50% across Redshift, Oracle, MySQL & SQL Server.',
      problem: 'Heavy analytical queries and legacy stored procedures caused warehouse bottlenecks and delayed reporting.',
      approach: 'Analyzed execution plans, redesigned join strategies, partitioning, and refactored complex SQL & stored procedures.',
      result: 'Achieved 30–50% faster query runtimes across multi-engine enterprise data warehouse workloads.',
      tags: ['Amazon Redshift', 'SQL', 'Oracle', 'SQL Server', 'Execution Plans'],
    },
    {
      num: '005',
      year: '2025',
      disc: 'governance',
      cat: 'GOVERNANCE · GXP & IAM',
      metric: '10–20 GXP',
      title: 'Regulated GxP Governance & Least-Privilege IAM',
      summary: 'Automated DQ rules, legal-hold, retention, lineage & least-privilege IAM across regulated pipelines.',
      problem: 'Regulated workloads demanded airtight GxP auditability, legal-hold enforcement, and fast root-cause debugging.',
      approach: 'Built automated data quality validation, CloudWatch lineage/alerting, and least-privilege IAM across Lambda, Glue & EMR.',
      result: 'Full GxP compliance across 10–20 regulated pipelines and diagnosis time cut from 60–90m to 20–30m.',
      tags: ['GxP Compliance', 'AWS IAM', 'CloudWatch', 'Automated DQ', 'Lineage'],
    },
    {
      num: '006',
      year: '2025',
      disc: 'governance',
      cat: 'DEVOPS · SERVERLESS & IAC',
      metric: '10–15h/wk',
      title: 'Serverless AWS Automation, Airflow & CloudFormation',
      summary: 'Automated event-driven ETL saving 10–15 hrs/wk and cut CI/CD releases from 90m to 30m.',
      problem: 'Manual pipeline runs, 90-minute deployments, and fragile dependencies created high operational toil.',
      approach: 'Orchestrated resilient Airflow DAGs (retries/alerts), automated serverless flows with Lambda & Step Functions, and codified infra in CloudFormation.',
      result: 'Saved 10–15 hrs/week, reduced manual intervention by 20%, and sped up deployments 3× (90m → 30m).',
      tags: ['AWS Lambda', 'Step Functions', 'Apache Airflow', 'CloudFormation', 'CI/CD'],
    },
    {
      num: '007',
      year: '2023',
      disc: 'research',
      cat: 'PUBLICATION · GOOGLE SCHOLAR',
      metric: '60 CITES',
      title: 'Face Recognition-Based Attendance System',
      summary: 'Peer-reviewed computer vision research paper published April 2023, cited 60 times on Google Scholar.',
      problem: 'Manual attendance tracking is error-prone and time-consuming across academic and institutional environments.',
      approach: 'Designed and published an automated computer vision face-recognition attendance pipeline with real-time identity matching.',
      result: 'Published April 2023 and recognized across the academic community with 60 Google Scholar citations.',
      tags: ['Computer Vision', 'Python', 'Published April 2023', '60 Citations'],
    },
  ];

  const ringCarousel = document.getElementById('ringCarousel');
  const ringStage = document.getElementById('ringStage');
  const ringCounter = document.getElementById('ringCounter');
  const discButtons = document.querySelectorAll('#disciplineFilters .disc-btn');
  const btnPrev = document.getElementById('ringPrev');
  const btnNext = document.getElementById('ringNext');

  let activeItems = [...WORK_ITEMS];
  let ringAngle = 0; // continuous index float
  let targetAngle = 0;
  let velocity = 0;
  let isDraggingRing = false;
  let dragStartX = 0;
  let lastDragX = 0;
  let dragDistance = 0;

  function renderRingCards() {
    if (!ringCarousel) return;
    ringCarousel.innerHTML = activeItems
      .map(
        (item, idx) => `
      <div class="ring-card-wrap" data-idx="${idx}">
        <div class="ring-card-inner">
          <div class="ring-face ring-front">
            <div class="rc-top">
              <span class="rc-num">${item.num}</span>
              <span>${item.year}</span>
            </div>
            <div class="rc-metric-hero">${item.metric}</div>
            <div class="rc-cat">${item.cat}</div>
            <h3>${item.title}</h3>
            <p class="rc-summary">${item.summary}</p>
            <div class="rc-tags">
              ${item.tags.map((t) => `<span class="rc-tag">${t}</span>`).join('')}
            </div>
            <button type="button" class="flip-btn" data-flip="1">TURN OVER ↻</button>
          </div>
          <div class="ring-face ring-back">
            <div class="rc-top">
              <span class="rc-num">${item.num} // DOSSIER</span>
              <span>${item.year}</span>
            </div>
            <div class="back-block"><strong>PROBLEM</strong>${item.problem}</div>
            <div class="back-block"><strong>APPROACH</strong>${item.approach}</div>
            <div class="back-block"><strong>RESULT</strong>${item.result}</div>
            <button type="button" class="flip-btn" data-flip="1" style="margin-top:auto;">BACK TO FRONT ↺</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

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
        // Center clicked side card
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
      // Shortest wrap around ring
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
      if (!isFront) card.classList.remove('is-flipped');
    });

    if (ringCounter) {
      ringCounter.textContent = `${frontIdx + 1} OF ${n}`;
    }
  }

  function tickRing() {
    requestAnimationFrame(tickRing);
    if (!isDraggingRing) {
      ringAngle += velocity;
      velocity *= 0.9;
      if (Math.abs(velocity) < 0.002) {
        velocity = 0;
        const diff = targetAngle - ringAngle;
        ringAngle += diff * 0.14;
      } else {
        targetAngle = Math.round(ringAngle);
      }
    }
    layoutRing();
  }
  tickRing();

  if (ringStage) {
    ringStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDraggingRing = true;
      dragStartX = e.clientX;
      lastDragX = e.clientX;
      dragDistance = 0;
      velocity = 0;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingRing) return;
      const dx = e.clientX - lastDragX;
      dragDistance += Math.abs(dx);
      lastDragX = e.clientX;
      const deltaIdx = -dx / 220;
      ringAngle += deltaIdx;
      velocity = deltaIdx * 0.65;
      targetAngle = Math.round(ringAngle);
      window.dispatchEvent(new CustomEvent('workshop:ringVelocity', { detail: { velocity: dx } }));
    });

    window.addEventListener('pointerup', () => {
      if (!isDraggingRing) return;
      isDraggingRing = false;
      targetAngle = Math.round(ringAngle + velocity * 3.5);
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      targetAngle = Math.round(targetAngle) - 1;
      playSfx('tick');
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      targetAngle = Math.round(targetAngle) + 1;
      playSfx('tick');
    });
  }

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

  /* ==========================================================================
     5. MACHINE 03: INTERACTIVE 6-SECTOR HEX SKILL BOARD
     ========================================================================== */
  const HEX_SECTORS = [
    {
      code: '01 · AWS',
      skills: [
        { name: 'AWS S3', max: 5, target: 5 },
        { name: 'AWS Glue', max: 5, target: 5 },
        { name: 'AWS EMR', max: 5, target: 5 },
        { name: 'AWS Lambda', max: 5, target: 5 },
        { name: 'Step Funcs', max: 5, target: 5, cyan: true },
        { name: 'CloudForm', max: 5, target: 5, cyan: true },
      ],
    },
    {
      code: '02 · LAKE',
      skills: [
        { name: 'Databricks', max: 5, target: 5, cyan: true },
        { name: 'Delta Lake', max: 5, target: 5, cyan: true },
        { name: 'Data Lakes', max: 5, target: 5 },
        { name: 'Lakehouse', max: 5, target: 5 },
        { name: 'Azure', max: 5, target: 4 },
        { name: 'GCP', max: 5, target: 4 },
      ],
    },
    {
      code: '03 · SPARK',
      skills: [
        { name: 'PySpark', max: 5, target: 5 },
        { name: 'Spark', max: 5, target: 5 },
        { name: 'Python', max: 5, target: 5 },
        { name: 'SQL', max: 5, target: 5 },
        { name: 'Hive / QL', max: 5, target: 4 },
        { name: 'Bash / Unix', max: 5, target: 4 },
      ],
    },
    {
      code: '04 · GOV',
      skills: [
        { name: 'GxP Comp.', max: 5, target: 5, cyan: true },
        { name: 'Auto DQ', max: 5, target: 5 },
        { name: 'Lineage', max: 5, target: 5 },
        { name: 'AWS IAM', max: 5, target: 5 },
        { name: 'Legal Hold', max: 5, target: 5 },
        { name: 'CloudWatch', max: 5, target: 5 },
      ],
    },
    {
      code: '05 · OPS',
      skills: [
        { name: 'Airflow', max: 5, target: 5, cyan: true },
        { name: 'Informatica', max: 5, target: 4 },
        { name: 'CI / CD', max: 5, target: 5 },
        { name: 'Git', max: 5, target: 5 },
        { name: 'JIRA / Agile', max: 5, target: 5 },
        { name: 'JDBC Frame', max: 5, target: 5 },
      ],
    },
    {
      code: '06 · DB',
      skills: [
        { name: 'Redshift', max: 5, target: 5 },
        { name: 'Athena', max: 5, target: 5 },
        { name: 'Oracle', max: 5, target: 5 },
        { name: 'SQL Server', max: 5, target: 5 },
        { name: 'PostgreSQL', max: 5, target: 4 },
        { name: 'MySQL / TD', max: 5, target: 4 },
      ],
    },
  ];

  const hexBoard = document.getElementById('hexBoard');
  const skillPointsVal = document.getElementById('skillPointsVal');
  const hexReplayBtn = document.getElementById('hexReplayBtn');
  const hexClearBtn = document.getElementById('hexClearBtn');

  const TOTAL_POOL = 180;
  let skillState = HEX_SECTORS.map((s) => s.skills.map(() => 0));
  let cascadeTimer = null;

  function calcRemainingPool() {
    let spent = 0;
    skillState.forEach((sec) => sec.forEach((v) => { spent += v; }));
    return Math.max(0, TOTAL_POOL - spent);
  }

  function renderHexBoard() {
    if (!hexBoard) return;
    if (skillPointsVal) skillPointsVal.textContent = String(calcRemainingPool());

    hexBoard.innerHTML = `
      <div class="hex-center-wrap">
        <button type="button" class="hex-core-btn" id="loadSkillsCore">
          <span>LOAD</span>
          <span>SKILLS</span>
        </button>
      </div>
      <div class="hex-sectors-grid">
        ${HEX_SECTORS.map(
          (sec, sIdx) => `
          <div class="hex-sector">
            <div class="sector-head">
              <span>${sec.code}</span>
              <span>${skillState[sIdx].reduce((a, b) => a + b, 0)} / ${sec.skills.length * 5}</span>
            </div>
            <div class="hex-cells">
              ${sec.skills
                .map((sk, kIdx) => {
                  const lvl = skillState[sIdx][kIdx];
                  const isMastered = lvl >= sk.max;
                  return `
                    <button type="button"
                      class="hex-cell ${sk.cyan ? 'is-cyan' : ''} ${isMastered ? 'is-mastered' : ''}"
                      data-s="${sIdx}" data-k="${kIdx}"
                      title="Left-click to allocate · Right-click to refund">
                      <span class="hex-name">${sk.name}</span>
                      <span class="hex-lvl">${isMastered ? '★ ' : ''}${lvl}/${sk.max}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        ).join('')}
      </div>
    `;

    const coreBtn = document.getElementById('loadSkillsCore');
    if (coreBtn) coreBtn.addEventListener('click', runHexCascade);

    hexBoard.querySelectorAll('.hex-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const s = Number(cell.dataset.s);
        const k = Number(cell.dataset.k);
        if (skillState[s][k] < HEX_SECTORS[s].skills[k].max && calcRemainingPool() > 0) {
          skillState[s][k] += 1;
          playSfx('hex');
          renderHexBoard();
        }
      });

      cell.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const s = Number(cell.dataset.s);
        const k = Number(cell.dataset.k);
        if (skillState[s][k] > 0) {
          skillState[s][k] -= 1;
          playSfx('tick');
          renderHexBoard();
        }
      });
    });
  }

  function clearHexBoard() {
    clearInterval(cascadeTimer);
    skillState = HEX_SECTORS.map((s) => s.skills.map(() => 0));
    renderHexBoard();
  }

  function runHexCascade() {
    clearHexBoard();
    const queue = [];
    HEX_SECTORS.forEach((sec, sIdx) => {
      sec.skills.forEach((sk, kIdx) => {
        queue.push({ sIdx, kIdx, target: sk.target });
      });
    });

    let ptr = 0;
    cascadeTimer = setInterval(() => {
      if (ptr >= queue.length) {
        clearInterval(cascadeTimer);
        return;
      }
      const item = queue[ptr++];
      skillState[item.sIdx][item.kIdx] = item.target;
      if (ptr % 3 === 0) playSfx('hex');
      renderHexBoard();
    }, 28);
  }

  if (hexReplayBtn) hexReplayBtn.addEventListener('click', runHexCascade);
  if (hexClearBtn) hexClearBtn.addEventListener('click', clearHexBoard);

  renderHexBoard();

  // Auto-cascade once when user scrolls to Stack section
  const stackSec = document.getElementById('stack');
  if (stackSec && 'IntersectionObserver' in window) {
    let cascadedOnce = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !cascadedOnce) {
          cascadedOnce = true;
          runHexCascade();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(stackSec);
  }

  /* ==========================================================================
     6. CHARACTER-SCRAMBLE DECODING IN 04 · METHOD
     ========================================================================== */
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/#';
  function scrambleElement(el) {
    const final = el.dataset.text || el.textContent;
    let iter = 0;
    const id = setInterval(() => {
      el.textContent = final
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < iter) return final[idx];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      iter += 0.9;
      if (iter >= final.length) {
        el.textContent = final;
        clearInterval(id);
      }
    }, 26);
  }

  const methodSec = document.getElementById('method');
  if (methodSec && 'IntersectionObserver' in window) {
    let decoded = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !decoded) {
          decoded = true;
          methodSec.querySelectorAll('.scramble-heading, .scramble-sub').forEach(scrambleElement);
        }
      },
      { threshold: 0.2 }
    );
    io.observe(methodSec);
  }

  /* ==========================================================================
     7. HOLD-ANYWHERE RADIAL NAVIGATION WHEEL
     ========================================================================== */
  const radialMenu = document.getElementById('radialMenu');
  const mobileRadialBtn = document.getElementById('mobileRadialBtn');
  let holdTimer = null;

  function openRadial(x, y) {
    if (!radialMenu) return;
    const clampedX = Math.max(130, Math.min(window.innerWidth - 130, x));
    const clampedY = Math.max(130, Math.min(window.innerHeight - 130, y));
    radialMenu.style.left = `${clampedX}px`;
    radialMenu.style.top = `${clampedY}px`;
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
    if (e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, .ring-stage, .lattice-canvas, .radial-menu')) return;
    holdTimer = setTimeout(() => {
      openRadial(e.clientX, e.clientY);
    }, 380);
  });

  window.addEventListener('pointerup', () => clearTimeout(holdTimer));
  window.addEventListener('pointermove', () => clearTimeout(holdTimer));

  if (radialMenu) {
    radialMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeRadial();
        playSfx('tick');
      });
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeRadial();
  });

  document.addEventListener('click', (e) => {
    if (radialMenu && !radialMenu.hidden && !e.target.closest('.radial-menu') && !e.target.closest('#mobileRadialBtn')) {
      closeRadial();
    }
  });

  if (mobileRadialBtn) {
    mobileRadialBtn.addEventListener('click', () => {
      if (radialMenu && !radialMenu.hidden) {
        closeRadial();
      } else {
        openRadial(window.innerWidth / 2, window.innerHeight / 2);
      }
    });
  }

  /* ==========================================================================
     8. CONTACT FORM GRAVITATIONAL LENS DISPATCH & COPY BUTTONS
     ========================================================================== */
  const needChips = document.querySelectorAll('#needChips .chip-opt');
  needChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
      playSfx('tick');
    });
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cName')?.value.trim() || '';
      const email = document.getElementById('cEmail')?.value.trim() || '';
      const message = document.getElementById('cMessage')?.value.trim() || '';
      const topics = [...document.querySelectorAll('#needChips .chip-opt.is-selected')]
        .map((c) => c.dataset.val)
        .join(', ');

      contactForm.classList.add('is-lensing');
      window.dispatchEvent(new CustomEvent('workshop:vortexWarp'));
      playSfx('vortex');
      showToast('Dispatching through gravitational lens...');

      const subject = encodeURIComponent(`[It's Me] ${topics || 'Inquiry'} from ${name}`);
      const body = encodeURIComponent(`Hi Chinmay,\n\nFrom: ${name} (${email})\nTopics: ${topics || 'General'}\n\n${message}`);

      setTimeout(() => {
        window.location.href = `mailto:chinmaythanekar.work@gmail.com?subject=${subject}&body=${body}`;
        contactForm.classList.remove('is-lensing');
      }, 650);
    });
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  document.querySelectorAll('.dc-action[data-copy]').forEach((btn) => {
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
