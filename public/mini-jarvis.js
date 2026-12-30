(() => {
  /* ==========================================================================
     MINI-J.A.R.V.I.S. — ZERO-KEY VOICE & KNOWLEDGE HUD FOR CHINMAY THANEKAR
     ========================================================================== */
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasTTS = 'speechSynthesis' in window;

  const KNOWLEDGE_BASE = [
    {
      id: 'greeting',
      keywords: ['hello', 'hi', 'hey', 'jarvis', 'who are you', 'what are you', 'introduce yourself'],
      reply:
        "Good day. I am Mini-J.A.R.V.I.S., Mr. Chinmay Thanekar's dedicated portfolio assistant. Ask me—by voice or text—about his 4.4 years in Data Engineering, his 40× Oracle optimization, Databricks lakehouse work, tech stack, research publication, or how to reach him.",
      actions: [
        { label: '40× Oracle Speedup', prompt: 'Tell me about his 40x Oracle optimization' },
        { label: 'Tech Stack', prompt: 'What is his tech stack?' },
      ],
    },
    {
      id: 'about',
      keywords: ['who is chinmay', 'about chinmay', 'about him', 'summary', 'profile', 'background', 'overview', 'tell me about', 'location', 'where is he', 'pune'],
      reply:
        'Chinmay Thanekar is a Data Engineer based in Pune, India with 4.4 years of experience at Cognizant Technology Solutions. He specializes in AWS Cloud, Databricks, Delta Lake, PySpark, Python, and SQL—architecting scalable lakehouses across 27 enterprise apps, cutting a 2M-row Oracle extract from 2 hours to 3 minutes (40×), and delivering GxP-regulated pipelines.',
      scrollTo: 'start',
      actions: [
        { label: 'Download Resume PDF', href: '/Chinmay_Thanekar_Data_Engineer_Resume.pdf?download=1', download: true },
        { label: 'View Experience', scrollTo: 'experience' },
      ],
    },
    {
      id: 'oracle_40x',
      keywords: ['40x', '40×', 'oracle', 'jdbc', 'partition', 'extraction', '2 hours', '3 minutes', 'fastest', 'bottleneck', '2 million'],
      reply:
        'One of Mr. Thanekar\'s signature achievements: he cut a 2-million-row Oracle extraction from 2 hours down to 3 minutes—a 40× speedup—by redesigning ingestion with configurable parallel JDBC partitioning in PySpark into AWS S3. I\'ve rotated the 3D Work Ring to Tablet 001 and opened its dossier for you.',
      scrollTo: 'work',
      focusWorkNum: '001',
      actions: [{ label: 'Inspect Tablet 001', scrollTo: 'work', focusWorkNum: '001' }],
    },
    {
      id: 'lakehouse_27',
      keywords: ['databricks', 'delta', 'delta lake', 'lakehouse', '27', 'apps', 'applications', 'emr', 'glue', 'datasets', 'curated', 'azure'],
      reply:
        'At Cognizant, Chinmay maintained ACID data consistency across 27 enterprise applications using Apache Spark on Databricks and Delta Lake, and delivered 10–20 curated analytics-ready datasets (1–5M rows per batch) to 3–5 downstream consumers across AWS EMR, Glue, S3, Redshift, and Azure. Bringing Tablet 002 forward now.',
      scrollTo: 'work',
      focusWorkNum: '002',
      actions: [{ label: 'Inspect Tablet 002', scrollTo: 'work', focusWorkNum: '002' }],
    },
    {
      id: 'hydration_framework',
      keywords: ['framework', 'hydration', 'reusable', 'zero code', 'zero-code', 'onboarding', 'mysql', 'config', 'configuration'],
      reply:
        'Chinmay engineered a reusable, configuration-driven JDBC ingestion (hydration) framework that enabled multiple client onboarding projects to load Oracle, MySQL, and SQL Server tables into AWS S3 with zero code changes. Pulling up Tablet 003.',
      scrollTo: 'work',
      focusWorkNum: '003',
      actions: [{ label: 'Inspect Tablet 003', scrollTo: 'work', focusWorkNum: '003' }],
    },
    {
      id: 'sql_tuning',
      keywords: ['sql', 'redshift', 'query', 'tuning', 'performance', '30', '50', 'warehouse', 'stored procedure', 'execution plan', 'sql server', 'teradata', 'postgresql'],
      reply:
        'Through deep execution-plan analysis and refactored stored procedures, Chinmay reduced enterprise query runtimes by 30–50% across Amazon Redshift, Oracle, MySQL, and SQL Server workloads. Flipping Tablet 004 open for the full breakdown.',
      scrollTo: 'work',
      focusWorkNum: '004',
      actions: [{ label: 'Inspect Tablet 004', scrollTo: 'work', focusWorkNum: '004' }],
    },
    {
      id: 'governance_gxp',
      keywords: ['gxp', 'governance', 'compliance', 'security', 'iam', 'legal hold', 'retention', 'quality', 'dq', 'lineage', 'cloudwatch', 'monitoring', 'diagnosis', 'regulated'],
      reply:
        'Across 10–20 regulated pipelines, Chinmay implemented GxP, legal-hold, and retention governance frameworks, automated data quality validation, and least-privilege AWS IAM policies for Lambda, Glue, and EMR—cutting production issue diagnosis time from 60–90 minutes down to 20–30 minutes via CloudWatch and lineage tracking. Opening Tablet 005.',
      scrollTo: 'work',
      focusWorkNum: '005',
      actions: [{ label: 'Inspect Tablet 005', scrollTo: 'work', focusWorkNum: '005' }],
    },
    {
      id: 'serverless_devops',
      keywords: ['serverless', 'lambda', 'step functions', 'airflow', 'orchestration', 'cloudformation', 'iac', 'ci/cd', 'cicd', 'deployment', '90', '30 minutes', 'automation', 'hours'],
      reply:
        'Chinmay saved 10–15 hours per week via event-driven serverless automation (AWS Lambda, Step Functions, Glue), cut manual intervention by 20% with Apache Airflow DAGs, and cut release deployment times 3×—from 90 minutes to 30 minutes—using CloudFormation IaC and CI/CD pipelines. Opening Tablet 006.',
      scrollTo: 'work',
      focusWorkNum: '006',
      actions: [{ label: 'Inspect Tablet 006', scrollTo: 'work', focusWorkNum: '006' }],
    },
    {
      id: 'publication',
      keywords: ['publication', 'paper', 'research', 'google scholar', 'citation', 'citations', '60', 'face recognition', 'attendance', 'published'],
      reply:
        'In April 2023, Chinmay published "Face Recognition-Based Attendance System"—an applied computer vision paper that has earned 60 citations on Google Scholar. Bringing Tablet 007 to the front.',
      scrollTo: 'work',
      focusWorkNum: '007',
      actions: [{ label: 'Inspect Tablet 007', scrollTo: 'work', focusWorkNum: '007' }],
    },
    {
      id: 'experience',
      keywords: ['experience', 'cognizant', 'work history', 'career', 'years', 'role', 'job', 'associate', 'company', 'tenure'],
      reply:
        'Chinmay has 4.4 years of production experience at Cognizant Technology Solutions India Pvt Ltd (July 2022 – Present, Pune) as a Data Engineer, Associate—working in onsite-offshore delivery across enterprise AWS/Azure lakehouses, Databricks, PySpark, Redshift, Airflow, and GxP-regulated pipelines.',
      scrollTo: 'experience',
      actions: [{ label: 'Jump to 02 · EXPERIENCE', scrollTo: 'experience' }],
    },
    {
      id: 'skills',
      keywords: ['skill', 'skills', 'stack', 'tech stack', 'tools', 'languages', 'python', 'pyspark', 'spark', 'aws', 'gcp', 'hive', 'bash', 'informatica'],
      reply:
        'Mr. Thanekar\'s stack spans 6 domains: AWS Cloud (S3, Glue, EMR, Redshift, Athena, Lambda, Step Functions, IAM, CloudWatch, CloudFormation), Lakehouse (Databricks, Delta Lake, Azure, GCP), Big Data (Apache Spark, PySpark, Python, SQL, Hive, Bash), Governance (GxP, Auto DQ, Lineage), Orchestration & DevOps (Airflow, Informatica, CI/CD, Git), and Databases (Redshift, Oracle, SQL Server, MySQL, PostgreSQL, Teradata). Illuminating the Honeycomb Skill Tree now.',
      scrollTo: 'stack',
      cascadeSkills: true,
      actions: [{ label: 'Illuminate Honeycomb', scrollTo: 'stack', cascadeSkills: true }],
    },
    {
      id: 'education_cert',
      keywords: ['education', 'degree', 'college', 'ycce', 'nagpur', 'certification', 'certified', 'aws certified', 'cloud practitioner', 'b.e', 'electronics'],
      reply:
        'Chinmay holds a B.E. in Electronics & Telecommunication Engineering from Yeshwantrao Chavan College of Engineering (YCCE), Nagpur (2018–2022), and is an AWS Certified Cloud Practitioner.',
      scrollTo: 'experience',
      actions: [{ label: 'View Credentials', scrollTo: 'experience' }],
    },
    {
      id: 'why_hire',
      keywords: ['why hire', 'strength', 'strengths', 'stand out', 'best', 'impressive', 'hiring', 'recruiter', 'interview', 'available', 'availability'],
      reply:
        'Three reasons hiring teams value Chinmay: (1) Quantified performance engineering—40× faster Oracle extraction and 30–50% faster warehouse SQL; (2) Enterprise scale & compliance—27 apps on Databricks/Delta Lake and 10–20 GxP-regulated pipelines; (3) Full-lifecycle ownership—from zero-code Python/PySpark frameworks to Airflow, CloudFormation IaC, and CI/CD.',
      actions: [
        { label: 'Download Resume PDF', href: '/Chinmay_Thanekar_Data_Engineer_Resume.pdf?download=1', download: true },
        { label: 'Contact Chinmay', scrollTo: 'contact' },
      ],
    },
    {
      id: 'contact_resume',
      keywords: ['contact', 'email', 'phone', 'number', 'call', 'reach', 'linkedin', 'github', 'resume', 'cv', 'download', 'hire'],
      reply:
        'You can reach Chinmay directly at chinmaythanekar.work@gmail.com or +91-9850778933, connect on LinkedIn (linkedin.com/in/ChinmayThanekar) or GitHub (github.com/ChinmayThanekar), or download his Resume PDF right here.',
      scrollTo: 'contact',
      actions: [
        { label: 'Download Resume PDF', href: '/Chinmay_Thanekar_Data_Engineer_Resume.pdf?download=1', download: true },
        { label: 'Copy Email', copy: 'chinmaythanekar.work@gmail.com' },
        { label: 'Open LinkedIn', href: 'https://www.linkedin.com/in/ChinmayThanekar' },
      ],
    },
  ];

  function resolveAnswer(rawInput) {
    const q = rawInput.toLowerCase().trim();
    if (!q) return null;

    let best = null;
    let bestScore = 0;

    KNOWLEDGE_BASE.forEach((entry) => {
      let score = 0;
      entry.keywords.forEach((kw) => {
        if (q.includes(kw)) {
          score += kw.includes(' ') ? 3.5 : kw.length >= 6 ? 2.4 : 1.5;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });

    if (best && bestScore >= 1.5) return best;

    return {
      id: 'fallback',
      reply:
        "I don't have that specific detail on file for Mr. Thanekar—I never fabricate facts. You can ask me about his 40× Oracle extraction, Databricks lakehouse work, tech stack, GxP governance, 60-citation publication, or reach him directly via email.",
      actions: [
        { label: 'Email Chinmay', href: 'mailto:chinmaythanekar.work@gmail.com' },
        { label: 'Download Resume PDF', href: '/Chinmay_Thanekar_Data_Engineer_Resume.pdf?download=1', download: true },
      ],
    };
  }

  /* ==========================================================================
     BRITISH J.A.R.V.I.S. VOICE SYNTHESIS + SPEECH RECOGNITION
     ========================================================================== */
  let voiceRepliesOn = true;
  let preferredVoice = null;
  let isListening = false;
  let recognition = null;

  function pickBritishVoice() {
    if (!hasTTS) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const priorityNames = ['Google UK English Male', 'Daniel', 'Arthur', 'Microsoft George', 'Microsoft Ryan'];
    for (const name of priorityNames) {
      const hit = voices.find((v) => v.name.includes(name));
      if (hit) return hit;
    }
    return voices.find((v) => v.lang === 'en-GB') || voices.find((v) => v.lang.startsWith('en')) || voices[0];
  }

  if (hasTTS) {
    preferredVoice = pickBritishVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      preferredVoice = pickBritishVoice();
    };
  }

  /* ==========================================================================
     BUILD FLOATING MINI-J.A.R.V.I.S. HUD DOM
     ========================================================================== */
  const orb = document.createElement('button');
  orb.type = 'button';
  orb.className = 'jarvis-orb';
  orb.id = 'jarvisOrb';
  orb.setAttribute('aria-label', 'Open Mini-J.A.R.V.I.S. Assistant');
  orb.innerHTML = `
    <span class="jarvis-orb-ring" aria-hidden="true"></span>
    <span class="jarvis-orb-core">J</span>
    <span class="jarvis-orb-tag">ASK J.A.R.V.I.S.</span>
  `;

  const panel = document.createElement('aside');
  panel.className = 'jarvis-panel';
  panel.id = 'jarvisPanel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Mini-J.A.R.V.I.S. Assistant Console');
  panel.innerHTML = `
    <div class="jp-header">
      <div class="jp-id">
        <div class="jp-wave" id="jpWave" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <div>
          <strong>MINI-J.A.R.V.I.S.</strong>
          <span class="jp-status" id="jpStatus">ONLINE · VOICE &amp; TEXT</span>
        </div>
      </div>
      <div class="jp-head-actions">
        <button type="button" class="jp-icon-btn" id="jpVoiceToggle" aria-pressed="true" title="Toggle Voice Replies">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
          </svg>
        </button>
        <button type="button" class="jp-icon-btn" id="jpClose" aria-label="Close Mini-J.A.R.V.I.S.">×</button>
      </div>
    </div>

    <div class="jp-messages" id="jpMessages" role="log" aria-live="polite"></div>

    <div class="jp-quick-row" id="jpQuickRow">
      <button type="button" class="jp-chip" data-q="Tell me about his 40x Oracle optimization">40× Oracle</button>
      <button type="button" class="jp-chip" data-q="What is his tech stack?">Tech Stack</button>
      <button type="button" class="jp-chip" data-q="Why hire Chinmay?">Why Hire?</button>
      <button type="button" class="jp-chip" data-q="Tell me about his publication">60 Citations</button>
      <button type="button" class="jp-chip" data-q="How can I contact him or download his resume?">Contact &amp; CV</button>
    </div>

    <form class="jp-input-bar" id="jpForm">
      <button type="button" class="jp-mic-btn" id="jpMicBtn" title="${SpeechRec ? 'Speak to Mini-J.A.R.V.I.S.' : 'Voice input unsupported in this browser'}" ${SpeechRec ? '' : 'disabled'}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
          <line x1="12" y1="19" x2="12" y2="23"></line>
          <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
      </button>
      <input type="text" id="jpInput" placeholder="Ask anything about Chinmay..." autocomplete="off" />
      <button type="submit" class="jp-send-btn" aria-label="Send question">→</button>
    </form>
  `;

  document.body.appendChild(orb);
  document.body.appendChild(panel);

  const jpMessages = document.getElementById('jpMessages');
  const jpForm = document.getElementById('jpForm');
  const jpInput = document.getElementById('jpInput');
  const jpMicBtn = document.getElementById('jpMicBtn');
  const jpVoiceToggle = document.getElementById('jpVoiceToggle');
  const jpClose = document.getElementById('jpClose');
  const jpWave = document.getElementById('jpWave');
  const jpStatus = document.getElementById('jpStatus');

  function setHudState(state, label) {
    jpWave.classList.remove('is-speaking', 'is-listening');
    if (state === 'speaking') jpWave.classList.add('is-speaking');
    if (state === 'listening') jpWave.classList.add('is-listening');
    jpStatus.textContent = label;
  }

  function speak(text) {
    if (!hasTTS || !voiceRepliesOn) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/×/g, ' times '));
    preferredVoice = preferredVoice || pickBritishVoice();
    if (preferredVoice) utter.voice = preferredVoice;
    utter.rate = 1.03;
    utter.pitch = 0.96;
    utter.onstart = () => setHudState('speaking', 'SPEAKING...');
    utter.onend = () => setHudState('idle', 'ONLINE · VOICE & TEXT');
    utter.onerror = () => setHudState('idle', 'ONLINE · VOICE & TEXT');
    window.speechSynthesis.speak(utter);
  }

  function executeSiteAction(action) {
    if (!action) return;
    if (action.scrollTo) {
      const target = document.getElementById(action.scrollTo);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (action.focusWorkNum) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('workshop:focusWorkNum', { detail: { num: action.focusWorkNum } }));
      }, 320);
    }
    if (action.cascadeSkills) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('workshop:cascadeSkills'));
      }, 380);
    }
  }

  function appendMessage(role, text, actions = []) {
    const msg = document.createElement('div');
    msg.className = `jp-msg jp-${role}`;
    msg.innerHTML = `<p>${text}</p>`;

    if (actions && actions.length > 0) {
      const row = document.createElement('div');
      row.className = 'jp-action-row';
      actions.forEach((act) => {
        if (act.href) {
          const a = document.createElement('a');
          a.className = 'jp-act-btn';
          a.href = act.href;
          if (act.download) a.setAttribute('download', 'Chinmay_Thanekar_Data_Engineer_Resume.pdf');
          else if (act.href.startsWith('http')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          a.textContent = act.label;
          row.appendChild(a);
        } else {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'jp-act-btn';
          b.textContent = act.label;
          b.addEventListener('click', async () => {
            if (act.prompt) handleQuestion(act.prompt, false);
            else if (act.copy) {
              try { await navigator.clipboard.writeText(act.copy); } catch {}
              b.textContent = 'COPIED ✓';
            } else {
              executeSiteAction(act);
            }
          });
          row.appendChild(b);
        }
      });
      msg.appendChild(row);
    }

    jpMessages.appendChild(msg);
    jpMessages.scrollTop = jpMessages.scrollHeight;
  }

  function handleQuestion(text, shouldSpeak = true) {
    const clean = text.trim();
    if (!clean) return;
    appendMessage('user', clean);
    window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'tick' } }));

    const result = resolveAnswer(clean);
    setTimeout(() => {
      appendMessage('bot', result.reply, result.actions || []);
      executeSiteAction(result);
      if (shouldSpeak) speak(result.reply);
    }, 180);
  }

  // Initial welcome message
  appendMessage(
    'bot',
    "Good day. I am Mini-J.A.R.V.I.S. Ask me—by voice or text—anything about Mr. Chinmay Thanekar's Data Engineering career, 3D case studies, tech stack, or resume.",
    [
      { label: 'Why hire Chinmay?', prompt: 'Why hire Chinmay?' },
      { label: 'Download Resume PDF', href: '/Chinmay_Thanekar_Data_Engineer_Resume.pdf?download=1', download: true },
    ]
  );

  // Toggle panel open/close
  orb.addEventListener('click', () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    orb.classList.toggle('is-open', opening);
    window.dispatchEvent(new CustomEvent('workshop:sfx', { detail: { type: 'flip' } }));
    if (opening) jpInput.focus();
    else if (hasTTS) window.speechSynthesis.cancel();
  });

  jpClose.addEventListener('click', () => {
    panel.hidden = true;
    orb.classList.remove('is-open');
    if (hasTTS) window.speechSynthesis.cancel();
    if (recognition && isListening) recognition.stop();
  });

  jpVoiceToggle.addEventListener('click', () => {
    voiceRepliesOn = !voiceRepliesOn;
    jpVoiceToggle.setAttribute('aria-pressed', String(voiceRepliesOn));
    if (!voiceRepliesOn && hasTTS) {
      window.speechSynthesis.cancel();
      setHudState('idle', 'ONLINE · VOICE MUTED');
    } else {
      setHudState('idle', 'ONLINE · VOICE & TEXT');
    }
  });

  jpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = jpInput.value;
    jpInput.value = '';
    handleQuestion(val, voiceRepliesOn);
  });

  document.querySelectorAll('#jpQuickRow .jp-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      handleQuestion(chip.dataset.q, voiceRepliesOn);
    });
  });

  // Web Speech API Microphone Input
  if (SpeechRec && jpMicBtn) {
    recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      jpMicBtn.classList.add('is-listening');
      setHudState('listening', 'LISTENING...');
      if (hasTTS) window.speechSynthesis.cancel();
    };

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      jpInput.value = transcript;
      if (isFinal && transcript.trim()) {
        jpInput.value = '';
        handleQuestion(transcript, true);
      }
    };

    recognition.onerror = () => {
      isListening = false;
      jpMicBtn.classList.remove('is-listening');
      setHudState('idle', 'MIC BLOCKED OR UNAVAILABLE');
    };

    recognition.onend = () => {
      isListening = false;
      jpMicBtn.classList.remove('is-listening');
      if (jpStatus.textContent === 'LISTENING...') {
        setHudState('idle', 'ONLINE · VOICE & TEXT');
      }
    };

    jpMicBtn.addEventListener('click', () => {
      if (isListening) {
        recognition.stop();
      } else {
        try {
          recognition.start();
        } catch {}
      }
    });
  }
})();
