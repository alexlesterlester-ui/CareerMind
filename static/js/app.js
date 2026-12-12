/**
 * CareerMind — Pure Vanilla JavaScript Frontend & ML/NLP Client
 * Built by ALEX (HTML + CSS + Vanilla JS + Python/Flask ML & NLP)
 */

'use strict';

// ============================================================================
// 1. Utility Helpers
// ============================================================================

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function lerp(start, end, factor) {
  return start + (end - start) * factor;
}

function mapRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMax;
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + t * (outMax - outMin);
}

function easeOutCalc(t) {
  // Matches cubic-bezier(0.16, 1, 0.3, 1) feel
  return 1 - Math.pow(1 - t, 4);
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildAnimatedWordsHtml(text, baseDelay = 0.05, stagger = 0.045) {
  const words = String(text).split(' ');
  return words
    .map((word, idx) => {
      const delay = (baseDelay + idx * stagger).toFixed(3);
      const space = idx < words.length - 1 ? ' ' : '';
      return `<span class="word-mask-wrap"><span class="word-mask"><span class="word-inner reveal-word" style="--word-delay:${delay}s">${escapeHtml(word)}</span></span>${space}</span>`;
    })
    .join('');
}

// ============================================================================
// 2. Posted Jobs Corpus & Client-Side NLP/TF-IDF Fallback
//    (Used automatically if Flask backend is not running in static preview)
// ============================================================================

const POSTED_JOBS = [
  {
    id: 'job-01',
    title: 'Junior Data Analyst',
    roleCategory: 'Data & Analytics',
    company: 'Veridian Insights',
    location: 'Delhi NCR, India',
    workMode: 'Hybrid',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years'],
    experienceLabel: '0–2 years',
    salary: '₹5–8 LPA',
    postedAgo: 'Posted 1 day ago',
    requiredSkills: ['Python', 'SQL', 'Excel', 'Power BI', 'Data Visualization', 'Statistics'],
    educationKeywords: ['bca', 'b.tech', 'btech', 'bsc', 'mca', 'mba', 'data', 'computer', 'math', 'stat'],
    summary: 'Analyze business datasets, build interactive Power BI dashboards, and uncover actionable growth metrics.',
  },
  {
    id: 'job-02',
    title: 'Business Intelligence Analyst',
    roleCategory: 'Data & Analytics',
    company: 'Northstar Commerce',
    location: 'Bengaluru, India',
    workMode: 'Remote',
    experienceLevels: ['Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '1–4 years',
    salary: '₹7–11 LPA',
    postedAgo: 'Posted 2 days ago',
    requiredSkills: ['SQL', 'Power BI', 'Tableau', 'Excel', 'Reporting', 'Analytics'],
    educationKeywords: ['mba', 'bba', 'bca', 'b.tech', 'btech', 'b.com', 'bcom', 'economics'],
    summary: 'Own executive KPI dashboards, automate weekly reporting pipelines, and partner with leadership teams.',
  },
  {
    id: 'job-03',
    title: 'Machine Learning Engineer',
    roleCategory: 'AI & Machine Learning',
    company: 'Aether AI Labs',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    experienceLevels: ['Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '1–4 years',
    salary: '₹10–16 LPA',
    postedAgo: 'Posted 1 day ago',
    requiredSkills: ['Python', 'Machine Learning', 'Deep Learning', 'Scikit-Learn', 'Pandas', 'SQL'],
    educationKeywords: ['b.tech', 'btech', 'mca', 'm.tech', 'cs', 'computer', 'ai', 'data'],
    summary: 'Train, evaluate, and deploy predictive ML models powering recommendation and forecasting systems.',
  },
  {
    id: 'job-04',
    title: 'Frontend React Developer',
    roleCategory: 'Software & Web Development',
    company: 'Studio Kora Digital',
    location: 'Mumbai, India',
    workMode: 'Remote',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹6–10 LPA',
    postedAgo: 'Posted 6 hours ago',
    requiredSkills: ['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind', 'Git'],
    educationKeywords: ['bca', 'b.tech', 'btech', 'mca', 'bsc', 'computer', 'it'],
    summary: 'Craft responsive, high-performance web applications with React, TypeScript, and modern motion systems.',
  },
  {
    id: 'job-05',
    title: 'Full-Stack Web Developer',
    roleCategory: 'Software & Web Development',
    company: 'Crestline Tech',
    location: 'Hyderabad, India',
    workMode: 'Hybrid',
    experienceLevels: ['1-2 years', '3-5 years', '5+ years'],
    experienceLabel: '1–5 years',
    salary: '₹9–15 LPA',
    postedAgo: 'Posted 3 days ago',
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB', 'REST API', 'Git'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'computer', 'software', 'it'],
    summary: 'Design scalable backend APIs and intuitive frontend interfaces across customer-facing web products.',
  },
  {
    id: 'job-06',
    title: 'Python Backend Developer',
    roleCategory: 'Software & Web Development',
    company: 'PulseGrid Systems',
    location: 'Pune, India',
    workMode: 'Remote',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹6–11 LPA',
    postedAgo: 'Posted 2 days ago',
    requiredSkills: ['Python', 'Flask', 'Django', 'FastAPI', 'SQL', 'REST API', 'Git'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'computer', 'it'],
    summary: 'Build reliable Python web services, integrate ML pipelines, and optimize relational database queries.',
  },
  {
    id: 'job-07',
    title: 'UI/UX Product Designer',
    roleCategory: 'Design & Product',
    company: 'Atelier Loom',
    location: 'Delhi NCR, India',
    workMode: 'Hybrid',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–4 years',
    salary: '₹6–12 LPA',
    postedAgo: 'Posted 1 day ago',
    requiredSkills: ['Figma', 'UI/UX', 'Wireframing', 'Prototyping', 'Design Systems', 'CSS'],
    educationKeywords: ['b.des', 'design', 'bca', 'ba', 'b.tech', 'arts', 'media'],
    summary: 'Shape user journeys, design high-craft interfaces in Figma, and collaborate closely with frontend engineers.',
  },
  {
    id: 'job-08',
    title: 'Associate Product Manager',
    roleCategory: 'Product & Strategy',
    company: 'Meridian FinTech',
    location: 'Gurugram, India',
    workMode: 'On-site',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹8–14 LPA',
    postedAgo: 'Posted 4 days ago',
    requiredSkills: ['Product Management', 'Analytics', 'SQL', 'Excel', 'Communication', 'Agile'],
    educationKeywords: ['mba', 'b.tech', 'btech', 'bba', 'bca', 'economics'],
    summary: 'Define product roadmaps, analyze user funnels, and drive cross-functional launches from idea to release.',
  },
  {
    id: 'job-09',
    title: 'Data Scientist (Associate)',
    roleCategory: 'AI & Machine Learning',
    company: 'Strata Metrics',
    location: 'Bengaluru, India',
    workMode: 'Remote',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years'],
    experienceLabel: '0–2 years',
    salary: '₹8–13 LPA',
    postedAgo: 'Posted 12 hours ago',
    requiredSkills: ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Pandas', 'Power BI'],
    educationKeywords: ['b.tech', 'btech', 'bsc', 'msc', 'mca', 'bca', 'data', 'stat'],
    summary: 'Develop statistical models and automated forecasting workflows using Python and clean SQL data marts.',
  },
  {
    id: 'job-10',
    title: 'Software Engineer (Java & Spring)',
    roleCategory: 'Software & Web Development',
    company: 'FinBridge Enterprise',
    location: 'Noida, India',
    workMode: 'On-site',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–4 years',
    salary: '₹6–12 LPA',
    postedAgo: 'Posted 3 days ago',
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'OOP', 'DSA', 'Git', 'REST API'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'computer', 'it'],
    summary: 'Develop mission-critical enterprise microservices with Java, Spring Boot, and high-throughput SQL databases.',
  },
  {
    id: 'job-11',
    title: 'Cloud & DevOps Associate',
    roleCategory: 'Cloud & Infrastructure',
    company: 'Nimbus Core Cloud',
    location: 'Hyderabad, India',
    workMode: 'Hybrid',
    experienceLevels: ['1-2 years', '3-5 years', '5+ years'],
    experienceLabel: '1–5 years',
    salary: '₹9–16 LPA',
    postedAgo: 'Posted 5 days ago',
    requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD', 'Python', 'Git'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'it', 'computer'],
    summary: 'Automate cloud infrastructure deployments, container orchestration, and observability across production environments.',
  },
  {
    id: 'job-12',
    title: 'Digital Marketing Specialist',
    roleCategory: 'Marketing & Growth',
    company: 'Saffron Media House',
    location: 'Mumbai, India',
    workMode: 'Hybrid',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹4–7 LPA',
    postedAgo: 'Posted 2 days ago',
    requiredSkills: ['SEO', 'Google Ads', 'Social Media', 'Content Writing', 'Analytics', 'Excel'],
    educationKeywords: ['bba', 'mba', 'bcom', 'ba', 'marketing', 'media', 'commerce'],
    summary: 'Plan high-converting SEO and paid acquisition campaigns while tracking ROI through funnel analytics.',
  },
  {
    id: 'job-13',
    title: 'QA Automation Engineer',
    roleCategory: 'Quality & Testing',
    company: 'ClearPath Software',
    location: 'Pune, India',
    workMode: 'Remote',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹5–9 LPA',
    postedAgo: 'Posted 3 days ago',
    requiredSkills: ['Testing', 'Selenium', 'Python', 'JavaScript', 'API Testing', 'SQL', 'Git'],
    educationKeywords: ['bca', 'b.tech', 'btech', 'mca', 'bsc', 'it', 'computer'],
    summary: 'Write automated regression test suites and validate API reliability across rapid release cycles.',
  },
  {
    id: 'job-14',
    title: 'Financial & Business Analyst',
    roleCategory: 'Finance & Operations',
    company: 'Alderwood Capital',
    location: 'Delhi NCR, India',
    workMode: 'On-site',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–4 years',
    salary: '₹6–10 LPA',
    postedAgo: 'Posted 4 days ago',
    requiredSkills: ['Excel', 'Financial Modeling', 'Accounting', 'Power BI', 'SQL', 'Reporting'],
    educationKeywords: ['b.com', 'bcom', 'mba', 'bba', 'ca', 'finance', 'economics'],
    summary: 'Build financial forecasts, monitor unit economics, and present monthly performance models to stakeholders.',
  },
  {
    id: 'job-15',
    title: 'Mobile App Developer (Flutter / React Native)',
    roleCategory: 'Mobile Development',
    company: 'KiteWave Apps',
    location: 'Bengaluru, India',
    workMode: 'Remote',
    experienceLevels: ['Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '1–4 years',
    salary: '₹7–13 LPA',
    postedAgo: 'Posted 2 days ago',
    requiredSkills: ['Flutter', 'React Native', 'JavaScript', 'TypeScript', 'Firebase', 'REST API'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'computer', 'it'],
    summary: 'Deliver smooth cross-platform iOS and Android apps with clean architecture and real-time sync.',
  },
  {
    id: 'job-16',
    title: 'Operations & MIS Executive',
    roleCategory: 'Operations & Analytics',
    company: 'Vanguard Logistics',
    location: 'Delhi NCR, India',
    workMode: 'On-site',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years'],
    experienceLabel: '0–2 years',
    salary: '₹3.5–6 LPA',
    postedAgo: 'Posted 1 day ago',
    requiredSkills: ['Excel', 'MIS', 'Data Entry', 'Power BI', 'Reporting', 'Communication'],
    educationKeywords: ['bba', 'b.com', 'bcom', 'bca', 'ba', 'mba'],
    summary: 'Maintain daily MIS trackers, streamline operations reporting, and coordinate supply-chain insights.',
  },
  {
    id: 'job-17',
    title: 'Cybersecurity Analyst',
    roleCategory: 'Security & Cloud',
    company: 'Sentinel Shield Tech',
    location: 'Gurugram, India',
    workMode: 'Hybrid',
    experienceLevels: ['Less than 1 year', '1-2 years', '3-5 years', '5+ years'],
    experienceLabel: '1–5 years',
    salary: '₹8–15 LPA',
    postedAgo: 'Posted 4 days ago',
    requiredSkills: ['Cybersecurity', 'Networking', 'Linux', 'Python', 'SIEM', 'Risk Assessment'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'security', 'computer', 'it'],
    summary: 'Monitor threat telemetry, run vulnerability assessments, and harden cloud and application security.',
  },
  {
    id: 'job-18',
    title: 'Growth & CRM Analyst',
    roleCategory: 'Marketing & Analytics',
    company: 'Lumina Direct',
    location: 'Mumbai, India',
    workMode: 'Remote',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹5–9 LPA',
    postedAgo: 'Posted 3 days ago',
    requiredSkills: ['Excel', 'SQL', 'Analytics', 'Communication', 'CRM', 'Power BI'],
    educationKeywords: ['mba', 'bba', 'bca', 'bcom', 'economics', 'marketing'],
    summary: 'Segment customer cohorts, optimize lifecycle retention campaigns, and measure campaign conversion lift.',
  },
  {
    id: 'job-19',
    title: 'HR & Talent Acquisition Associate',
    roleCategory: 'People & HR',
    company: 'Harbor People Group',
    location: 'Noida, India',
    workMode: 'Hybrid',
    experienceLevels: ['Fresher', 'Less than 1 year', '1-2 years', '3-5 years'],
    experienceLabel: '0–3 years',
    salary: '₹4–7 LPA',
    postedAgo: 'Posted 5 days ago',
    requiredSkills: ['Recruitment', 'Communication', 'HR Operations', 'Excel', 'Interviewing'],
    educationKeywords: ['mba', 'bba', 'ba', 'hr', 'psychology', 'commerce'],
    summary: 'Partner with hiring managers to source talent, coordinate interviews, and elevate candidate experience.',
  },
  {
    id: 'job-20',
    title: 'Database Administrator (SQL)',
    roleCategory: 'Data & Infrastructure',
    company: 'CoreLedger Systems',
    location: 'Chennai, India',
    workMode: 'On-site',
    experienceLevels: ['1-2 years', '3-5 years', '5+ years'],
    experienceLabel: '1–5 years',
    salary: '₹7–13 LPA',
    postedAgo: 'Posted 6 days ago',
    requiredSkills: ['SQL', 'PostgreSQL', 'MySQL', 'Database Design', 'Linux', 'Backup & Recovery'],
    educationKeywords: ['b.tech', 'btech', 'bca', 'mca', 'it', 'computer'],
    summary: 'Manage high-availability relational databases, tune query performance, and ensure data integrity.',
  },
];

const SKILL_SYNONYMS = {
  'machine learning': ['ml', 'ai', 'artificial intelligence', 'scikit', 'sklearn', 'tensorflow', 'pytorch'],
  'deep learning': ['dl', 'neural', 'pytorch', 'tensorflow', 'nlp'],
  'scikit-learn': ['sklearn', 'scikit', 'machine learning', 'ml'],
  'power bi': ['powerbi', 'bi', 'dashboard'],
  'data visualization': ['tableau', 'power bi', 'powerbi', 'matplotlib', 'seaborn', 'charts'],
  javascript: ['js', 'es6', 'ecmascript', 'react', 'node'],
  typescript: ['ts'],
  'node.js': ['nodejs', 'node', 'express'],
  'rest api': ['api', 'apis', 'backend', 'express', 'fastapi', 'flask', 'django'],
  'ui/ux': ['ui', 'ux', 'figma', 'adobe xd', 'product design', 'web design'],
  html: ['html5', 'frontend', 'web'],
  css: ['css3', 'tailwind', 'scss', 'sass', 'bootstrap'],
  sql: ['mysql', 'postgresql', 'postgres', 'sqlite', 'oracle', 'mongodb', 'database'],
  excel: ['ms excel', 'spreadsheet', 'spreadsheets', 'vlookup', 'pivot'],
  statistics: ['stats', 'probability', 'math', 'data science'],
  analytics: ['analyst', 'analysis', 'data', 'insights', 'nlp'],
  communication: ['presentation', 'teamwork', 'leadership', 'english'],
  testing: ['qa', 'manual testing', 'automation', 'jest', 'cypress', 'playwright', 'selenium'],
  aws: ['cloud', 'azure', 'gcp', 'devops'],
  python: ['py', 'flask', 'django', 'pandas', 'numpy', 'nlp'],
  flask: ['python web', 'jinja'],
  pandas: ['numpy', 'dataframe', 'python'],
  'c++': ['cpp'],
};

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeSkills(skillsRaw) {
  return String(skillsRaw || '')
    .split(/[,;\n/|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function skillMatches(userTokens, fullText, requiredSkill) {
  const reqNorm = normalizeText(requiredSkill);
  if (!reqNorm) return false;
  if (fullText.includes(reqNorm)) return true;

  const aliases = SKILL_SYNONYMS[reqNorm] || [];
  for (const alias of aliases) {
    if (fullText.includes(alias)) return true;
  }

  for (const token of userTokens) {
    const tNorm = normalizeText(token);
    if (!tNorm || tNorm.length < 2) continue;
    if (reqNorm.includes(tNorm) || tNorm.includes(reqNorm)) return true;
  }

  return false;
}

function computeClientTfIdfSimilarities(queryText, corpusTexts) {
  const allDocs = [queryText, ...corpusTexts].map((doc) =>
    normalizeText(doc)
      .split(' ')
      .filter((w) => w.length > 1)
  );
  const numDocs = allDocs.length;
  const df = new Map();

  for (const tokens of allDocs) {
    const unique = new Set(tokens);
    unique.forEach((term) => df.set(term, (df.get(term) || 0) + 1));
  }

  const idf = new Map();
  df.forEach((count, term) => {
    idf.set(term, Math.log((1 + numDocs) / (1 + count)) + 1);
  });

  function vectorize(tokens) {
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    const total = Math.max(tokens.length, 1);
    const vec = new Map();
    tf.forEach((cnt, term) => vec.set(term, (cnt / total) * (idf.get(term) || 1)));
    return vec;
  }

  const qVec = vectorize(allDocs[0]);
  let qNormSq = 0;
  qVec.forEach((v) => {
    qNormSq += v * v;
  });
  const qNorm = Math.sqrt(qNormSq) || 1;

  return allDocs.slice(1).map((tokens) => {
    const dVec = vectorize(tokens);
    let dNormSq = 0;
    let dot = 0;
    dVec.forEach((v, term) => {
      dNormSq += v * v;
      if (qVec.has(term)) dot += qVec.get(term) * v;
    });
    const dNorm = Math.sqrt(dNormSq) || 1;
    return dot / (qNorm * dNorm);
  });
}

function matchJobsLocalFallback(data) {
  const userSkills = tokenizeSkills(data.skills);
  const combinedProfileText = normalizeText(
    `${data.skills} ${data.education} ${data.summary} ${data.experience}`
  );
  const eduText = normalizeText(data.education);
  const locText = normalizeText(data.location);
  const workModePref = data.work_mode || 'Any';
  const expPref = data.experience || 'Fresher';

  const jobDocs = POSTED_JOBS.map(
    (job) =>
      `${job.title} ${job.title} ${job.roleCategory} ${job.requiredSkills.join(' ')} ${job.requiredSkills.join(' ')} ${job.summary}`
  );
  const sims = computeClientTfIdfSimilarities(
    `${data.skills} ${data.skills} ${data.education} ${data.summary}`,
    jobDocs
  );

  const scored = POSTED_JOBS.map((job, idx) => {
    const matchedSkills = [];
    const missingSkills = [];

    for (const reqSkill of job.requiredSkills) {
      if (skillMatches(userSkills, combinedProfileText, reqSkill)) {
        matchedSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    }

    const skillRatio = matchedSkills.length / Math.max(job.requiredSkills.length, 1);
    let score = 34 + skillRatio * 42 + Math.min(14, sims[idx] * 26);

    const titleWords = normalizeText(job.title)
      .split(' ')
      .filter((w) => w.length > 3 && !['junior', 'associate', 'senior', 'engineer'].includes(w));
    const titleHits = titleWords.filter((w) => combinedProfileText.includes(w)).length;
    if (titleHits > 0) score += Math.min(7, titleHits * 3.5);

    const expMatch = job.experienceLevels.includes(expPref);
    if (expMatch) score += 6;

    const workModeMatch = workModePref === 'Any' || job.workMode === workModePref;
    if (workModeMatch) score += 4;

    const jobLocNorm = normalizeText(job.location);
    const locTokens = locText.split(' ').filter((t) => t.length > 2);
    const locationMatch =
      job.workMode === 'Remote' ||
      (locTokens.length > 0 && locTokens.some((t) => jobLocNorm.includes(t)));
    if (locationMatch) score += 4;

    const eduMatch = job.educationKeywords.some((kw) => eduText.includes(kw));
    if (eduMatch) score += 3;

    const matchPercent = clamp(Math.round(score), 42, 98);

    const reasons = [];
    if (matchedSkills.length > 0) {
      reasons.push(`Matches ${matchedSkills.slice(0, 3).join(', ')}`);
    } else if (eduMatch && String(data.education || '').trim()) {
      reasons.push(`Aligned with your ${String(data.education).trim()} background`);
    } else {
      reasons.push(`Adjacent career track in ${job.roleCategory}`);
    }

    if (expMatch) reasons.push(`fits ${expPref} level`);
    if (job.workMode === workModePref) {
      reasons.push(`${job.workMode} preference`);
    } else if (locationMatch && job.workMode !== 'Remote') {
      reasons.push('matches preferred location');
    }

    return {
      ...job,
      matchPercent,
      matchedSkills,
      missingSkills,
      fitReason: reasons.join(' • '),
    };
  });

  scored.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
    return b.matchedSkills.length - a.matchedSkills.length;
  });

  const topJob = scored[0];
  return {
    topRole: topJob ? topJob.title : 'Career Specialist',
    topMatchPercent: topJob ? topJob.matchPercent : 85,
    matchedJobs: scored,
  };
}

function buildProfileFromUploadedFileLocal(uploaded) {
  const cleanBaseName = uploaded.file.name
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const searchable = `${cleanBaseName} ${uploaded.extractedText}`.toLowerCase();
  const knownSkills = [
    'Python', 'Flask', 'Django', 'SQL', 'Excel', 'Power BI', 'Tableau',
    'Machine Learning', 'Deep Learning', 'NLP', 'React', 'JavaScript',
    'TypeScript', 'HTML', 'CSS', 'Node.js', 'Java', 'Figma', 'UI/UX',
    'AWS', 'Docker', 'Flutter', 'Testing', 'SEO', 'Analytics', 'Communication',
  ];

  const detectedSkills = knownSkills.filter((skill) =>
    searchable.includes(skill.toLowerCase())
  );

  const finalSkills =
    detectedSkills.length > 0
      ? detectedSkills.join(', ')
      : 'Python, SQL, Excel, Power BI, Analytics, Communication';

  return {
    full_name: cleanBaseName || 'Your Uploaded Resume',
    education: searchable.includes('mba')
      ? 'MBA'
      : searchable.includes('b.tech') || searchable.includes('btech')
        ? 'B.Tech'
        : searchable.includes('mca')
          ? 'MCA'
          : 'BCA / Graduate',
    skills: finalSkills,
    experience: searchable.includes('senior')
      ? '3-5 years'
      : searchable.includes('experience')
        ? '1-2 years'
        : 'Fresher',
    location: 'Delhi, India',
    work_mode: 'Any',
    expected_salary: '₹5–8 LPA',
    summary: cleanBaseName,
    phone: '',
    email: '',
  };
}

async function fetchMatchedJobsFromFlaskOrLocal(profileData) {
  try {
    const response = await fetch('/api/match-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    });
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const json = await response.json();
      if (json && Array.isArray(json.matchedJobs)) {
        return json;
      }
    }
  } catch {
    // Static preview mode — fall back seamlessly to local NLP/TF-IDF engine
  }
  return matchJobsLocalFallback(profileData);
}

async function fetchUploadedMatchesFromFlaskOrLocal(uploaded) {
  try {
    const body = new FormData();
    body.append('resume', uploaded.file);
    const response = await fetch('/api/analyze-upload', {
      method: 'POST',
      body,
    });
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.includes('application/json')) {
      const json = await response.json();
      if (json && json.result && Array.isArray(json.result.matchedJobs)) {
        return json.result;
      }
    }
  } catch {
    // Static preview mode — fall back seamlessly to local NLP/TF-IDF engine
  }
  const localProfile = buildProfileFromUploadedFileLocal(uploaded);
  return matchJobsLocalFallback(localProfile);
}

// ============================================================================
// 3. Initial Word Mask Setup & Scroll Choreography Engine
// ============================================================================

function initRevealWords() {
  document.querySelectorAll('[data-reveal-words]').forEach((el) => {
    const text = el.getAttribute('data-reveal-words') || el.textContent || '';
    const delay = parseFloat(el.getAttribute('data-delay') || '0');
    const stagger = parseFloat(el.getAttribute('data-stagger') || '0.065');
    el.innerHTML = buildAnimatedWordsHtml(text, delay, stagger);
  });
}

function buildScrollWordTargets() {
  const groups = {
    analyzerHeading: [],
    analyzerCards: [],
    howHeading: [],
    stepsGrid: [],
    footer: [],
  };

  document.querySelectorAll('[data-scroll-words]').forEach((el) => {
    const groupName = el.getAttribute('data-scroll-group');
    const text = el.getAttribute('data-scroll-words') || '';
    const rangeStart = parseFloat(el.getAttribute('data-range-start') || '0');
    const rangeEnd = parseFloat(el.getAttribute('data-range-end') || '1');
    const span = rangeEnd - rangeStart;
    const words = text.split(' ');

    el.innerHTML = words
      .map((word, index) => {
        const space = index < words.length - 1 ? ' ' : '';
        return `<span class="word-mask-wrap"><span class="word-mask"><span class="word-inner">${escapeHtml(word)}</span></span>${space}</span>`;
      })
      .join('');

    const innerNodes = el.querySelectorAll('.word-inner');
    innerNodes.forEach((node, index) => {
      const step = words.length > 1 ? (index / words.length) * (span * 0.55) : 0;
      const start = rangeStart + step;
      const end = Math.min(rangeEnd, start + span * 0.45);
      if (groups[groupName]) {
        groups[groupName].push({ type: 'word', el: node, start, end });
      }
    });
  });

  document.querySelectorAll('[data-scroll-ink]').forEach((el) => {
    const groupName = el.getAttribute('data-scroll-group');
    const text = el.getAttribute('data-scroll-ink') || '';
    const rangeStart = parseFloat(el.getAttribute('data-range-start') || '0.2');
    const rangeEnd = parseFloat(el.getAttribute('data-range-end') || '1');
    const span = rangeEnd - rangeStart;
    const words = text.split(' ');

    el.innerHTML = words
      .map((word, index) => {
        const space = index < words.length - 1 ? ' ' : '';
        return `<span class="ink-word">${escapeHtml(word)}</span>${space}`;
      })
      .join('');

    const inkNodes = el.querySelectorAll('.ink-word');
    inkNodes.forEach((node, index) => {
      const start = rangeStart + (index / Math.max(words.length, 1)) * (span * 0.65);
      const end = Math.min(rangeEnd, start + span * 0.35);
      if (groups[groupName]) {
        groups[groupName].push({ type: 'ink', el: node, start, end });
      }
    });
  });

  return groups;
}

function getElementProgress(el, startViewportFraction, endViewportFraction, useBottomForEnd = false) {
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const startY = vh * startViewportFraction;
  const endY = vh * endViewportFraction;
  const currentPos = useBottomForEnd ? rect.bottom : rect.top;
  if (startY === endY) return currentPos <= endY ? 1 : 0;
  return clamp((startY - currentPos) / (startY - endY), 0, 1);
}

function getSectionPassProgress(el) {
  if (!el) return 0.5;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const total = rect.height + vh;
  if (total <= 0) return 0;
  return clamp((vh - rect.top) / total, 0, 1);
}

function getHeroExitProgress(heroEl) {
  if (!heroEl) return 0;
  const rect = heroEl.getBoundingClientRect();
  const height = Math.max(rect.height, 1);
  return clamp(-rect.top / height, 0, 1);
}

function initScrollChoreography() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wordGroups = buildScrollWordTargets();

  if (prefersReduced) {
    Object.values(wordGroups).forEach((items) => {
      items.forEach((item) => {
        item.el.style.opacity = '1';
        item.el.style.transform = 'none';
      });
    });
    return;
  }

  const els = {
    progressBar: document.getElementById('scrollProgressBar'),
    navbar: document.getElementById('navbar'),
    heroSection: document.getElementById('heroSection'),
    heroContent: document.getElementById('heroContent'),
    heroLine1: document.getElementById('heroLine1'),
    heroLine2: document.getElementById('heroLine2'),
    heroLine3: document.getElementById('heroLine3'),
    heroUnderline: document.getElementById('heroUnderline'),
    haloOuter: document.getElementById('haloOuter'),
    orbitRing: document.getElementById('orbitRing'),
    haloMiddle: document.getElementById('haloMiddle'),
    haloInner: document.getElementById('haloInner'),
    potentialCircle: document.getElementById('potentialCircle'),
    innerRing: document.getElementById('innerRing'),
    resumeCardLayer: document.getElementById('resumeCardLayer'),
    matchCardLayer: document.getElementById('matchCardLayer'),
    progressCardLayer: document.getElementById('progressCardLayer'),
    decorStar: document.getElementById('decorStar'),
    analyzerSection: document.getElementById('analyzer'),
    analyzerHeading: document.getElementById('analyzerHeading'),
    analyzerKicker: document.getElementById('analyzerKicker'),
    analyzerCards: document.getElementById('analyzerCards'),
    uploadCard: document.getElementById('uploadCard'),
    buildCard: document.getElementById('buildCard'),
    leftCardAccent: document.getElementById('leftCardAccent'),
    rightCardAccent: document.getElementById('rightCardAccent'),
    analyzerNums: document.querySelectorAll('.analyzer-num'),
    howSection: document.getElementById('how-it-works'),
    howHeading: document.getElementById('howHeading'),
    howKicker: document.getElementById('howKicker'),
    stepsGrid: document.getElementById('stepsGrid'),
    stepsConnectorFill: document.getElementById('stepsConnectorFill'),
    stepCard1: document.getElementById('stepCard1'),
    stepCard2: document.getElementById('stepCard2'),
    stepCard3: document.getElementById('stepCard3'),
    stepIcon1: document.getElementById('stepIcon1'),
    stepIcon2: document.getElementById('stepIcon2'),
    stepIcon3: document.getElementById('stepIcon3'),
    howStepNums: document.querySelectorAll('.how-step-num'),
    siteFooter: document.getElementById('siteFooter'),
  };

  const smooth = {
    page: 0,
    hero: 0,
    analyzerHeading: 0,
    analyzerCards: 0,
    analyzerPass: 0.5,
    howHeading: 0,
    steps: 0,
    howPass: 0.5,
    footer: 0,
    velocity: 0,
  };

  let lastScrollY = window.scrollY;
  let lastTime = performance.now();

  function applyWordGroup(items, progress) {
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.type === 'word') {
        const yPct = mapRange(progress, item.start, item.end, 115, 0);
        const op = mapRange(progress, item.start, item.end, 0, 1);
        const rot = mapRange(progress, item.start, item.end, 3, 0);
        item.el.style.transform = `translateY(${yPct.toFixed(2)}%) rotate(${rot.toFixed(2)}deg)`;
        item.el.style.opacity = op.toFixed(3);
      } else {
        const op = mapRange(progress, item.start, item.end, 0.22, 1);
        const yPx = mapRange(progress, item.start, item.end, 6, 0);
        item.el.style.opacity = op.toFixed(3);
        item.el.style.transform = `translateY(${yPx.toFixed(2)}px)`;
      }
    }
  }

  function tick(now) {
    const dt = Math.max((now - lastTime) / 1000, 0.008);
    lastTime = now;

    const currentScrollY = window.scrollY;
    const rawVelocity = clamp((currentScrollY - lastScrollY) / dt, -2400, 2400);
    lastScrollY = currentScrollY;

    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const targetPage = clamp(currentScrollY / maxScroll, 0, 1);
    const targetHero = getHeroExitProgress(els.heroSection);
    const targetAnalyzerHeading = getElementProgress(els.analyzerHeading, 0.96, 0.36);
    const targetAnalyzerCards = getElementProgress(els.analyzerCards, 0.98, 0.32);
    const targetAnalyzerPass = getSectionPassProgress(els.analyzerSection);
    const targetHowHeading = getElementProgress(els.howHeading, 0.96, 0.36);
    const targetSteps = getElementProgress(els.stepsGrid, 0.98, 0.4);
    const targetHowPass = getSectionPassProgress(els.howSection);

    // Footer reveal: from footer entering bottom of viewport to bottom reached
    let targetFooter = 0;
    if (els.siteFooter) {
      const fRect = els.siteFooter.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      targetFooter = clamp((vh - fRect.top) / Math.max(fRect.height, 80), 0, 1);
    }

    const factor = 1 - Math.exp(-10 * dt);
    smooth.page = lerp(smooth.page, targetPage, factor);
    smooth.hero = lerp(smooth.hero, targetHero, factor);
    smooth.analyzerHeading = lerp(smooth.analyzerHeading, targetAnalyzerHeading, factor);
    smooth.analyzerCards = lerp(smooth.analyzerCards, targetAnalyzerCards, factor);
    smooth.analyzerPass = lerp(smooth.analyzerPass, targetAnalyzerPass, factor);
    smooth.howHeading = lerp(smooth.howHeading, targetHowHeading, factor);
    smooth.steps = lerp(smooth.steps, targetSteps, factor);
    smooth.howPass = lerp(smooth.howPass, targetHowPass, factor);
    smooth.footer = lerp(smooth.footer, targetFooter, factor);
    smooth.velocity = lerp(smooth.velocity, rawVelocity, 1 - Math.exp(-12 * dt));

    const skewY = mapRange(smooth.velocity, -2400, 2400, -1.8, 1.8);

    // 0. Scroll progress bar & navbar shadow
    if (els.progressBar) {
      els.progressBar.style.transform = `scaleX(${smooth.page.toFixed(4)})`;
    }
    if (els.navbar) {
      const shadowAlpha = mapRange(currentScrollY, 0, 60, 0, 0.06);
      const shadowBlur = mapRange(currentScrollY, 0, 60, 0, 30);
      const shadowY = mapRange(currentScrollY, 0, 60, 0, 10);
      els.navbar.style.boxShadow = `0 ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(1)}px rgba(23, 21, 20, ${shadowAlpha.toFixed(4)})`;
    }

    // 1. Hero scroll-scrubbed choreography
    const h = smooth.hero;
    if (els.heroContent) {
      const y = mapRange(h, 0, 1, 0, 95);
      const op = mapRange(h, 0, 0.85, 1, 0.12);
      const sc = mapRange(h, 0, 1, 1, 0.96);
      els.heroContent.style.transform = `translateY(${y.toFixed(2)}px) scale(${sc.toFixed(4)})`;
      els.heroContent.style.opacity = op.toFixed(3);
    }
    if (els.heroLine1) {
      els.heroLine1.style.transform = `translateX(${mapRange(h, 0, 1, 0, -36).toFixed(2)}px)`;
    }
    if (els.heroLine2) {
      els.heroLine2.style.transform = `translateX(${mapRange(h, 0, 1, 0, 30).toFixed(2)}px)`;
    }
    if (els.heroLine3) {
      els.heroLine3.style.transform = `translateX(${mapRange(h, 0, 1, 0, -24).toFixed(2)}px)`;
    }
    if (els.heroUnderline && h > 0.005) {
      els.heroUnderline.style.animation = 'none';
      els.heroUnderline.style.transform = `scaleX(${mapRange(h, 0, 0.65, 1, 0.25).toFixed(4)})`;
    }

    if (els.haloOuter) {
      els.haloOuter.style.transform = `translateY(${mapRange(h, 0, 1, 0, -90).toFixed(2)}px) scale(${mapRange(h, 0, 1, 1, 1.18).toFixed(4)})`;
    }
    if (els.orbitRing) {
      els.orbitRing.style.transform = `translateY(${mapRange(h, 0, 1, 0, -58).toFixed(2)}px) rotate(${mapRange(h, 0, 1, 0, 150).toFixed(2)}deg)`;
    }
    if (els.haloMiddle) {
      els.haloMiddle.style.transform = `translateY(${mapRange(h, 0, 1, 0, -58).toFixed(2)}px) scale(${mapRange(h, 0, 1, 1, 1.11).toFixed(4)})`;
    }
    if (els.haloInner) {
      els.haloInner.style.transform = `translateY(${mapRange(h, 0, 1, 0, -36).toFixed(2)}px) scale(${mapRange(h, 0, 1, 1, 0.88).toFixed(4)})`;
    }
    if (els.potentialCircle) {
      els.potentialCircle.style.transform = `translateY(${mapRange(h, 0, 1, 0, -36).toFixed(2)}px) scale(${mapRange(h, 0, 1, 1, 0.88).toFixed(4)}) rotate(${mapRange(h, 0, 1, 0, -10).toFixed(2)}deg)`;
    }
    if (els.innerRing) {
      els.innerRing.style.setProperty('--inner-rot', `${mapRange(h, 0, 1, 0, -95).toFixed(2)}deg`);
    }
    if (els.resumeCardLayer) {
      els.resumeCardLayer.style.transform = `translate3d(${mapRange(h, 0, 1, 0, -38).toFixed(2)}px, ${mapRange(h, 0, 1, 0, -140).toFixed(2)}px, 0) rotate(${mapRange(h, 0, 1, 0, -6).toFixed(2)}deg)`;
    }
    if (els.matchCardLayer) {
      els.matchCardLayer.style.transform = `translate3d(${mapRange(h, 0, 1, 0, 42).toFixed(2)}px, ${mapRange(h, 0, 1, 0, -76).toFixed(2)}px, 0) rotate(${mapRange(h, 0, 1, 0, 7).toFixed(2)}deg)`;
    }
    if (els.progressCardLayer) {
      els.progressCardLayer.style.transform = `translate3d(${mapRange(h, 0, 1, 0, -26).toFixed(2)}px, ${mapRange(h, 0, 1, 0, -165).toFixed(2)}px, 0) rotate(${mapRange(h, 0, 1, 0, 5).toFixed(2)}deg)`;
    }
    if (els.decorStar) {
      els.decorStar.style.transform = `translateY(${mapRange(h, 0, 1, 0, -115).toFixed(2)}px) rotate(${mapRange(h, 0, 1, 0, 260).toFixed(2)}deg) scale(${mapRange(h, 0, 1, 1, 1.35).toFixed(4)})`;
    }

    // 2. Analyzer heading
    const ah = smooth.analyzerHeading;
    if (els.analyzerKicker) {
      els.analyzerKicker.style.opacity = mapRange(ah, 0, 0.45, 0, 1).toFixed(3);
      els.analyzerKicker.style.transform = `translateY(${mapRange(ah, 0, 0.45, 20, 0).toFixed(2)}px)`;
      els.analyzerKicker.style.letterSpacing = `${mapRange(ah, 0, 0.55, 5.5, 2).toFixed(2)}px`;
    }
    applyWordGroup(wordGroups.analyzerHeading, ah);

    // 3. Analyzer 3D split cards
    const ac = smooth.analyzerCards;
    if (els.uploadCard) {
      const lx = mapRange(ac, 0, 0.85, -64, 0);
      const ly = mapRange(ac, 0, 0.85, 76, 0);
      const lo = mapRange(ac, 0, 0.72, 0.08, 1);
      const ls = mapRange(ac, 0, 0.85, 0.91, 1);
      const lrx = mapRange(ac, 0, 0.85, 14, 0);
      const lry = mapRange(ac, 0, 0.85, -9, 0);
      els.uploadCard.style.opacity = lo.toFixed(3);
      els.uploadCard.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0) scale(${ls.toFixed(4)}) rotateX(${lrx.toFixed(2)}deg) rotateY(${lry.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
    }
    if (els.leftCardAccent) {
      els.leftCardAccent.style.transform = `scaleX(${mapRange(ac, 0.2, 0.9, 0, 1).toFixed(4)})`;
    }

    if (els.buildCard) {
      const rx = mapRange(ac, 0.1, 1, 64, 0);
      const ry = mapRange(ac, 0.1, 1, 94, 0);
      const ro = mapRange(ac, 0.1, 0.84, 0.08, 1);
      const rs = mapRange(ac, 0.1, 1, 0.91, 1);
      const rrx = mapRange(ac, 0.1, 1, 14, 0);
      const rry = mapRange(ac, 0.1, 1, 9, 0);
      els.buildCard.style.opacity = ro.toFixed(3);
      els.buildCard.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) scale(${rs.toFixed(4)}) rotateX(${rrx.toFixed(2)}deg) rotateY(${rry.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
    }
    if (els.rightCardAccent) {
      els.rightCardAccent.style.transform = `scaleX(${mapRange(ac, 0.28, 1, 0, 1).toFixed(4)})`;
    }

    const analyzerNumY = mapRange(smooth.analyzerPass, 0, 1, 30, -30);
    els.analyzerNums.forEach((n) => {
      n.style.transform = `translateY(${analyzerNumY.toFixed(2)}px)`;
    });
    applyWordGroup(wordGroups.analyzerCards, ac);

    // 4. How It Works heading
    const hh = smooth.howHeading;
    if (els.howKicker) {
      els.howKicker.style.opacity = mapRange(hh, 0, 0.45, 0, 1).toFixed(3);
      els.howKicker.style.transform = `translateY(${mapRange(hh, 0, 0.45, 20, 0).toFixed(2)}px)`;
      els.howKicker.style.letterSpacing = `${mapRange(hh, 0, 0.55, 5.5, 2).toFixed(2)}px`;
    }
    applyWordGroup(wordGroups.howHeading, hh);

    // 5. Three Step Cards 3D fan-in + connector
    const sp = smooth.steps;
    if (els.stepsConnectorFill) {
      els.stepsConnectorFill.style.transform = `scaleX(${mapRange(sp, 0.12, 0.92, 0, 1).toFixed(4)})`;
    }

    if (els.stepCard1) {
      els.stepCard1.style.opacity = mapRange(sp, 0, 0.65, 0.06, 1).toFixed(3);
      els.stepCard1.style.transform = `translateY(${mapRange(sp, 0, 0.7, 84, 0).toFixed(2)}px) scale(${mapRange(sp, 0, 0.7, 0.89, 1).toFixed(4)}) rotateX(${mapRange(sp, 0, 0.7, 18, 0).toFixed(2)}deg) rotateY(${mapRange(sp, 0, 0.7, -8, 0).toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
    }
    if (els.stepIcon1) {
      els.stepIcon1.style.transform = `rotate(${mapRange(sp, 0, 0.7, -28, 0).toFixed(2)}deg)`;
    }

    if (els.stepCard2) {
      els.stepCard2.style.opacity = mapRange(sp, 0.15, 0.8, 0.06, 1).toFixed(3);
      els.stepCard2.style.transform = `translateY(${mapRange(sp, 0.15, 0.85, 108, 0).toFixed(2)}px) scale(${mapRange(sp, 0.15, 0.85, 0.89, 1).toFixed(4)}) rotateX(${mapRange(sp, 0.15, 0.85, 20, 0).toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
    }
    if (els.stepIcon2) {
      els.stepIcon2.style.transform = `rotate(${mapRange(sp, 0.15, 0.85, -36, 0).toFixed(2)}deg)`;
    }

    if (els.stepCard3) {
      els.stepCard3.style.opacity = mapRange(sp, 0.3, 0.95, 0.06, 1).toFixed(3);
      els.stepCard3.style.transform = `translateY(${mapRange(sp, 0.3, 1, 132, 0).toFixed(2)}px) scale(${mapRange(sp, 0.3, 1, 0.89, 1).toFixed(4)}) rotateX(${mapRange(sp, 0.3, 1, 18, 0).toFixed(2)}deg) rotateY(${mapRange(sp, 0.3, 1, 8, 0).toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;
    }
    if (els.stepIcon3) {
      els.stepIcon3.style.transform = `rotate(${mapRange(sp, 0.3, 1, -28, 0).toFixed(2)}deg)`;
    }

    const stepNumY = mapRange(smooth.howPass, 0, 1, 24, -24);
    els.howStepNums.forEach((n) => {
      n.style.transform = `translateY(${stepNumY.toFixed(2)}px)`;
    });
    applyWordGroup(wordGroups.stepsGrid, sp);

    // 6. Footer reveal
    const fp = smooth.footer;
    if (els.siteFooter) {
      els.siteFooter.style.transform = `translateY(${mapRange(fp, 0, 1, 34, 0).toFixed(2)}px)`;
      els.siteFooter.style.opacity = mapRange(fp, 0, 0.85, 0.15, 1).toFixed(3);
    }
    applyWordGroup(wordGroups.footer, fp);

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ============================================================================
// 4. Magnetic Links & Spotlight Hover Cards
// ============================================================================

function initMicroInteractions() {
  document.querySelectorAll('.magnetic-link').forEach((link) => {
    const strength = 0.22;
    link.addEventListener('mousemove', (event) => {
      const rect = link.getBoundingClientRect();
      const offsetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const offsetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
      link.style.transform = `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
    });
    link.addEventListener('mouseleave', () => {
      link.style.transform = '';
    });
  });

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });
}

// ============================================================================
// 5. Shared Matched Posted Jobs Renderer (Once-Only Animated Role Fit %)
// ============================================================================

function animateCountUp(el, target, delayMs, onDone) {
  const durationMs = 1150;
  let startTime = null;
  let timerId = null;
  let rafId = null;

  timerId = window.setTimeout(() => {
    function step(now) {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = clamp(elapsed / durationMs, 0, 1);
      const eased = easeOutCalc(progress);
      el.textContent = `${Math.round(eased * target)}%`;

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        el.textContent = `${target}%`;
        if (onDone) onDone();
      }
    }
    rafId = requestAnimationFrame(step);
  }, delayMs);

  return () => {
    if (timerId) clearTimeout(timerId);
    if (rafId) cancelAnimationFrame(rafId);
  };
}

