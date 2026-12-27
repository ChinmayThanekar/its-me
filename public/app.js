(() => {
  const PIPELINE_STAGES = {
    ingestion: {
      kicker: 'STAGE 01 // HIGH-THROUGHPUT EXTRACTION & ZERO-CODE HYDRATION',
      title: 'Parallel JDBC Partitioning & Config-Driven Ingestion',
      summary:
        'Ingests structured and semi-structured enterprise data from Oracle, MySQL, SQL Server, REST APIs, and flat files into AWS S3 with parallel retrieval and zero-code client onboarding.',
      tools: ['PySpark JDBC', 'AWS S3', 'AWS Glue', 'AWS Lambda', 'Step Functions', 'Oracle', 'MySQL', 'SQL Server', 'Python'],
      outcomes: [
        '<strong>40× Extraction Speedup:</strong> Cut a 2-million-row Oracle load from 2 hours to 3 minutes via configurable JDBC partitioning.',
        '<strong>Zero-Code Onboarding:</strong> Built a reusable, config-driven JDBC hydration framework loading Oracle, MySQL, and SQL Server to S3.',
        '<strong>Event-Driven Automation:</strong> Saved 10–15 hours/week by automating serverless ingestion triggers with Lambda, Step Functions, and Glue.',
      ],
    },
    lakehouse: {
      kicker: 'STAGE 02 // DISTRIBUTED LAKEHOUSE & TRANSFORMATIONS',
      title: 'Enterprise Databricks & Delta Lake Processing',
      summary:
        'Unifies batch and event-driven ETL/ELT workloads across distributed Spark clusters, enforcing schema consistency, dimensional modeling, and reliable ACID transactions across enterprise domains.',
      tools: ['Databricks', 'Delta Lake', 'Apache Spark', 'PySpark', 'AWS EMR', 'AWS Glue', 'Informatica PowerCenter', 'Hive / HiveQL', 'Azure'],
      outcomes: [
        '<strong>27 Enterprise Applications:</strong> Maintained end-to-end data consistency using Apache Spark on Databricks and Delta Lake.',
        '<strong>Production Batch Scale:</strong> Delivered 10–20 curated datasets processing 1–5M rows per batch reliably.',
        '<strong>Multi-Cloud Delivery:</strong> Engineered pipelines spanning AWS and Azure data lakes with standardized transformation layers.',
      ],
    },
    governance: {
      kicker: 'STAGE 03 // REGULATED COMPLIANCE, ORCHESTRATION & IAC',
      title: 'GxP Governance, Airflow Orchestration & CI/CD',
      summary:
        'Enforces automated data quality validation, least-privilege IAM, metadata lineage, resilient workflow scheduling, and repeatable Infrastructure-as-Code deployments for regulated environments.',
      tools: ['Apache Airflow', 'AWS IAM (Least-Privilege)', 'Amazon CloudWatch', 'AWS CloudFormation (IaC)', 'CI/CD Pipelines', 'Automated DQ Rules', 'GxP / Legal Hold'],
      outcomes: [
        '<strong>Regulated Compliance:</strong> Met GxP, legal-hold, and retention controls across 10–20 regulated pipelines.',
        '<strong>20% Less Manual Intervention:</strong> Orchestrated Airflow DAGs with retries, dependency graphs, and proactive alerting.',
        '<strong>3× Faster Delivery &amp; Triage:</strong> Cut releases 90m → 30m via CloudFormation CI/CD and incident diagnosis 60–90m → 20–30m via CloudWatch &amp; lineage.',
      ],
    },
    warehouse: {
      kicker: 'STAGE 04 // ANALYTICS SERVING & QUERY OPTIMIZATION',
      title: 'Tuned Cloud Warehouses & Curated Analytics Delivery',
      summary:
        'Serves curated, analytics-ready dimensional models to downstream business intelligence and operational consumers with deeply tuned SQL and warehouse execution plans.',
      tools: ['Amazon Redshift', 'Redshift Spectrum', 'Amazon Athena', 'Glue Data Catalog', 'PostgreSQL', 'Teradata', 'Execution-Plan Tuning'],
      outcomes: [
        '<strong>30–50% Faster Queries:</strong> Tuned complex SQL and stored procedures across Redshift, Oracle, MySQL, and SQL Server.',
        '<strong>10–20 Analytics Datasets:</strong> Reliably powered 3–5 downstream enterprise consumers with clean SLA adherence.',
        '<strong>Federated Querying:</strong> Enabled seamless querying across lake and warehouse tiers using Redshift Spectrum and Athena.',
      ],
    },
  };

  const CASE_STUDIES = [
    {
      category: 'performance',
      categoryLabel: 'Performance Optimization',
      metric: '40× Faster (2h → 3m)',
      title: 'Distributed Oracle Extraction Optimization',
      challenge: 'A single-threaded 2-million-row Oracle extraction took 2 hours per run, straining downstream SLAs.',
      solution: 'Redesigned ingestion with configurable JDBC partitioning in PySpark for balanced parallel retrieval.',
      impact: 'Cut total extraction runtime from 2 hours to 3 minutes (40× improvement) and stabilized daily SLA compliance.',
      tags: ['PySpark', 'JDBC Partitioning', 'Oracle', 'AWS S3'],
    },
    {
      category: 'lakehouse',
      categoryLabel: 'Lakehouse & ETL',
      metric: '27 Enterprise Apps',
      title: 'Enterprise Lakehouse on Databricks & Delta Lake',
      challenge: 'Fragmented enterprise data sources risked schema drift and inconsistent reporting across 27 applications.',
      solution: 'Architected and scaled distributed Apache Spark pipelines on Databricks & Delta Lake alongside AWS EMR/Glue batch ETL.',
      impact: 'Maintained consistent ACID lakehouse tables across 27 apps and delivered 10–20 curated datasets (1–5M rows/batch).',
      tags: ['Databricks', 'Delta Lake', 'Apache Spark', 'AWS EMR', 'AWS Glue'],
    },
    {
      category: 'lakehouse',
      categoryLabel: 'Lakehouse & ETL',
      metric: 'Zero-Code Onboarding',
      title: 'Reusable Configuration-Driven JDBC Hydration Framework',
      challenge: 'Each new client database onboarding previously required custom boilerplate ingestion scripts and testing cycles.',
      solution: 'Engineered a metadata- and configuration-driven JDBC ingestion framework supporting Oracle, MySQL, and SQL Server into AWS S3.',
      impact: 'Enabled multiple client onboarding projects to ingest relational sources into S3 with zero code changes.',
      tags: ['Python', 'PySpark', 'JDBC', 'AWS S3', 'Oracle / MySQL / SQL Server'],
    },
    {
      category: 'performance',
      categoryLabel: 'Performance Optimization',
      metric: '30–50% Faster SQL',
      title: 'Enterprise Warehouse & SQL Execution-Plan Tuning',
      challenge: 'Heavy analytical queries and stored procedures were causing warehouse contention and slow reporting refreshes.',
      solution: 'Conducted deep execution-plan analysis and refactored complex SQL and stored procedures across Redshift, Oracle, MySQL, and SQL Server.',
      impact: 'Reduced enterprise query runtimes by 30–50% across multi-engine warehouse workloads.',
      tags: ['Amazon Redshift', 'SQL', 'Oracle', 'SQL Server', 'Query Tuning'],
    },
    {
      category: 'governance',
      categoryLabel: 'Governance & DevOps',
      metric: '10–20 Regulated Pipelines',
      title: 'GxP Compliance, Automated DQ & Least-Privilege IAM',
      challenge: 'Regulated workloads required strict GxP auditability, legal-hold enforcement, retention rules, and airtight cloud security.',
      solution: 'Implemented data governance frameworks, automated data quality validation rules, metadata/lineage tracking, and least-privilege AWS IAM policies.',
      impact: 'Achieved full GxP, legal-hold, and retention compliance across 10–20 pipelines while cutting diagnosis time 60–90m → 20–30m.',
      tags: ['GxP Compliance', 'AWS IAM', 'CloudWatch', 'Data Quality', 'Lineage'],
    },
    {
      category: 'governance',
      categoryLabel: 'Governance & DevOps',
      metric: '10–15 hrs/wk Saved · 3× CI/CD',
      title: 'Serverless AWS Automation, Airflow & CloudFormation IaC',
      challenge: 'Manual ETL triggers, ad-hoc deployments (90 min), and fragile job dependencies slowed delivery and increased operational toil.',
      solution: 'Automated event-driven workflows with Lambda, Step Functions & Glue; orchestrated DAGs in Airflow; codified AWS infra in CloudFormation + CI/CD.',
      impact: 'Saved 10–15 hours/week, reduced manual intervention by 20%, and cut release deployment time from 90 minutes to 30 minutes.',
      tags: ['AWS Lambda', 'Step Functions', 'Apache Airflow', 'CloudFormation', 'CI/CD'],
    },
  ];

  const SKILL_DOMAINS = [
    {
      id: 'aws',
      title: 'AWS Cloud & Lakehouse',
      skills: [
        'Databricks', 'Delta Lake', 'Amazon S3', 'AWS Glue (Jobs, Catalog, Crawlers)',
        'AWS EMR', 'Amazon Redshift', 'Redshift Spectrum', 'Amazon Athena',
        'AWS Lambda', 'AWS Step Functions', 'Amazon EC2', 'AWS IAM',
        'Amazon CloudWatch', 'AWS CloudFormation (IaC)', 'Azure', 'GCP',
      ],
    },
    {
      id: 'bigdata',
      title: 'Big Data & Languages',
      skills: [
        'Apache Spark', 'PySpark', 'Python', 'SQL', 'Apache Hive',
        'HiveQL', 'Hadoop', 'Unix Scripting (Bash)',
      ],
    },
    {
      id: 'architecture',
      title: 'Architecture & Modeling',
      skills: [
        'ETL / ELT Pipelines', 'Batch & Event-Driven Workflows', 'Data Lakes',
        'Data Warehouses', 'Lakehouse Architectures', 'Dimensional Modeling',
        'Reusable JDBC Ingestion Frameworks', 'Data Partitioning', 'Query Optimization',
      ],
    },
    {
      id: 'governance',
      title: 'Governance & Observability',
      skills: [
        'Data Governance Frameworks', 'Automated Data Quality Validation',
        'Metadata & Lineage Tracking', 'Least-Privilege IAM',
        'GxP Regulated Compliance', 'Legal Hold & Retention',
        'CloudWatch Monitoring & Alerting',
      ],
    },
    {
      id: 'devops',
      title: 'Orchestration, DBs & DevOps',
      skills: [
        'Apache Airflow', 'Informatica PowerCenter', 'Amazon Redshift',
        'Oracle', 'MySQL', 'SQL Server', 'PostgreSQL', 'Teradata',
        'Git', 'CI/CD Pipelines', 'CloudFormation (IaC)', 'JIRA', 'Agile / Onsite-Offshore Delivery',
      ],
    },
  ];

  // Render Pipeline Inspector
  const inspectorEl = document.getElementById('pipelineInspector');
  const stageButtons = document.querySelectorAll('.stage-node');

  function renderStage(stageKey) {
    const stage = PIPELINE_STAGES[stageKey];
    if (!stage || !inspectorEl) return;

    inspectorEl.innerHTML = `
      <div class="inspector-main">
        <span class="inspector-kicker">${stage.kicker}</span>
        <h3>${stage.title}</h3>
        <p>${stage.summary}</p>
        <div class="inspector-tags">
          ${stage.tools.map((tool) => `<span class="tech-chip">${tool}</span>`).join('')}
        </div>
      </div>
      <div class="inspector-outcomes">
        <h4>Verified Production Impact</h4>
        <ul>
          ${stage.outcomes.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  function setActiveStageUI(stageKey) {
    stageButtons.forEach((b) => {
      const isMatch = b.dataset.stage === stageKey;
      b.classList.toggle('is-active', isMatch);
      b.setAttribute('aria-selected', String(isMatch));
    });
    renderStage(stageKey);
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const stageKey = btn.dataset.stage;
      setActiveStageUI(stageKey);
      window.dispatchEvent(new CustomEvent('lakehouse:selectStage', { detail: { stage: stageKey } }));
    });
  });

  window.addEventListener('lakehouse:nodeClicked', (e) => {
    const stageKey = e.detail?.stage;
    if (stageKey) {
      setActiveStageUI(stageKey);
    }
  });

  renderStage('ingestion');

  // Render Case Studies
  const caseGrid = document.getElementById('caseGrid');
  const caseFilterButtons = document.querySelectorAll('.filter-bar .filter-pill');

  function renderCases(filter = 'all') {
    if (!caseGrid) return;
    const filtered = filter === 'all'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((c) => c.category === filter);

    caseGrid.innerHTML = filtered
      .map(
        (c) => `
      <article class="case-card">
        <div class="case-top">
          <span class="case-cat">${c.categoryLabel}</span>
          <span class="case-metric">${c.metric}</span>
        </div>
        <h3>${c.title}</h3>
        <div class="case-block"><strong>Challenge:</strong> ${c.challenge}</div>
        <div class="case-block"><strong>Solution:</strong> ${c.solution}</div>
        <div class="case-impact">${c.impact}</div>
        <div class="case-tags">
          ${c.tags.map((t) => `<span class="tech-chip">${t}</span>`).join('')}
        </div>
      </article>
    `
      )
      .join('');
  }

  caseFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      caseFilterButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderCases(btn.dataset.filter);
    });
  });
  renderCases('all');

  // Render Skills Matrix with domain filter + instant search
  const skillsGrid = document.getElementById('skillsGrid');
  const skillTabs = document.querySelectorAll('#skillTabs .filter-pill');
  const skillSearch = document.getElementById('skillSearch');
  let activeDomain = 'all';
  let searchQuery = '';

  function renderSkills() {
    if (!skillsGrid) return;
    const query = searchQuery.trim().toLowerCase();

    const groups = SKILL_DOMAINS.filter((d) => activeDomain === 'all' || d.id === activeDomain)
      .map((d) => ({
        ...d,
        matched: query
          ? d.skills.filter((s) => s.toLowerCase().includes(query) || d.title.toLowerCase().includes(query))
          : d.skills,
      }))
      .filter((d) => d.matched.length > 0);

    if (groups.length === 0) {
      skillsGrid.innerHTML = `<div class="skills-empty">No matching skills found for "<strong>${searchQuery.replace(/[<>&"]/g, '')}</strong>". Try searching for AWS, Spark, SQL, Airflow, or Redshift.</div>`;
      return;
    }

    skillsGrid.innerHTML = groups
      .map(
        (g) => `
      <article class="skill-group-card">
        <div class="skill-group-head">
          <h3>${g.title}</h3>
          <span class="skill-count">${g.matched.length}</span>
        </div>
        <div class="skill-chip-list">
          ${g.matched.map((s) => `<span class="skill-chip">${s}</span>`).join('')}
        </div>
      </article>
    `
      )
      .join('');
  }

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      skillTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeDomain = tab.dataset.domain;
      renderSkills();
    });
  });

  if (skillSearch) {
    skillSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderSkills();
    });
  }
  renderSkills();

  // Copy-to-clipboard with toast feedback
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

  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Ready to copy: ${value}`);
      }
    });
  });

  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      navToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
