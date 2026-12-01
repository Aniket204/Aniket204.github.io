/**
 * Single source of truth for every word on the site.
 * Edit text here — components only read from this file.
 */

export const profile = {
  name: 'Aniket Mehendale',
  first: 'Aniket',
  last: 'Mehendale',
  brand: 'am://',
  role: 'Full-stack Developer',
  title: 'Lead Engineer',
  company: 'Nitor Infotech',
  location: 'Pune, India',
  coords: '18.5204° N · 73.8567° E',
  timezone: 'Asia/Kolkata',
  tzLabel: 'IST',
  email: 'aniketmehendale2@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/aniketmehendale/',
    github: 'https://github.com/Aniket204',
  },
  /** File in /public — phone-free copy of the résumé. */
  resumePdf: 'Aniket-Mehendale-Resume.pdf',
  site: 'https://aniket204.github.io/',
  yearsLabel: '6+',
  summary:
    'Full-stack Developer with 6+ years building applications using Java, Spring Boot, React, Angular, Vue, cloud platforms and AI, focused on performance, architecture and delivery.',
  heroLine: 'Full-circle software engineer.',
  heroSub: 'Java · Spring Boot · React · Angular · Vue — from first spec to production, and back again.',
  /**
   * Hero headline: "I build ___". The word rolls through one set of layers, lands on
   * heroLoop, then the next set takes over — so every pass reaches the payoff quickly.
   */
  heroVerb: 'I build',
  heroLayers: [
    ['backends.', 'frontends.', 'pipelines.'],
    ['microservices.', 'interfaces.', 'prototypes.'],
    ['platforms.', 'workflows.', 'tools.'],
  ],
  heroLoop: 'the whole loop.',
  focus: ['Performance', 'Architecture', 'Delivery'],
} as const;

/* ------------------------------------------------------------------ */
/* Sections (nav, HUD, command palette all read this)                  */
/* ------------------------------------------------------------------ */

export interface SectionMeta {
  id: string;
  index: string;
  label: string;
}

export const sections: SectionMeta[] = [
  { id: 'about', index: '01', label: 'Full Circle' },
  { id: 'stack', index: '02', label: 'Stack Lab' },
  { id: 'experience', index: '03', label: 'Experience' },
  { id: 'projects', index: '04', label: 'Projects' },
  { id: 'contact', index: '05', label: 'Contact' },
];

/* ------------------------------------------------------------------ */
/* Full Circle — the loop I work in                                    */
/* ------------------------------------------------------------------ */

export const about = {
  title: 'Full stack is a layer cake. I work full circle.',
  body: [
    'Most engineers own a layer. Over 6+ years I have owned the loop — from R&D prototypes and clear specs, through UI/UX, Java & Spring Boot services and data workflows, to cloud delivery and mentoring the next engineer.',
    'Then I start the circle again, a little sharper each time.',
  ],
};

export interface CircleStage {
  id: string;
  title: string;
  line: string;
  detail: string;
  evidence: string;
}

export const circle: CircleStage[] = [
  {
    id: 'discover',
    title: 'Discover',
    line: 'R&D and rapid prototyping',
    detail: 'Led R&D and prototyping in a products & innovations team, owning projects through the full development cycle.',
    evidence: 'Bitwise',
  },
  {
    id: 'specify',
    title: 'Specify',
    line: 'Spec-driven, AI-assisted',
    detail: 'Turning requirements into clear specs and building with GitHub Copilot — cutting development and debug cycles by ~30%.',
    evidence: 'Nitor Infotech',
  },
  {
    id: 'design',
    title: 'Design',
    line: 'UI/UX, wireframe to polish',
    detail: 'Taking interfaces from wireframes to polished, user-tested components with a focus on usability and clarity.',
    evidence: 'Prompt Engineering Tool',
  },
  {
    id: 'build',
    title: 'Build',
    line: 'Frontend + backend',
    detail: 'React, Angular and Vue on the front; Java, Spring Boot and REST APIs behind them.',
    evidence: 'Nitor · Bitwise · Adloid',
  },
  {
    id: 'scale',
    title: 'Scale',
    line: 'Systems & data',
    detail: 'System design and service integration across a 12-microservice platform, plus backend workflows for large-scale data processing.',
    evidence: 'Nitor Infotech',
  },
  {
    id: 'ship',
    title: 'Ship',
    line: 'Cloud & CI/CD',
    detail: 'Docker, Azure, GCP and Harness CI/CD to get features in front of real users.',
    evidence: 'Cloud & tooling',
  },
  {
    id: 'mentor',
    title: 'Mentor',
    line: 'Quality & ownership',
    detail: 'Owning delivery and mentoring engineers on code quality, architecture and best practices — then the loop starts again.',
    evidence: 'Bitwise',
  },
];

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  source: string;
}