function createMatchedJobsController(containerEl, scrollRootEl) {
  let activeObserver = null;
  let activeCleanups = [];

  const state = {
    result: null,
    profileLabel: '',
    headingText: 'Best jobs for your built resume.',
    workModeFilter: 'All',
    appliedJobIds: new Set(),
    savedJobIds: new Set(),
    seenJobIds: new Set(),
    topScoreAnimated: false,
  };

  function cleanupObservers() {
    if (activeObserver) {
      activeObserver.disconnect();
      activeObserver = null;
    }
    activeCleanups.forEach((fn) => fn());
    activeCleanups = [];
  }

  function render() {
    cleanupObservers();
    if (!state.result) return;

    const { topRole, topMatchPercent, matchedJobs } = state.result;
    const visibleJobs =
      state.workModeFilter === 'All'
        ? matchedJobs
        : matchedJobs.filter((job) => job.workMode === state.workModeFilter);

    const filterModes = ['All', 'Remote', 'Hybrid', 'On-site'];
    const filterButtonsHtml = filterModes
      .map(
        (mode) => `
          <button
            type="button"
            role="tab"
            aria-selected="${state.workModeFilter === mode ? 'true' : 'false'}"
            class="jobs-filter-btn ${state.workModeFilter === mode ? 'active' : ''}"
            data-filter-mode="${mode}"
          >${mode}</button>`
      )
      .join('');

    const jobCardsHtml = visibleJobs
      .map((job, idx) => {
        const isTopPick = idx < 3 && state.workModeFilter === 'All';
        const isApplied = state.appliedJobIds.has(job.id);
        const isSaved = state.savedJobIds.has(job.id);
        const alreadySeen = state.seenJobIds.has(job.id);
        const rankLabel = String(idx + 1).padStart(2, '0');
        const cardDelay = Math.min(idx * 0.045, 0.55).toFixed(3);
        const meterDelayMs = idx < 3 ? 100 + idx * 80 : 60;

        const matchedSkillsHtml = (job.matchedSkills || [])
          .map((skill) => `<span class="job-skill matched">✓ ${escapeHtml(skill)}</span>`)
          .join('');
        const missingSkillsHtml = (job.missingSkills || [])
          .slice(0, 3)
          .map((skill) => `<span class="job-skill">${escapeHtml(skill)}</span>`)
          .join('');

        return `
          <article
            class="job-match-card ${isTopPick ? 'top-fit' : ''}"
            style="--card-delay:${cardDelay}s"
            data-job-id="${escapeHtml(job.id)}"
          >
            <div class="job-card-left">
              <div class="job-card-meta-top">
                <span class="job-rank-num">#${rankLabel}</span>
                <span class="job-category-label">${escapeHtml(job.roleCategory)}</span>
                ${isTopPick ? '<span class="job-top-badge">TOP ROLE FIT</span>' : ''}
                <span class="job-posted-time">${escapeHtml(job.postedAgo)}</span>
              </div>

              <h3 class="job-card-title">${escapeHtml(job.title)}</h3>
              <p class="job-card-company">
                ${escapeHtml(job.company)} <span>•</span> ${escapeHtml(job.location)} <span>•</span> ${escapeHtml(job.workMode)}
                <span>•</span> ${escapeHtml(job.experienceLabel)} <span>•</span>
                <strong>${escapeHtml(job.salary)}</strong>
              </p>

              <p class="job-card-desc">${escapeHtml(job.summary)}</p>

              <p class="job-fit-reason">
                <span>✦</span> ${escapeHtml(job.fitReason)}
              </p>

              <div class="job-skills-row">
                ${matchedSkillsHtml}
                ${missingSkillsHtml}
              </div>
            </div>

            <div class="job-card-right">
              <div
                class="job-match-meter"
                data-job-meter="${escapeHtml(job.id)}"
                data-target="${job.matchPercent}"
                data-delay-ms="${meterDelayMs}"
                data-seen="${alreadySeen ? '1' : '0'}"
              >
                <div class="job-match-percent-row">
                  <span class="job-match-value">${alreadySeen ? `${job.matchPercent}%` : '0%'}</span>
                  <small>ROLE FIT</small>
                </div>
                <div class="job-match-bar-track" aria-hidden="true">
                  <div
                    class="job-match-bar-fill ${alreadySeen ? 'instant' : ''}"
                    style="transform:scaleX(${alreadySeen ? (job.matchPercent / 100).toFixed(4) : '0'})"
                  ></div>
                </div>
              </div>

              <div class="job-card-actions">
                <button
                  type="button"
                  class="job-save-btn ${isSaved ? 'saved' : ''}"
                  data-save-job="${escapeHtml(job.id)}"
                >
                  ${isSaved ? '★ SAVED' : '☆ SAVE'}
                </button>
                <button
                  type="button"
                  class="job-apply-btn ${isApplied ? 'applied' : ''}"
                  data-apply-job="${escapeHtml(job.id)}"
                >
                  ${isApplied ? 'APPLIED ✓' : 'APPLY NOW ↗'}
                </button>
              </div>
            </div>
          </article>`;
      })
      .join('');

    containerEl.innerHTML = `
      <section class="jobs-match-stage">
        <div class="jobs-match-header">
          <div>
            <div class="builder-kicker resume-sheet-kicker">
              <span class="eyebrow-line"></span>
              ROLE MATCHED POSTED JOBS
            </div>
            <h2 class="jobs-match-title">
              ${buildAnimatedWordsHtml(state.headingText, 0.05, 0.045)}
            </h2>
            <p class="jobs-match-subtitle">
              Ranked from highest role fit percentage to lowest based on your skills,
              education, experience, and preferences.
            </p>
          </div>

          <div class="jobs-top-fit-box">
            <small>BEST ROLE FIT</small>
            <strong>${escapeHtml(topRole)}</strong>
            <div class="jobs-top-fit-score">
              <span id="topFitPercentVal">${state.topScoreAnimated ? `${topMatchPercent}%` : '0%'}</span>
              <small>TOP MATCH</small>
            </div>
          </div>
        </div>

        <div class="jobs-control-bar">
          <div class="jobs-profile-summary">
            <span>
              Showing <strong>${visibleJobs.length}</strong> posted jobs for
              <strong>${escapeHtml(state.profileLabel)}</strong>
            </span>
          </div>

          <div class="jobs-filter-group" role="tablist" aria-label="Filter by work mode">
            ${filterButtonsHtml}
          </div>
        </div>

        <div class="jobs-list">
          ${jobCardsHtml}
        </div>
      </section>`;

    // Animate Top Fit score once
    const topEl = containerEl.querySelector('#topFitPercentVal');
    if (topEl && !state.topScoreAnimated) {
      state.topScoreAnimated = true;
      const stopTop = animateCountUp(topEl, topMatchPercent, 120);
      activeCleanups.push(stopTop);
    }

    // Bind work-mode filter tabs
    containerEl.querySelectorAll('[data-filter-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.workModeFilter = btn.getAttribute('data-filter-mode') || 'All';
        render();
      });
    });

    // Bind Save buttons (in-place toggle so meters never re-animate)
    containerEl.querySelectorAll('[data-save-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const jobId = btn.getAttribute('data-save-job');
        if (!jobId) return;
        if (state.savedJobIds.has(jobId)) {
          state.savedJobIds.delete(jobId);
          btn.classList.remove('saved');
          btn.textContent = '☆ SAVE';
        } else {
          state.savedJobIds.add(jobId);
          btn.classList.add('saved');
          btn.textContent = '★ SAVED';
        }
      });
    });

    // Bind Apply buttons (in-place toggle)
    containerEl.querySelectorAll('[data-apply-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const jobId = btn.getAttribute('data-apply-job');
        if (!jobId || state.appliedJobIds.has(jobId)) return;
        state.appliedJobIds.add(jobId);
        btn.classList.add('applied');
        btn.textContent = 'APPLIED ✓';
      });
    });

    // Observe each unseen Role Fit % meter and animate ONCE on first scroll into view
    const unseenMeters = containerEl.querySelectorAll('[data-job-meter][data-seen="0"]');
    if (unseenMeters.length > 0) {
      activeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const meter = entry.target;
            const jobId = meter.getAttribute('data-job-meter');
            if (!jobId || state.seenJobIds.has(jobId) || meter.getAttribute('data-started') === '1') {
              activeObserver?.unobserve(meter);
              return;
            }

            meter.setAttribute('data-started', '1');
            activeObserver?.unobserve(meter);

            const target = parseInt(meter.getAttribute('data-target') || '0', 10);
            const delayMs = parseInt(meter.getAttribute('data-delay-ms') || '60', 10);
            const valueEl = meter.querySelector('.job-match-value');
            const statusEl = meter.querySelector('.job-match-percent-row small');
            const fillEl = meter.querySelector('.job-match-bar-fill');

            if (valueEl) valueEl.classList.add('calculating');
            if (statusEl) {
              statusEl.textContent = 'CALCULATING';
              statusEl.classList.add('calc-status-active');
            }

            if (fillEl) {
              window.setTimeout(() => {
                fillEl.style.transform = `scaleX(${(target / 100).toFixed(4)})`;
              }, delayMs);
            }

            if (valueEl) {
              const stop = animateCountUp(valueEl, target, delayMs, () => {
                state.seenJobIds.add(jobId);
                meter.setAttribute('data-seen', '1');
                valueEl.classList.remove('calculating');
                valueEl.classList.add('pop-done');
                if (statusEl) {
                  statusEl.textContent = 'ROLE FIT';
                  statusEl.classList.remove('calc-status-active');
                }
              });
              activeCleanups.push(stop);
            }
          });
        },
        {
          root: scrollRootEl || null,
          threshold: 0.22,
        }
      );

      unseenMeters.forEach((m) => activeObserver.observe(m));
    }
  }

  return {
    mount(result, profileLabel, headingText) {
      cleanupObservers();
      state.result = result;
      state.profileLabel = profileLabel;
      state.headingText = headingText;
      state.workModeFilter = 'All';
      state.appliedJobIds = new Set();
      state.savedJobIds = new Set();
      state.seenJobIds = new Set();
      state.topScoreAnimated = false;
      render();
    },
    destroy() {
      cleanupObservers();
    },
  };
}

// ============================================================================
// 6. Build Your Resume 9-Step Animated Flow + A4 Resume Sheet + Find Job
// ============================================================================

const EXPERIENCE_OPTIONS = [
  'Fresher',
  'Less than 1 year',
  '1-2 years',
  '3-5 years',
  '5+ years',
];

const WORK_MODE_OPTIONS = [
  { value: 'Any', label: 'Any work mode', hint: 'Open to all opportunities' },
  { value: 'Remote', label: 'Remote', hint: 'Work from anywhere' },
  { value: 'Hybrid', label: 'Hybrid', hint: 'Mix of office & home' },
  { value: 'On-site', label: 'On-site', hint: 'In-office collaboration' },
];

const SALARY_PRESETS = [
  '₹3–5 LPA',
  '₹5–8 LPA',
  '₹8–12 LPA',
  '₹12–18 LPA',
  '₹18+ LPA',
  'Negotiable',
];

const BUILDER_STEPS = [
  {
    key: 'full_name',
    number: '01',
    shortLabel: 'Name',
    kicker: 'STEP 01 — IDENTITY',
    title: 'What is your full name?',
    subtitle: 'Let us start with how employers should address you.',
  },
  {
    key: 'education',
    number: '02',
    shortLabel: 'Education',
    kicker: 'STEP 02 — EDUCATION',
    title: 'What is your education?',
    subtitle: 'Share your highest degree, stream, or current qualification.',
  },
  {
    key: 'skills',
    number: '03',
    shortLabel: 'Skills',
    kicker: 'STEP 03 — SKILLS',
    title: 'What are your core skills?',
    subtitle: 'List your technical or professional skills separated by commas.',
  },
  {
    key: 'experience',
    number: '04',
    shortLabel: 'Experience',
    kicker: 'STEP 04 — EXPERIENCE',
    title: 'How much experience do you have?',
    subtitle: 'Pick the stage that best reflects your career journey.',
  },
  {
    key: 'location',
    number: '05',
    shortLabel: 'Location',
    kicker: 'STEP 05 — LOCATION',
    title: 'Where would you prefer to work?',
    subtitle: 'Enter your preferred city, region, or country.',
  },
  {
    key: 'work_mode',
    number: '06',
    shortLabel: 'Work Mode',
    kicker: 'STEP 06 — WORK MODE',
    title: 'Choose your preferred work mode.',
    subtitle: 'Tell us the work environment that suits you best.',
  },
  {
    key: 'expected_salary',
    number: '07',
    shortLabel: 'Salary',
    kicker: 'STEP 07 — EXPECTED SALARY',
    title: 'What is your expected salary?',
    subtitle: 'Pick a range or enter your expected annual compensation.',
  },
  {
    key: 'summary',
    number: '08',
    shortLabel: 'Summary',
    kicker: 'STEP 08 — PROFESSIONAL SUMMARY',
    title: 'Write a short career summary.',
    subtitle: 'Highlight your strengths, goals, and the kind of role you want next.',
  },
  {
    key: 'contact',
    number: '09',
    shortLabel: 'Contact',
    kicker: 'STEP 09 — CONTACT DETAILS',
    title: 'Share your phone number & email.',
    subtitle: 'Final step — add your contact details to generate your resume sheet.',
  },
];