export const stats: Stat[] = [
  { value: 6, suffix: '+', label: 'Years shipping software', source: '2020 → now' },
  { value: 4, label: 'Companies', source: 'Nitor · Bitwise · Adloid · Tribestays' },
  { value: 12, label: 'Microservices on the platform I build', source: 'Nitor Infotech' },
  { value: 30, prefix: '~', suffix: '%', label: 'Faster dev & debug cycles', source: 'Spec-driven dev + Copilot' },
  { value: 90, suffix: '%', label: 'Less data-conversion time', source: 'ETL Conversion Tool' },
  { value: 30, suffix: '%', label: 'Faster load times', source: 'Prompt Engineering Tool' },
];

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export type SkillGroupId = 'frontend' | 'backend' | 'cloud' | 'practice';

export const skillGroups: { id: SkillGroupId; label: string; code: string }[] = [
  { id: 'frontend', label: 'Frontend', code: 'FE' },
  { id: 'backend', label: 'Backend', code: 'BE' },
  { id: 'cloud', label: 'Cloud & Tools', code: 'OPS' },
  { id: 'practice', label: 'Practices', code: 'CRAFT' },
];

export interface Skill {
  id: string; // also the icon key in src/lib/icons.ts
  name: string;
  group: SkillGroupId;
  note: string;
  usedAt?: string[];
  featured?: boolean;
}

export const skills: Skill[] = [
  // Frontend
  { id: 'react', name: 'React', group: 'frontend', featured: true, note: 'My frontend home — interactive UIs, from a real-time 3D frontend to a prompt-library app.', usedAt: ['Adloid', 'Bitwise', 'Prompt Engineering Tool'] },
  { id: 'angular', name: 'Angular', group: 'frontend', note: 'Rule-heavy enterprise UIs and conversion tooling.', usedAt: ['Bitwise', 'ETL Conversion Tool'] },
  { id: 'vue', name: 'Vue', group: 'frontend', note: 'Feature work on a large-scale credit bureau platform.', usedAt: ['Nitor Infotech'] },
  { id: 'javascript', name: 'JavaScript', group: 'frontend', note: 'The language under every frontend I ship.' },
  { id: 'typescript', name: 'TypeScript', group: 'frontend', note: 'Typed, maintainable frontends at scale.' },
  { id: 'redux', name: 'Redux', group: 'frontend', note: 'Predictable state for complex React apps.' },
  { id: 'html', name: 'HTML', group: 'frontend', note: 'Semantic, accessible markup.' },
  { id: 'css', name: 'CSS', group: 'frontend', note: 'Layout, motion and theming.' },
  { id: 'mui', name: 'Material UI', group: 'frontend', note: 'Component systems for fast, consistent UI.' },
  { id: 'quasar', name: 'Quasar', group: 'frontend', note: 'Vue component framework for production apps.' },
  { id: 'jest', name: 'Jest', group: 'frontend', note: 'Unit tests for frontend logic.' },
  // Backend
  { id: 'java', name: 'Java', group: 'backend', featured: true, note: 'My backend home — services, workflows and rule engines.', usedAt: ['Nitor Infotech', 'Bitwise', 'ETL Conversion Tool'] },
  { id: 'springboot', name: 'Spring Boot', group: 'backend', note: 'REST APIs and microservices.', usedAt: ['Nitor Infotech', 'Bitwise', 'ETL Conversion Tool'] },
  { id: 'rest', name: 'REST APIs', group: 'backend', note: 'Designed and implemented APIs for complex backend workflows.', usedAt: ['Nitor Infotech', 'Data Products Platform'] },
  { id: 'microservices', name: 'Microservices', group: 'backend', note: 'System design and service integration across a 12-service platform.', usedAt: ['Nitor Infotech'] },
  { id: 'postgresql', name: 'PostgreSQL', group: 'backend', note: 'Relational data modelling and queries.' },
  { id: 'mysql', name: 'MySQL', group: 'backend', note: 'Relational storage for application data.' },
  { id: 'junit', name: 'JUnit', group: 'backend', note: 'Backend testing.' },
  { id: 'maven', name: 'Maven', group: 'backend', note: 'Java builds and dependency management.' },
  { id: 'gradle', name: 'Gradle', group: 'backend', note: 'Flexible JVM builds.' },
  // Cloud & tools
  { id: 'copilot', name: 'GitHub Copilot', group: 'cloud', note: 'Spec-driven development — ~30% faster dev and debug cycles.', usedAt: ['Nitor Infotech'] },
  { id: 'azure', name: 'Azure', group: 'cloud', note: 'Cloud platform for deploying and running services.' },
  { id: 'gcp', name: 'GCP', group: 'cloud', note: 'Cloud platform for deploying and running services.' },
  { id: 'docker', name: 'Docker', group: 'cloud', note: 'Containerised services and environments.' },
  { id: 'harness', name: 'Harness', group: 'cloud', note: 'CI/CD pipelines.' },
  { id: 'git', name: 'Git', group: 'cloud', note: 'Version control and collaboration.' },
  { id: 'cicd', name: 'CI/CD', group: 'cloud', note: 'Automated build, test and deploy.' },
  // Practices
  { id: 'uiux', name: 'UI/UX', group: 'practice', note: 'Wireframes to polished, user-tested components.', usedAt: ['Prompt Engineering Tool'] },
  { id: 'agile', name: 'Agile', group: 'practice', note: 'Iterative delivery with cross-functional teams.' },
  { id: 'dsa', name: 'DSA', group: 'practice', note: 'Problem solving with data structures & algorithms.' },
];

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export interface Role {
  id: string;
  company: string;
  role: string;
  start: string;
  end: string;
  current?: boolean;
  bullets: string[];
  tags: string[];
}