function initBuildResumeFlow() {
  const modal = document.getElementById('builderModal');
  const stage = document.getElementById('builderStage');
  const ambientNumber = document.getElementById('builderAmbientNumber');
  const container = document.getElementById('builderContainer');
  const stepCounter = document.getElementById('builderStepCounter');
  const progressFill = document.getElementById('builderProgressFill');
  const footerRail = document.getElementById('builderFooterRail');
  const backToSheetBtn = document.getElementById('builderBackToSheetBtn');
  const closeBtn = document.getElementById('builderCloseBtn');
  const openBtn = document.getElementById('openBuilderBtn');
  const openBtnLabel = document.getElementById('openBuilderBtnLabel');
  const buildStatusEl = document.getElementById('buildStatus');

  const jobsController = createMatchedJobsController(container, modal);

  const formData = {
    full_name: '',
    education: '',
    skills: '',
    experience: '',
    location: '',
    work_mode: 'Any',
    expected_salary: '',
    summary: '',
    phone: '',
    email: '',
  };

  let isOpen = false;
  let hasCompleted = false;
  let step = 0;
  let direction = 1;
  let view = 'steps'; // 'steps' | 'sheet' | 'jobs'
  let errorMsg = null;

  function renderFooterRail() {
    footerRail.innerHTML = BUILDER_STEPS.map((item, idx) => {
      const isActive = view === 'steps' && idx === step;
      const isDone = view !== 'steps' || idx < step;
      return `
        <button
          type="button"
          class="builder-rail-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}"
          data-rail-idx="${idx}"
        >
          <span>${item.number}</span>
          <small>${item.shortLabel}</small>
        </button>`;
    }).join('');

    footerRail.querySelectorAll('[data-rail-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-rail-idx') || '0', 10);
        const isDone = view !== 'steps' || idx < step;
        if (isDone || idx <= step) {
          direction = idx < step ? -1 : 1;
          view = 'steps';
          step = idx;
          errorMsg = null;
          render();
        }
      });
    });
  }

  function updateHeaderAndLayout() {
    const currentStep = BUILDER_STEPS[step];
    const progressPercent = view === 'steps' ? ((step + 1) / BUILDER_STEPS.length) * 100 : 100;

    stepCounter.textContent =
      view === 'jobs'
        ? '20 POSTED JOBS MATCHED'
        : view === 'sheet'
          ? 'RESUME BUILT'
          : `STEP ${currentStep.number} OF 0${BUILDER_STEPS.length}`;

    progressFill.style.transform = `scaleX(${(progressPercent / 100).toFixed(4)})`;
    backToSheetBtn.hidden = view !== 'jobs';

    const isExpanded = view === 'sheet' || view === 'jobs';
    stage.classList.toggle('is-sheet-view', isExpanded);
    container.className = `builder-container ${
      view === 'jobs'
        ? 'builder-jobs-container'
        : view === 'sheet'
          ? 'builder-sheet-container'
          : ''
    }`;

    if (view === 'steps') {
      ambientNumber.hidden = false;
      ambientNumber.innerHTML = `<span class="builder-ambient-num-inner ${direction < 0 ? 'dir-back' : ''}">${currentStep.number}</span>`;
    } else {
      ambientNumber.hidden = true;
      ambientNumber.innerHTML = '';
    }
  }

  function validateCurrentStep() {
    const key = BUILDER_STEPS[step].key;
    if (key === 'full_name' && !formData.full_name.trim()) return 'Please enter your full name to continue.';
    if (key === 'education' && !formData.education.trim()) return 'Please enter your education to continue.';
    if (key === 'skills' && !formData.skills.trim()) return 'Please add at least one skill to continue.';
    if (key === 'experience' && !formData.experience.trim()) return 'Please select your experience level.';
    if (key === 'location' && !formData.location.trim()) return 'Please enter your preferred location.';
    if (key === 'expected_salary' && !formData.expected_salary.trim()) return 'Please select or enter your expected salary.';
    if (key === 'summary' && !formData.summary.trim()) return 'Please write a brief summary about yourself.';
    if (key === 'contact') {
      const phone = formData.phone.trim();
      const email = formData.email.trim();
      if (!phone) return 'Please enter your phone number.';
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return 'Please enter a valid email address.';
      }
    }
    return null;
  }

  function handleNext() {
    const validationError = validateCurrentStep();
    if (validationError) {
      errorMsg = validationError;
      const errEl = container.querySelector('#builderErrorMsg');
      if (errEl) {
        errEl.textContent = errorMsg;
        errEl.hidden = false;
      }
      return;
    }

    errorMsg = null;
    if (step < BUILDER_STEPS.length - 1) {
      direction = 1;
      step += 1;
      render();
    } else {
      direction = 1;
      view = 'sheet';
      hasCompleted = true;
      if (buildStatusEl) {
        buildStatusEl.textContent = `Profile built for ${formData.full_name} — ready for career analysis.`;
        buildStatusEl.hidden = false;
      }
      if (openBtnLabel) {
        openBtnLabel.textContent = 'View Resume Sheet';
      }
      render();
    }
  }

  function handleBack() {
    errorMsg = null;
    if (view === 'jobs') {
      direction = -1;
      view = 'sheet';
      render();
      return;
    }
    if (view === 'sheet') {
      direction = -1;
      view = 'steps';
      step = BUILDER_STEPS.length - 1;
      render();
      return;
    }
    if (step > 0) {
      direction = -1;
      step -= 1;
      render();
    } else {
      closeModal();
    }
  }

  function renderStepFieldHtml(key) {
    if (key === 'full_name') {
      return `<input id="builderInput" type="text" class="builder-text-input" placeholder="Enter your name" value="${escapeHtml(formData.full_name)}" />`;
    }
    if (key === 'education') {
      return `<input id="builderInput" type="text" class="builder-text-input" placeholder="e.g. BCA, B.Tech, MBA" value="${escapeHtml(formData.education)}" />`;
    }
    if (key === 'skills') {
      return `<textarea id="builderTextarea" rows="4" class="builder-textarea" placeholder="e.g. Python, SQL, Excel, Power BI, Machine Learning...">${escapeHtml(formData.skills)}</textarea>`;
    }
    if (key === 'experience') {
      return `
        <div class="builder-options-grid">
          ${EXPERIENCE_OPTIONS.map(
            (opt, idx) => `
              <button
                type="button"
                class="builder-option-card ${formData.experience === opt ? 'selected' : ''}"
                style="--opt-delay:${(0.08 + idx * 0.045).toFixed(3)}s"
                data-option-val="${escapeHtml(opt)}"
              >
                <span class="builder-option-index">0${idx + 1}</span>
                <strong>${escapeHtml(opt)}</strong>
              </button>`
          ).join('')}
        </div>`;
    }
    if (key === 'location') {
      return `<input id="builderInput" type="text" class="builder-text-input" placeholder="e.g. Delhi, India" value="${escapeHtml(formData.location)}" />`;
    }
    if (key === 'work_mode') {
      return `
        <div class="builder-options-grid two-col">
          ${WORK_MODE_OPTIONS.map(
            (opt, idx) => `
              <button
                type="button"
                class="builder-option-card ${formData.work_mode === opt.value ? 'selected' : ''}"
                style="--opt-delay:${(0.08 + idx * 0.05).toFixed(3)}s"
                data-option-val="${escapeHtml(opt.value)}"
              >
                <span class="builder-option-index">0${idx + 1}</span>
                <strong>${escapeHtml(opt.label)}</strong>
                <small>${escapeHtml(opt.hint)}</small>
              </button>`
          ).join('')}
        </div>`;
    }
    if (key === 'expected_salary') {
      return `
        <div class="builder-salary-stack">
          <div class="builder-options-grid three-col">
            ${SALARY_PRESETS.map(
              (preset, idx) => `
                <button
                  type="button"
                  class="builder-option-card compact ${formData.expected_salary === preset ? 'selected' : ''}"
                  style="--opt-delay:${(0.06 + idx * 0.04).toFixed(3)}s"
                  data-salary-preset="${escapeHtml(preset)}"
                >
                  <span class="builder-option-index">0${idx + 1}</span>
                  <strong>${escapeHtml(preset)}</strong>
                </button>`
            ).join('')}
          </div>
          <input
            id="builderInput"
            type="text"
            class="builder-text-input"
            placeholder="Or type custom expected salary (e.g. ₹6.5 LPA / $75k)"
            value="${escapeHtml(formData.expected_salary)}"
          />
        </div>`;
    }
    if (key === 'summary') {
      return `<textarea id="builderTextarea" rows="4" class="builder-textarea" placeholder="e.g. Detail-oriented BCA graduate passionate about data analytics, Python, and building practical solutions...">${escapeHtml(formData.summary)}</textarea>`;
    }
    if (key === 'contact') {
      return `
        <div class="builder-contact-grid">
          <div class="builder-input-group">
            <label for="builder_phone">Phone Number</label>
            <input
              id="builder_phone"
              type="tel"
              class="builder-text-input"
              placeholder="e.g. +91 98765 43210"
              value="${escapeHtml(formData.phone)}"
            />
          </div>
          <div class="builder-input-group">
            <label for="builder_email">Email Address</label>
            <input
              id="builder_email"
              type="email"
              class="builder-text-input"
              placeholder="e.g. alex@example.com"
              value="${escapeHtml(formData.email)}"
            />
          </div>
        </div>`;
    }
    return '';
  }

  function renderStepView() {
    jobsController.destroy();
    const currentStep = BUILDER_STEPS[step];

    container.innerHTML = `
      <div class="builder-step-panel ${direction < 0 ? 'dir-back' : ''}">
        <div class="builder-kicker">
          <span class="eyebrow-line"></span>
          ${currentStep.kicker}
        </div>
        <h2 class="builder-question">
          ${buildAnimatedWordsHtml(currentStep.title, 0.05, 0.045)}
        </h2>
        <p class="builder-subtitle">${escapeHtml(currentStep.subtitle)}</p>

        <div class="builder-field-area">
          ${renderStepFieldHtml(currentStep.key)}
          <p class="builder-error" id="builderErrorMsg" role="alert" ${errorMsg ? '' : 'hidden'}>${escapeHtml(errorMsg || '')}</p>
        </div>

        <div class="builder-actions">
          <button type="button" class="secondary-btn" id="builderPrevBtn">
            ${step === 0 ? 'CANCEL' : '← PREVIOUS'}
          </button>
          <button type="button" class="primary-btn builder-next-btn" id="builderNextBtn">
            ${step === BUILDER_STEPS.length - 1 ? 'GENERATE MY RESUME' : 'CONTINUE'}
            <span>↗</span>
          </button>
        </div>
      </div>`;

    const clearErr = () => {
      errorMsg = null;
      const errEl = container.querySelector('#builderErrorMsg');
      if (errEl) errEl.hidden = true;
    };

    const singleInput = container.querySelector('#builderInput');
    if (singleInput) {
      singleInput.focus();
      singleInput.addEventListener('input', (e) => {
        formData[currentStep.key] = e.target.value;
        clearErr();
        if (currentStep.key === 'expected_salary') {
          container.querySelectorAll('[data-salary-preset]').forEach((btn) => {
            btn.classList.toggle('selected', btn.getAttribute('data-salary-preset') === e.target.value);
          });
        }
      });
      singleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNext();
        }
      });
    }

    const textarea = container.querySelector('#builderTextarea');
    if (textarea) {
      textarea.focus();
      textarea.addEventListener('input', (e) => {
        formData[currentStep.key] = e.target.value;
        clearErr();
      });
    }

    const phoneInput = container.querySelector('#builder_phone');
    const emailInput = container.querySelector('#builder_email');
    if (phoneInput && emailInput) {
      phoneInput.focus();
      phoneInput.addEventListener('input', (e) => {
        formData.phone = e.target.value;
        clearErr();
      });
      emailInput.addEventListener('input', (e) => {
        formData.email = e.target.value;
        clearErr();
      });
      [phoneInput, emailInput].forEach((inp) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleNext();
          }
        });
      });
    }

    container.querySelectorAll('[data-option-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-option-val') || '';
        formData[currentStep.key] = val;
        clearErr();
        container.querySelectorAll('[data-option-val]').forEach((b) => {
          b.classList.toggle('selected', b === btn);
        });
      });
    });

    container.querySelectorAll('[data-salary-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-salary-preset') || '';
        formData.expected_salary = val;
        clearErr();
        if (singleInput) singleInput.value = val;
        container.querySelectorAll('[data-salary-preset]').forEach((b) => {
          b.classList.toggle('selected', b === btn);
        });
      });
    });

    container.querySelector('#builderPrevBtn')?.addEventListener('click', handleBack);
    container.querySelector('#builderNextBtn')?.addEventListener('click', handleNext);
  }

  function renderSheetView() {
    jobsController.destroy();
    const skills = formData.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    container.innerHTML = `
      <div class="resume-sheet-stage">
        <div class="resume-sheet-intro">
          <div>
            <div class="builder-kicker resume-sheet-kicker">
              <span class="eyebrow-line"></span>
              YOUR RESUME IS READY
            </div>
            <h2 class="resume-sheet-heading">
              ${buildAnimatedWordsHtml('Built in your CareerMind theme.', 0.05, 0.045)}
            </h2>
          </div>

          <div class="resume-sheet-toolbar">
            <button type="button" class="secondary-btn" id="sheetEditBtn">
              ← EDIT DETAILS
            </button>
            <button type="button" class="primary-btn builder-next-btn" id="sheetFindJobBtn">
              FIND JOB <span>↗</span>
            </button>
          </div>
        </div>

        <article class="resume-sheet">
          <div class="resume-sheet-top-bar" aria-hidden="true"></div>

          <header class="resume-sheet-header">
            <div class="resume-sheet-identity">
              <span class="resume-sheet-tag">CURRICULUM VITAE</span>
              <h1>${escapeHtml(formData.full_name)}</h1>
              <p class="resume-sheet-roleline">
                ${escapeHtml(formData.education)}
                <span>•</span>
                ${escapeHtml(formData.experience)}
              </p>
            </div>

            <div class="resume-sheet-contact">
              <div>
                <small>PHONE</small>
                <span>${escapeHtml(formData.phone)}</span>
              </div>
              <div>
                <small>EMAIL</small>
                <span>${escapeHtml(formData.email)}</span>
              </div>
              <div>
                <small>LOCATION</small>
                <span>${escapeHtml(formData.location)}</span>
              </div>
            </div>
          </header>

          <div class="resume-sheet-body">
            <div class="resume-sheet-main">
              <section class="resume-sheet-section">
                <div class="resume-sheet-section-head">
                  <span>01</span>
                  <h3>Professional Summary</h3>
                </div>
                <p class="resume-sheet-summary-text">${escapeHtml(formData.summary)}</p>
              </section>

              <section class="resume-sheet-section">
                <div class="resume-sheet-section-head">
                  <span>02</span>
                  <h3>Core Skills</h3>
                </div>
                <div class="resume-sheet-skills">
                  ${skills.map((s) => `<span>${escapeHtml(s)}</span>`).join('')}
                </div>
              </section>

              <section class="resume-sheet-section">
                <div class="resume-sheet-section-head">
                  <span>03</span>
                  <h3>Education</h3>
                </div>
                <div class="resume-sheet-edu-card">
                  <span class="resume-sheet-dot" aria-hidden="true"></span>
                  <div>
                    <strong>${escapeHtml(formData.education)}</strong>
                    <p>Qualification &amp; Academic Background</p>
                  </div>
                </div>
              </section>
            </div>

            <aside class="resume-sheet-aside">
              <div class="resume-sheet-aside-block">
                <small>EXPERIENCE LEVEL</small>
                <strong>${escapeHtml(formData.experience)}</strong>
              </div>
              <div class="resume-sheet-aside-block">
                <small>PREFERRED WORK MODE</small>
                <strong>${escapeHtml(formData.work_mode)}</strong>
              </div>
              <div class="resume-sheet-aside-block">
                <small>PREFERRED LOCATION</small>
                <strong>${escapeHtml(formData.location)}</strong>
              </div>
              <div class="resume-sheet-aside-block highlight">
                <small>EXPECTED SALARY</small>
                <strong>${escapeHtml(formData.expected_salary)}</strong>
              </div>
              <div class="resume-sheet-aside-block">
                <small>DIRECT CONTACT</small>
                <p>${escapeHtml(formData.phone)}</p>
                <p>${escapeHtml(formData.email)}</p>
              </div>
            </aside>
          </div>

          <footer class="resume-sheet-foot">
            <span class="resume-sheet-brand">career<span>mind.</span></span>
            <span>Built with CareerMind Resume Studio</span>
          </footer>
        </article>

        <div class="resume-sheet-bottom-actions">
          <div class="privacy-note builder-privacy">
            <span>🔒</span>
            Your resume is generated locally for you and is not saved as a permanent profile.
          </div>
          <button type="button" class="secondary-btn" id="sheetBackHomeBtn">
            BACK TO HOME PAGE
          </button>
        </div>
      </div>`;

   container.querySelector('#sheetFindJobBtn')?.addEventListener('click', async () => {
  direction = 1;
  view = 'jobs';
  updateHeaderAndLayout();
  renderFooterRail();
  modal.scrollTop = 0;
  const result = await fetchMatchedJobsFromFlaskOrLocal(formData);
  if (isOpen && view === 'jobs') {
    jobsController.mount(result, formData.full_name, 'Best jobs for your built resume.');
  }
});
  }

  function render() {
    updateHeaderAndLayout();
    renderFooterRail();
    modal.scrollTop = 0;

    if (view === 'steps') {
      renderStepView();
    } else if (view === 'sheet') {
      renderSheetView();
    }
  }

  function openModal() {
    isOpen = true;
    step = hasCompleted ? BUILDER_STEPS.length - 1 : 0;
    direction = 1;
    errorMsg = null;
    view = hasCompleted ? 'sheet' : 'steps';
    document.body.style.overflow = 'hidden';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    render();
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    jobsController.destroy();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  backToSheetBtn?.addEventListener('click', () => {
    direction = -1;
    view = 'sheet';
    render();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeModal();
  });
}

// ============================================================================
// 7. Uploaded Resume Preview & Find Jobs Flow
// ============================================================================

function initUploadResumeFlow() {
  const form = document.getElementById('uploadResumeForm');
  const fileInput = document.getElementById('resume');
  const fileNameEl = document.getElementById('fileName');
  const uploadStatusEl = document.getElementById('uploadStatus');

  const modal = document.getElementById('uploadModal');
  const container = document.getElementById('uploadContainer');
  const stepCounter = document.getElementById('uploadStepCounter');
  const progressFill = document.getElementById('uploadProgressFill');
  const backToPreviewBtn = document.getElementById('uploadBackToPreviewBtn');
  const closeBtn = document.getElementById('uploadCloseBtn');

  const jobsController = createMatchedJobsController(container, modal);

  let uploadedResume = null;
  let isOpen = false;
  let view = 'preview'; // 'preview' | 'jobs'

  function revokePreviousUrl() {
    if (uploadedResume && uploadedResume.previewUrl) {
      URL.revokeObjectURL(uploadedResume.previewUrl);
    }
  }

  fileInput?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    revokePreviousUrl();

    if (!file) {
      if (fileNameEl) fileNameEl.textContent = 'Maximum file size: 5 MB';
      uploadedResume = null;
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      if (fileNameEl) {
        fileNameEl.textContent = 'File exceeds 5 MB limit — please choose a smaller file';
      }
      event.target.value = '';
      uploadedResume = null;
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const lowerName = file.name.toLowerCase();
    const isImage =
      file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/.test(lowerName);
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');

    if (fileNameEl) fileNameEl.textContent = file.name;
    if (uploadStatusEl) uploadStatusEl.hidden = true;

    uploadedResume = {
      file,
      previewUrl,
      isImage,
      isPdf,
      extractedText: '',
    };

    if (!isImage && file.size < 1024 * 1024) {
      file
        .text()
        .then((raw) => {
          const readable = raw.replace(/[^\x20-\x7E\n]/g, ' ').slice(0, 6000);
          if (uploadedResume && uploadedResume.file === file) {
            uploadedResume.extractedText = readable;
          }
        })
        .catch(() => {});
    }
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!uploadedResume) {
      if (uploadStatusEl) {
        uploadStatusEl.textContent = 'Please choose a resume image, PDF, or DOCX file first.';
        uploadStatusEl.hidden = false;
      }
      return;
    }
    if (uploadStatusEl) uploadStatusEl.hidden = true;
    openModal();
  });

  function updateHeader() {
    stepCounter.textContent =
      view === 'preview' ? 'STEP 01 — UPLOADED RESUME' : '20 POSTED JOBS MATCHED';
    progressFill.style.transform = `scaleX(${view === 'preview' ? '0.5' : '1'})`;
    backToPreviewBtn.hidden = view !== 'jobs';
    container.className = `builder-container ${
      view === 'jobs' ? 'builder-jobs-container' : 'builder-sheet-container'
    }`;
  }

  async function openJobsView() {
    if (!uploadedResume) return;
    view = 'jobs';
    updateHeader();
    modal.scrollTop = 0;
    const result = await fetchUploadedMatchesFromFlaskOrLocal(uploadedResume);
    if (isOpen && view === 'jobs') {
      jobsController.mount(
        result,
        uploadedResume.file.name,
        'Best jobs for your uploaded resume.'
      );
    }
  }

  function renderPreview() {
    if (!uploadedResume) return;
    jobsController.destroy();
    updateHeader();
    modal.scrollTop = 0;

    const formatLabel = uploadedResume.isImage
      ? 'IMAGE RESUME'
      : uploadedResume.isPdf
        ? 'PDF DOCUMENT'
        : 'DOCX DOCUMENT';

    let previewMediaHtml = '';
    if (uploadedResume.isImage) {
      previewMediaHtml = `<img src="${uploadedResume.previewUrl}" alt="Uploaded resume preview: ${escapeHtml(uploadedResume.file.name)}" class="uploaded-resume-img" />`;
    } else if (uploadedResume.isPdf) {
      previewMediaHtml = `<iframe src="${uploadedResume.previewUrl}" title="Uploaded PDF resume: ${escapeHtml(uploadedResume.file.name)}" class="uploaded-resume-pdf"></iframe>`;
    } else {
      previewMediaHtml = `
        <div class="uploaded-doc-fallback">
          <div class="uploaded-doc-badge">DOCX</div>
          <h3>${escapeHtml(uploadedResume.file.name)}</h3>
          <p>
            Document uploaded successfully (${escapeHtml(formatFileSize(uploadedResume.file.size))}).
            Click <strong>Find Jobs</strong> below to see the best matching posted jobs for your resume.
          </p>
        </div>`;
    }

    container.innerHTML = `
      <div class="resume-sheet-stage">
        <div class="resume-sheet-intro">
          <div>
            <div class="builder-kicker resume-sheet-kicker">
              <span class="eyebrow-line"></span>
              UPLOADED RESUME PREVIEW
            </div>
            <h2 class="resume-sheet-heading">
              Your uploaded resume is ready.
            </h2>
          </div>

          <div class="resume-sheet-toolbar">
            <button type="button" class="secondary-btn" id="uploadChangeFileBtn">
              ← CHANGE FILE
            </button>
            <button type="button" class="primary-btn builder-next-btn" id="uploadFindJobsTopBtn">
              FIND JOBS <span>↗</span>
            </button>
          </div>
        </div>

        <div class="uploaded-preview-sheet">
          <div class="resume-sheet-top-bar" aria-hidden="true"></div>

          <div class="uploaded-preview-meta">
            <div>
              <small>FILE NAME</small>
              <strong>${escapeHtml(uploadedResume.file.name)}</strong>
            </div>
            <div>
              <small>FILE SIZE</small>
              <strong>${escapeHtml(formatFileSize(uploadedResume.file.size))}</strong>
            </div>
            <div>
              <small>FORMAT</small>
              <strong>${formatLabel}</strong>
            </div>
          </div>

          <div class="uploaded-preview-frame">
            ${previewMediaHtml}
          </div>
        </div>

        <div class="uploaded-preview-cta-bar">
          <div class="privacy-note builder-privacy">
            <span>🔒</span>
            Your uploaded resume is previewed locally and matched against posted roles.
          </div>
          <button type="button" class="primary-btn builder-next-btn" id="uploadFindJobsBottomBtn">
            FIND JOBS <span>↗</span>
          </button>
        </div>
      </div>`;

    container.querySelector('#uploadChangeFileBtn')?.addEventListener('click', closeModal);
    container.querySelector('#uploadFindJobsTopBtn')?.addEventListener('click', openJobsView);
    container.querySelector('#uploadFindJobsBottomBtn')?.addEventListener('click', openJobsView);
  }

  function openModal() {
    isOpen = true;
    view = 'preview';
    document.body.style.overflow = 'hidden';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    renderPreview();
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    jobsController.destroy();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', closeModal);
  backToPreviewBtn?.addEventListener('click', () => {
    view = 'preview';
    renderPreview();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeModal();
  });

  window.addEventListener('beforeunload', revokePreviousUrl);
}

// ============================================================================
// 8. Bootstrap Everything
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initRevealWords();
  initScrollChoreography();
  initMicroInteractions();
  initBuildResumeFlow();
  initUploadResumeFlow();
});