export const experience: Role[] = [
  {
    id: 'nitor',
    company: 'Nitor Infotech',
    role: 'Lead Engineer · Senior Software Engineer',
    start: 'Nov 2024',
    end: 'Present',
    current: true,
    bullets: [
      'Delivered scalable features for a large-scale credit bureau platform using Java, Spring Boot and Vue.js.',
      'Contributed to system design, service integration, and architecture within a 12-microservice platform.',
      'Designed and implemented REST APIs and complex backend workflows for large-scale data processing.',
      'Applied spec-driven development with GitHub Copilot, cutting development and debug cycles by ~30%.',
    ],
    tags: ['Java', 'Spring Boot', 'Vue.js', 'Microservices', 'REST APIs', 'GitHub Copilot'],
  },
  {
    id: 'bitwise',
    company: 'Bitwise',
    role: 'Programmer Analyst',
    start: 'Nov 2021',
    end: 'Nov 2024',
    bullets: [
      'Led R&D and prototyping projects in the products and innovations team, owning full-cycle development.',
      'Delivered full-stack solutions using React, Angular, Java & Spring Boot across prototypes, tools & client apps.',
      'Owned delivery and mentored junior engineers on code quality, architecture and best practices.',
    ],
    tags: ['React', 'Angular', 'Java', 'Spring Boot', 'R&D', 'Mentoring'],
  },
  {
    id: 'adloid',
    company: 'Adloid',
    role: 'Member of Technical Staff',
    start: 'May 2021',
    end: 'Nov 2021',
    bullets: [
      'Built a 3D interactive frontend using React, improving user engagement for thousands of real-time users.',
      'Integrated React UI features with backend services to improve product functionality and user experience.',
    ],
    tags: ['React', '3D', 'Real-time', 'API integration'],
  },
  {
    id: 'tribestays',
    company: 'Tribestays',
    role: 'Software Developer',
    start: 'Aug 2020',
    end: 'May 2021',
    bullets: [
      'Built an online reservation and ERP platform for residential property management.',
      'Integrated the brand website to streamline online bookings and boost lead conversions.',
    ],
    tags: ['Reservations', 'ERP', 'Web'],
  },
];

export const education = {
  school: 'D.Y. Patil College of Engineering, Pune',
  degree: 'BE in Computer Engineering',
  year: '2020',
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export interface Project {
  id: 'data-products' | 'prompt-tool' | 'etl';
  name: string;
  tagline: string;
  bullets: string[];
  tags: string[];
  metric?: { value: string; label: string };
}

export const projects: Project[] = [
  {
    id: 'data-products',
    name: 'Data Products Platform',
    tagline: 'Configurable DAG workflows on large data assets — with lineage you can actually see.',
    bullets: [
      'Built a configurable data processing tool enabling users to define DAG workflows on large data assets.',
      'Developed APIs, complex rule logic, and UI flows for data product creation and workflow management.',
      'Added lineage tracking to visualize data flow and improve debugging across complex workflows.',
    ],
    tags: ['DAG workflows', 'APIs', 'Rule logic', 'Lineage'],
  },
  {
    id: 'prompt-tool',
    name: 'Prompt Engineering Tool',
    tagline: 'A React app for managing reusable system-prompt libraries on top of OpenAI APIs.',
    bullets: [
      'Built a React web app for managing reusable system prompt libraries, integrated with OpenAI APIs.',
      'Led UI/UX design from wireframes to polished, user-tested components with a focus on usability and clarity.',
      'Optimized React performance using memoization and code-splitting, reducing load times by 30%.',
    ],
    tags: ['React', 'OpenAI APIs', 'UI/UX', 'Performance'],
    metric: { value: '−30%', label: 'load time' },
  },
  {
    id: 'etl',
    name: 'ETL Conversion Tool',
    tagline: 'A rule-based engine that automates data-workflow conversion across platforms.',
    bullets: [
      'Automated data workflows across platforms, cutting conversion time by 90% and streamlining migration.',
      'Developed reports with interactive data visualizations to simplify and enhance progress analysis.',
      'Developed features in Angular, Java & Spring Boot for a complex rule-based conversion engine.',
    ],
    tags: ['Angular', 'Java', 'Spring Boot', 'Rule engine', 'Data viz'],
    metric: { value: '−90%', label: 'conversion time' },
  },
];
