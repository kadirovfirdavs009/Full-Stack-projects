import type { QuizQuestion, RoadmapPathId } from '../types/app';

export interface ResourceLink {
  title: string;
  url: string;
  kind: 'docs' | 'guide' | 'practice';
}

export interface VideoLink {
  title: string;
  url: string;
  duration: string;
}

export interface PathLesson {
  id: string;
  order: number;
  title: string;
  duration: string;
  summary: string;
  skills: string[];
  resources: ResourceLink[];
  videos: VideoLink[];
  test: QuizQuestion[];
}

export interface DailyAdvancedProject {
  id: string;
  title: string;
  difficulty: 'Advanced' | 'Expert';
  estimatedHours: string;
  summary: string;
  deliverables: string[];
  stack: string[];
  points: number;
}

export interface DailyChallenge {
  id: string;
  pathId: RoadmapPathId;
  pathLabel: string;
  title: string;
  difficulty: 'Medium' | 'Hard';
  prompt: string;
  constraints: string[];
  sampleInput: string;
  sampleOutput: string;
  language: string;
  points: number;
}

export interface PathRoadmapSpec {
  id: RoadmapPathId;
  label: string;
  shortLabel: string;
  tagline: string;
  ratingBase: number;
  lessons: PathLesson[];
  advancedProjectsPool: DailyAdvancedProject[];
  dailyChallengesPool: Omit<DailyChallenge, 'pathId' | 'pathLabel'>[];
}

export const PATH_ROADMAPS: Record<RoadmapPathId, PathRoadmapSpec> = {
  fullstack: {
    id: 'fullstack',
    label: 'Full-Stack Developer',
    shortLabel: 'Full-Stack',
    tagline: 'Master modern interfaces, scalable APIs, relational data, security, and cloud delivery.',
    ratingBase: 1000,
    lessons: [
      {
        id: 'fs-1',
        order: 1,
        title: 'Modern Web Architecture & HTTP',
        duration: '2h 15m',
        summary: 'Understand DNS, TLS, REST semantics, caching headers, CORS, and browser rendering pipelines.',
        skills: ['HTTP/2', 'Status Codes', 'CORS', 'Caching'],
        resources: [
          { title: 'MDN HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', kind: 'docs' },
          { title: 'web.dev How Browsers Work', url: 'https://web.dev/articles/howbrowserswork', kind: 'guide' },
        ],
        videos: [
          { title: 'HTTP & REST Architecture Crash Course', url: 'https://www.youtube.com/results?search_query=HTTP+REST+architecture+full+course', duration: '42m' },
          { title: 'CORS Explained Visually', url: 'https://www.youtube.com/results?search_query=CORS+explained+simply+web+development', duration: '18m' },
        ],
        test: [
          {
            id: 'fs1-q1',
            concept: 'HTTP Status',
            question: 'Which HTTP status code indicates a resource was successfully created?',
            options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
            correctIndex: 1,
            explanation: '201 Created signals that a POST or PUT request created a new resource.',
          },
          {
            id: 'fs1-q2',
            concept: 'CORS',
            question: 'Which HTTP method do browsers send for a CORS preflight request?',
            options: ['HEAD', 'OPTIONS', 'TRACE', 'PATCH'],
            correctIndex: 1,
            explanation: 'Browsers send an OPTIONS preflight before cross-origin non-simple requests.',
          },
          {
            id: 'fs1-q3',
            concept: 'Caching',
            question: 'What header helps a server validate whether a cached response is still unchanged?',
            options: ['ETag', 'Referer', 'Host', 'Origin'],
            correctIndex: 0,
            explanation: 'ETag fingerprints let clients send If-None-Match for 304 responses.',
          },
        ],
      },
      {
        id: 'fs-2',
        order: 2,
        title: 'React State, Hooks & TypeScript',
        duration: '3h 30m',
        summary: 'Design predictable component trees, custom hooks, strict TS contracts, and async data flows.',
        skills: ['React 19', 'TypeScript', 'Custom Hooks', 'Error Boundaries'],
        resources: [
          { title: 'React Official Learn Guide', url: 'https://react.dev/learn', kind: 'docs' },
          { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', kind: 'docs' },
        ],
        videos: [
          { title: 'React + TypeScript Patterns', url: 'https://www.youtube.com/results?search_query=React+TypeScript+best+practices+tutorial', duration: '55m' },
          { title: 'Deep Dive into useEffect & Memoization', url: 'https://www.youtube.com/results?search_query=React+useEffect+useMemo+patterns', duration: '28m' },
        ],
        test: [
          {
            id: 'fs2-q1',
            concept: 'React Keys',
            question: 'Why should list keys be stable unique IDs rather than array indexes?',
            options: [
              'Array indexes break CSS styling',
              'Stable keys preserve component state and DOM identity on reorder',
              'React forbids numeric keys',
              'Keys enable async rendering automatically',
            ],
            correctIndex: 1,
            explanation: 'When items reorder or delete, index keys mix up local state and focus.',
          },
          {
            id: 'fs2-q2',
            concept: 'TypeScript',
            question: 'Which TypeScript type is safer than `any` when validating unknown API payloads?',
            options: ['object', 'never', 'unknown', 'Function'],
            correctIndex: 2,
            explanation: '`unknown` requires narrowing before reading properties or calling methods.',
          },
          {
            id: 'fs2-q3',
            concept: 'Cleanup',
            question: 'What should a `useEffect` return when it subscribes to an event listener?',
            options: ['A Promise', 'A cleanup function removing the listener', 'The latest state', 'null'],
            correctIndex: 1,
            explanation: 'Returning a cleanup function prevents duplicate listeners and memory leaks.',
          },
        ],
      },
      {
        id: 'fs-3',
        order: 3,
        title: 'API Design, Auth & Security',
        duration: '3h',
        summary: 'Build REST/JSON APIs with server-side validation, salted password hashing, OAuth 2.0, and RBAC.',
        skills: ['Express', 'OAuth 2.0', 'CSRF Defense', 'Rate Limiting'],
        resources: [
          { title: 'OWASP Top 10 Security Risks', url: 'https://owasp.org/www-project-top-ten/', kind: 'guide' },
          { title: 'Express Security Best Practices', url: 'https://expressjs.com/en/advanced/best-practice-security.html', kind: 'docs' },
        ],
        videos: [
          { title: 'OAuth 2.0 & Sessions Explained Clearly', url: 'https://www.youtube.com/results?search_query=OAuth+2.0+sessions+cookies+security', duration: '38m' },
          { title: 'Preventing XSS, CSRF & Injection', url: 'https://www.youtube.com/results?search_query=OWASP+top+10+web+security+developers', duration: '31m' },
        ],
        test: [
          {
            id: 'fs3-q1',
            concept: 'Passwords',
            question: 'How should user passwords be stored on the backend?',
            options: [
              'Base64 encoded in SQL',
              'Plaintext over HTTPS',
              'Slow salted cryptographic hash (scrypt/Argon2/bcrypt)',
              'Reversible AES inside localStorage',
            ],
            correctIndex: 2,
            explanation: 'Salted slow hashes protect credentials against rainbow tables and brute force.',
          },
          {
            id: 'fs3-q2',
            concept: 'Cookies',
            question: 'Which cookie flag prevents client-side JavaScript from reading session tokens?',
            options: ['HttpOnly', 'Path', 'Max-Age', 'Domain'],
            correctIndex: 0,
            explanation: 'HttpOnly mitigates session theft from XSS payloads.',
          },
          {
            id: 'fs3-q3',
            concept: 'AuthZ',
            question: 'Where must role and resource ownership checks ALWAYS be enforced?',
            options: ['Only in React components', 'In CSS visibility rules', 'On the backend server per request', 'In the URL query string'],
            correctIndex: 2,
            explanation: 'Client checks are UX only; attackers can call API routes directly.',
          },
        ],
      },
      {
        id: 'fs-4',
        order: 4,
        title: 'Databases, Indexing & Data Modeling',
        duration: '2h 45m',
        summary: 'Model normalized relational tables, composite indexes, transactions, and query optimization.',
        skills: ['PostgreSQL', 'B-Tree Indexes', 'Transactions', 'NoSQL Trade-offs'],
        resources: [
          { title: 'PostgreSQL Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', kind: 'docs' },
          { title: 'Use The Index, Luke', url: 'https://use-the-index-luke.com/', kind: 'guide' },
        ],
        videos: [
          { title: 'SQL Indexing & Query Plans', url: 'https://www.youtube.com/results?search_query=PostgreSQL+indexing+EXPLAIN+ANALYZE', duration: '35m' },
          { title: 'ACID Transactions in Practice', url: 'https://www.youtube.com/results?search_query=database+transactions+ACID+explained', duration: '24m' },
        ],
        test: [
          {
            id: 'fs4-q1',
            concept: 'SQL Security',
            question: 'What is the primary defense against SQL injection?',
            options: ['Lowercasing queries', 'Parameterized queries / prepared statements', 'Client-side regex', 'Hiding table names'],
            correctIndex: 1,
            explanation: 'Parameters separate data values from executable SQL syntax.',
          },
          {
            id: 'fs4-q2',
            concept: 'Indexes',
            question: 'What is the main trade-off of adding many indexes to a write-heavy table?',
            options: ['Slower SELECTs', 'Higher write overhead and storage usage', 'Corrupted foreign keys', 'Disabled backups'],
            correctIndex: 1,
            explanation: 'Every INSERT/UPDATE/DELETE must maintain each index structure.',
          },
          {
            id: 'fs4-q3',
            concept: 'Transactions',
            question: 'Which ACID property ensures all steps of a bank transfer succeed or roll back together?',
            options: ['Atomicity', 'Durability', 'Availability', 'Latency'],
            correctIndex: 0,
            explanation: 'Atomicity makes multi-step operations all-or-nothing.',
          },
        ],
      },
      {
        id: 'fs-5',
        order: 5,
        title: 'Testing, CI/CD & Production Systems',
        duration: '2h 30m',
        summary: 'Ship confidently with unit/integration tests, structured logging, health checks, and containers.',
        skills: ['Vitest/Playwright', 'Docker', 'CI/CD', 'Observability'],
        resources: [
          { title: 'Playwright Documentation', url: 'https://playwright.dev/docs/intro', kind: 'docs' },
          { title: 'Docker Getting Started', url: 'https://docs.docker.com/get-started/', kind: 'docs' },
        ],
        videos: [
          { title: 'Docker & CI/CD Pipeline Setup', url: 'https://www.youtube.com/results?search_query=Docker+GitHub+Actions+CI+CD+tutorial', duration: '48m' },
          { title: 'Production Observability Basics', url: 'https://www.youtube.com/results?search_query=logs+metrics+traces+observability+explained', duration: '26m' },
        ],
        test: [
          {
            id: 'fs5-q1',
            concept: 'Health Checks',
            question: 'Why expose a lightweight `/api/health` endpoint in production?',
            options: ['To show ads', 'So load balancers & orchestrators verify container readiness', 'To store user passwords', 'To minify JavaScript'],
            correctIndex: 1,
            explanation: 'Orchestrators route traffic only to healthy instances.',
          },
          {
            id: 'fs5-q2',
            concept: 'Testing',
            question: 'Which test layer verifies a real browser user clicking through checkout?',
            options: ['Static lint', 'End-to-end (E2E) test', 'Type check', 'Unit mock'],
            correctIndex: 1,
            explanation: 'E2E tests validate integrated UI, network, and backend workflows.',
          },
          {
            id: 'fs5-q3',
            concept: 'Secrets',
            question: 'Where should production API keys live?',
            options: ['Committed in Git', 'Inside React props', 'In secret manager / server environment variables', 'In README.md'],
            correctIndex: 2,
            explanation: 'Keeping secrets in server environment variables prevents exposure in source control or bundles.',
          },
        ],
      },
    ],
    advancedProjectsPool: [
      {
        id: 'fs-proj-1',
        title: 'Realtime Kanban & Sprint Analytics App',
        difficulty: 'Advanced',
        estimatedHours: '4–6h',
        summary: 'Ship a full-stack task board with optimistic drag-and-drop, auth sessions, activity logs, and burndown metrics.',
        deliverables: ['Auth-protected CRUD API', 'Drag-and-drop columns', 'Cycle-time analytics chart', 'Audit log timeline'],
        stack: ['React', 'TypeScript', 'Express', 'PostgreSQL'],
        points: 220,
      },
      {
        id: 'fs-proj-2',
        title: 'Multi-Tenant SaaS Billing & Webhook Engine',
        difficulty: 'Expert',
        estimatedHours: '6–8h',
        summary: 'Build organization workspaces, role permissions, idempotent webhook processing, and plan usage metering.',
        deliverables: ['Workspace RBAC middleware', 'Idempotency key store', 'Usage quota dashboard', 'Automated integration tests'],
        stack: ['Node.js', 'REST API', 'SQL', 'Webhooks'],
        points: 280,
      },
      {
        id: 'fs-proj-3',
        title: 'AI Knowledge Search & Citations Portal',
        difficulty: 'Advanced',
        estimatedHours: '5h',
        summary: 'Upload markdown docs, index chunks for semantic retrieval, and answer questions with verified source links.',
        deliverables: ['Chunking & indexing pipeline', 'Streaming answer panel', 'Inline citation cards', 'Document access control'],
        stack: ['React', 'Express', 'Gemini API', 'Vector Index'],
        points: 250,
      },
      {
        id: 'fs-proj-4',
        title: 'Collaborative Markdown Studio with History',
        difficulty: 'Expert',
        estimatedHours: '6h',
        summary: 'Create a real-time document editor supporting version snapshots, diff previews, share permissions, and export.',
        deliverables: ['Live sync rooms', 'Snapshot diff viewer', 'Public/private links', 'PDF/Markdown export'],
        stack: ['WebSockets', 'React', 'TypeScript', 'Storage'],
        points: 260,
      },
    ],
    dailyChallengesPool: [
      {
        id: 'fs-ch-1',
        title: 'Optimistic Cache Reconciler',
        difficulty: 'Medium',
        prompt: 'Write a function that merges pending client mutations with the latest server snapshot without overwriting newer confirmed server updates or duplicating items by id.',
        constraints: ['O(n + m) time complexity', 'Preserve server ordering for unchanged items', 'Handle deletes safely via tombstones'],
        sampleInput: 'server=[{id:1,v:2}], pending=[{id:1,v:1,op:"put"},{id:2,v:1,op:"put"}]',
        sampleOutput: '[{id:1,v:2},{id:2,v:1}]',
        language: 'TypeScript',
        points: 90,
      },
      {
        id: 'fs-ch-2',
        title: 'Sliding Window API Rate Limiter',
        difficulty: 'Hard',
        prompt: 'Implement a per-user sliding window log rate limiter allowing at most K requests in the last W milliseconds and returning retryAfterMs when rejected.',
        constraints: ['Support 10,000 distinct users', 'Prune expired timestamps automatically', 'Deterministic clock injection for tests'],
        sampleInput: 'K=2, W=1000, calls=[t=0, t=200, t=500, t=1050]',
        sampleOutput: '[allow, allow, deny(500ms), allow]',
        language: 'TypeScript',
        points: 120,
      },
    ],
  },

  frontend: {
    id: 'frontend',
    label: 'Frontend Developer',
    shortLabel: 'Frontend',
    tagline: 'Craft accessible, 60fps responsive interfaces with deep CSS, JS, React, and performance mastery.',
    ratingBase: 1000,
    lessons: [
      {
        id: 'fe-1',
        order: 1,
        title: 'Semantic HTML & Accessibility (WCAG)',
        duration: '2h',
        summary: 'Use landmarks, ARIA roles, keyboard focus traps, and screen-reader-friendly interactive patterns.',
        skills: ['ARIA', 'Keyboard Nav', 'Landmarks', 'Contrast'],
        resources: [
          { title: 'MDN Accessibility Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility', kind: 'docs' },
          { title: 'WAI-ARIA Authoring Practices', url: 'https://www.w3.org/WAI/ARIA/apg/', kind: 'guide' },
        ],
        videos: [
          { title: 'Web Accessibility for Engineers', url: 'https://www.youtube.com/results?search_query=web+accessibility+ARIA+developers+course', duration: '39m' },
        ],
        test: [
          {
            id: 'fe1-q1',
            concept: 'Focus',
            question: 'Which native element gives keyboard Enter/Space support and focus automatically?',
            options: ['<div onClick>', '<span>', '<button>', '<section>'],
            correctIndex: 2,
            explanation: '<button> provides built-in semantics, focusability, and keyboard activation.',
          },
          {
            id: 'fe1-q2',
            concept: 'Alt Text',
            question: 'What should `alt` be on a purely decorative icon image?',
            options: ['"icon"', 'Empty string alt=""', 'Filename', 'Omitted completely'],
            correctIndex: 1,
            explanation: 'alt="" tells screen readers to skip decorative graphics.',
          },
          {
            id: 'fe1-q3',
            concept: 'Contrast',
            question: 'What is the WCAG AA minimum contrast ratio for normal body text?',
            options: ['2.0:1', '3.0:1', '4.5:1', '7.5:1'],
            correctIndex: 2,
            explanation: 'Normal text requires at least 4.5:1 contrast for readability.',
          },
        ],
      },
      {
        id: 'fe-2',
        order: 2,
        title: 'Modern CSS Layout, Grid & Motion',
        duration: '2h 30m',
        summary: 'Master CSS Grid, Flexbox, container queries, fluid clamp() typography, and GPU-composited animations.',
        skills: ['CSS Grid', 'Container Queries', 'Fluid Type', 'Transforms'],
        resources: [
          { title: 'MDN CSS Grid Layout', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout', kind: 'docs' },
          { title: 'web.dev High-Performance Animations', url: 'https://web.dev/articles/animations-guide', kind: 'guide' },
        ],
        videos: [
          { title: 'CSS Grid & Container Queries Mastery', url: 'https://www.youtube.com/results?search_query=CSS+grid+container+queries+tutorial', duration: '44m' },
        ],
        test: [
          {
            id: 'fe2-q1',
            concept: 'Performance',
            question: 'Which CSS properties animate smoothly on the GPU compositor without triggering layout?',
            options: ['width and height', 'top and left', 'transform and opacity', 'margin and padding'],
            correctIndex: 2,
            explanation: 'transform and opacity skip expensive layout and paint passes.',
          },
          {
            id: 'fe2-q2',
            concept: 'Responsive',
            question: 'Which CSS function scales typography smoothly between a min and max bound?',
            options: ['calc()', 'clamp()', 'minmax()', 'repeat()'],
            correctIndex: 1,
            explanation: 'clamp(min, preferred, max) creates fluid responsive typography.',
          },
          {
            id: 'fe2-q3',
            concept: 'Motion',
            question: 'Which media query respects users sensitive to strong motion?',
            options: ['prefers-color-scheme', 'prefers-reduced-motion', 'hover: none', 'orientation'],
            correctIndex: 1,
            explanation: 'Always tone down or pause animations under prefers-reduced-motion: reduce.',
          },
        ],
      },
      {
        id: 'fe-3',
        order: 3,
        title: 'JavaScript Internals & Event Loop',
        duration: '3h',
        summary: 'Deeply understand closures, prototypes, promises, microtasks vs macrotasks, and memory cleanup.',
        skills: ['Closures', 'Event Loop', 'Async/Await', 'ES2025'],
        resources: [
          { title: 'javascript.info Modern Tutorial', url: 'https://javascript.info/', kind: 'guide' },
          { title: 'MDN Event Loop', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop', kind: 'docs' },
        ],
        videos: [
          { title: 'Visualizing the JS Event Loop', url: 'https://www.youtube.com/results?search_query=javascript+event+loop+microtask+macrotask', duration: '26m' },
        ],
        test: [
          {
            id: 'fe3-q1',
            concept: 'Event Loop',
            question: 'Which runs first after the current synchronous call stack finishes?',
            options: ['setTimeout(fn, 0)', 'Promise.then callback (microtask)', 'setInterval', 'requestAnimationFrame next frame'],
            correctIndex: 1,
            explanation: 'The microtask queue drains completely before the next macrotask.',
          },
          {
            id: 'fe3-q2',
            concept: 'Closures',
            question: 'What is a closure in JavaScript?',
            options: ['A CSS box', 'A function bundled with references to its lexical scope', 'A try/catch block', 'An empty array'],
            correctIndex: 1,
            explanation: 'Closures retain access to outer variables even after the outer function returns.',
          },
          {
            id: 'fe3-q3',
            concept: 'Equality',
            question: 'Why prefer `===` over `==` in JavaScript?',
            options: ['Faster syntax highlighting', 'Avoids implicit type coercion bugs', 'Works only on strings', 'Required by HTML'],
            correctIndex: 1,
            explanation: 'Strict equality checks both type and value without surprising coercions.',
          },
        ],
      },
      {
        id: 'fe-4',
        order: 4,
        title: 'Core Web Vitals & Performance Tuning',
        duration: '2h 15m',
        summary: 'Optimize LCP, INP, and CLS with code splitting, image sizing, memoization, and virtualization.',
        skills: ['LCP/INP/CLS', 'Code Splitting', 'Virtual Lists', 'Bundle Audit'],
        resources: [
          { title: 'web.dev Core Web Vitals', url: 'https://web.dev/articles/vitals', kind: 'docs' },
        ],
        videos: [
          { title: 'Frontend Performance Optimization', url: 'https://www.youtube.com/results?search_query=core+web+vitals+LCP+INP+CLS+optimization', duration: '33m' },
        ],
        test: [
          {
            id: 'fe4-q1',
            concept: 'CLS',
            question: 'What prevents images from causing Cumulative Layout Shift when loading?',
            options: ['Adding alt text', 'Explicit width/height or aspect-ratio', 'Using PNG only', 'Loading in JavaScript'],
            correctIndex: 1,
            explanation: 'Reserving box dimensions prevents content from jumping once decoded.',
          },
          {
            id: 'fe4-q2',
            concept: 'Bundles',
            question: 'Which technique defers loading heavy route code until the user visits it?',
            options: ['Dynamic import() code splitting', 'Global variables', 'Inline styles', 'Deep nesting'],
            correctIndex: 0,
            explanation: 'Dynamic imports shrink initial JS downloaded and parsed at startup.',
          },
          {
            id: 'fe4-q3',
            concept: 'Lists',
            question: 'How do you render a 50,000-row table smoothly in the browser?',
            options: ['Render all 50,000 DOM nodes', 'Windowing / virtualization', 'Disable CSS', 'Use setTimeout per cell'],
            correctIndex: 1,
            explanation: 'Virtualization keeps only visible viewport rows mounted in the DOM.',
          },
        ],
      },
      {
        id: 'fe-5',
        order: 5,
        title: 'Design Systems & Component Testing',
        duration: '2h 30m',
        summary: 'Build token-driven reusable UI libraries, dark/light themes, and behavior-focused tests.',
        skills: ['Design Tokens', 'Testing Library', 'Storybook', 'Strict TS'],
        resources: [
          { title: 'Testing Library Guiding Principles', url: 'https://testing-library.com/docs/guiding-principles/', kind: 'docs' },
        ],
        videos: [
          { title: 'Building Scalable Design Systems', url: 'https://www.youtube.com/results?search_query=frontend+design+systems+tokens+React', duration: '41m' },
        ],
        test: [
          {
            id: 'fe5-q1',
            concept: 'Testing',
            question: 'How does Testing Library recommend querying buttons?',
            options: ['By internal CSS class', 'By accessible role and name', 'By array index', 'By inline style'],
            correctIndex: 1,
            explanation: 'Querying by role mirrors how real users and assistive tools interact.',
          },
          {
            id: 'fe5-q2',
            concept: 'Tokens',
            question: 'What is the benefit of semantic CSS variables like `--color-surface`?',
            options: ['Enables consistent theming and fast palette updates', 'Makes JS run faster', 'Replaces HTML', 'Fixes CORS'],
            correctIndex: 0,
            explanation: 'Semantic tokens decouple design intent from raw hex values.',
          },
          {
            id: 'fe5-q3',
            concept: 'State',
            question: 'Which approach prevents prop drilling across 6 component levels?',
            options: ['Copy-pasting props', 'Composition / Context / lightweight store', 'Global window variables', 'Hardcoding text'],
            correctIndex: 1,
            explanation: 'Component composition or focused context keeps data flow clean.',
          },
        ],
      },
    ],
    advancedProjectsPool: [
      {
        id: 'fe-proj-1',
        title: 'Command Palette & Multi-Theme Design Studio',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Build a keyboard-first Cmd+K palette with fuzzy search, live token preview, and WCAG contrast verification.',
        deliverables: ['Fuzzy command ranker', 'Keyboard focus loop', 'Token editor exporting CSS', 'Contrast checker'],
        stack: ['React', 'TypeScript', 'Tailwind', 'ARIA'],
        points: 210,
      },
      {
        id: 'fe-proj-2',
        title: 'Virtualized Financial Data Grid (100k Rows)',
        difficulty: 'Expert',
        estimatedHours: '5–6h',
        summary: 'Render smooth 60fps sorting, filtering, pinned columns, and inline sparklines across 100k live rows.',
        deliverables: ['Viewport row windowing', 'Web Worker sort/filter', 'Keyboard cell nav', 'CSV export'],
        stack: ['TypeScript', 'Canvas/DOM', 'Web Workers'],
        points: 260,
      },
      {
        id: 'fe-proj-3',
        title: 'Interactive Node-Based Workflow Canvas',
        difficulty: 'Expert',
        estimatedHours: '6h',
        summary: 'Create a zoomable pan-and-drag visual node editor with cubic bezier connectors and undo/redo history.',
        deliverables: ['Pan & zoom stage', 'Draggable SVG cables', 'Undo/Redo stack', 'JSON graph export'],
        stack: ['React', 'SVG', 'Pointer Events'],
        points: 270,
      },
      {
        id: 'fe-proj-4',
        title: 'Audio Visualizer & Custom Waveform Scrubber',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Build a crisp real-time Web Audio analyzer with clickable waveform scrubbing, loop regions, and keyboard shortcuts.',
        deliverables: ['Canvas FFT spectrum', 'Scrubbable waveform bar', 'Loop A/B markers', 'Accessible media controls'],
        stack: ['Web Audio API', 'Canvas', 'TypeScript'],
        points: 220,
      },
    ],
    dailyChallengesPool: [
      {
        id: 'fe-ch-1',
        title: 'Debounce + Abortable Async Search Hook',
        difficulty: 'Medium',
        prompt: 'Implement a race-condition-free `createLatestSearch(fetcher, delayMs)` controller that debounces rapid typing, aborts stale requests, and guarantees older responses never overwrite newer ones.',
        constraints: ['Zero memory leaks on cancel', 'Use AbortController cleanly', 'Handle thrown network errors gracefully'],
        sampleInput: 'type("r") -> type("re") -> type("react") within 120ms (delay=200ms)',
        sampleOutput: 'Only 1 fetch fired for "react"; earlier calls cancelled',
        language: 'TypeScript',
        points: 85,
      },
      {
        id: 'fe-ch-2',
        title: 'Deep Virtual Scroll Height Index',
        difficulty: 'Hard',
        prompt: 'Given 100,000 variable-height chat messages, design a prefix-sum + binary search locator returning the first visible item index and pixel offset for any `scrollTop` in O(log n).',
        constraints: ['O(log n) lookup', 'Handle dynamic height updates', 'Zero layout thrashing'],
        sampleInput: 'heights=[40, 80, 50, 100], scrollTop=130',
        sampleOutput: '{ index: 2, offsetTop: 120 }',
        language: 'TypeScript',
        points: 115,
      },
    ],
  },

  backend: {
    id: 'backend',
    label: 'Backend Developer',
    shortLabel: 'Backend',
    tagline: 'Engineer resilient APIs, databases, distributed queues, caching, and high-throughput services.',
    ratingBase: 1000,
    lessons: [
      {
        id: 'be-1',
        order: 1,
        title: 'Node.js Runtime, Streams & Async I/O',
        duration: '2h 30m',
        summary: 'Master backpressure, event-loop starvation risks, worker threads, and graceful shutdown signals.',
        skills: ['Streams', 'Backpressure', 'SIGTERM', 'Worker Threads'],
        resources: [
          { title: 'Node.js Official Learn', url: 'https://nodejs.org/en/learn', kind: 'docs' },
        ],
        videos: [
          { title: 'Node.js Streams & Event Loop Deep Dive', url: 'https://www.youtube.com/results?search_query=Node.js+streams+backpressure+event+loop', duration: '46m' },
        ],
        test: [
          {
            id: 'be1-q1',
            concept: 'Streams',
            question: 'Why stream a 2GB file instead of calling `fs.readFileSync`?',
            options: ['Uses far less RAM and avoids blocking the event loop', 'Encrypts automatically', 'Works only in browsers', 'Compresses images'],
            correctIndex: 0,
            explanation: 'Streams process chunks incrementally without buffering the whole file in memory.',
          },
          {
            id: 'be1-q2',
            concept: 'Shutdown',
            question: 'Which signal tells a container to shut down gracefully before force-kill?',
            options: ['SIGTERM', 'SIGINT only', 'SIGFPE', 'SIGHUP'],
            correctIndex: 0,
            explanation: 'Handle SIGTERM to finish active requests and close DB connections cleanly.',
          },
          {
            id: 'be1-q3',
            concept: 'CPU Tasks',
            question: 'Where should heavy CPU-bound compression or hashing run in Node.js?',
            options: ['Inline in GET /health', 'Worker threads or async native crypto', 'setInterval(0)', 'CSS'],
            correctIndex: 1,
            explanation: 'Offloading CPU work keeps the main event loop responsive for HTTP requests.',
          },
        ],
      },
      {
        id: 'be-2',
        order: 2,
        title: 'Database Design, Locking & Replication',
        duration: '3h',
        summary: 'Design high-integrity schemas, isolation levels, read replicas, connection pools, and migrations.',
        skills: ['Isolation Levels', 'Pooling', 'Migrations', 'Replication'],
        resources: [
          { title: 'PostgreSQL Concurrency Control', url: 'https://www.postgresql.org/docs/current/mvcc.html', kind: 'docs' },
        ],
        videos: [
          { title: 'Database Locking & MVCC Explained', url: 'https://www.youtube.com/results?search_query=database+MVCC+isolation+levels+explained', duration: '37m' },
        ],
        test: [
          {
            id: 'be2-q1',
            concept: 'Concurrency',
            question: 'How do you prevent double-spending when two requests debit the same balance simultaneously?',
            options: ['Disable HTTPS', 'Atomic conditional UPDATE or SELECT ... FOR UPDATE inside a transaction', 'Check balance in React', 'Use localStorage'],
            correctIndex: 1,
            explanation: 'Row-level locking or atomic WHERE balance >= amount eliminates race conditions.',
          },
          {
            id: 'be2-q2',
            concept: 'Pooling',
            question: 'Why use a database connection pool?',
            options: ['Reuses open TCP/TLS connections and caps DB load', 'Skips SQL parsing', 'Replaces backups', 'Removes indexes'],
            correctIndex: 0,
            explanation: 'Connection setup is expensive; pools bound concurrency and cut latency.',
          },
          {
            id: 'be2-q3',
            concept: 'Migrations',
            question: 'What is a safe zero-downtime column rename pattern?',
            options: ['Drop & recreate immediately', 'Expand-and-contract (add new, dual-write, backfill, switch, drop old)', 'Edit production rows manually', 'Reboot database'],
            correctIndex: 1,
            explanation: 'Expand-and-contract keeps both old and new app versions compatible during deploy.',
          },
        ],
      },
      {
        id: 'be-3',
        order: 3,
        title: 'Caching, Redis & Rate Limiting',
        duration: '2h 15m',
        summary: 'Prevent thundering herds, apply cache-aside vs write-through strategies, and enforce distributed limits.',
        skills: ['Cache-Aside', 'TTL Jitter', 'Token Bucket', 'Redis'],
        resources: [
          { title: 'Redis Documentation', url: 'https://redis.io/docs/latest/', kind: 'docs' },
        ],
        videos: [
          { title: 'Caching Patterns & Stampede Prevention', url: 'https://www.youtube.com/results?search_query=system+design+caching+redis+stampede', duration: '29m' },
        ],
        test: [
          {
            id: 'be3-q1',
            concept: 'Stampede',
            question: 'Why add random jitter to cache TTL expirations?',
            options: ['Saves disk space', 'Prevents thousands of keys expiring at the exact same second', 'Improves HTML SEO', 'Blocks CORS'],
            correctIndex: 1,
            explanation: 'Jitter smooths out recomputation traffic instead of spiking the database.',
          },
          {
            id: 'be3-q2',
            concept: 'Rate Limiting',
            question: 'Which rate-limiting algorithm allows short bursts while keeping a steady average rate?',
            options: ['Fixed global pause', 'Token bucket', 'Infinite queue', 'Random drop'],
            correctIndex: 1,
            explanation: 'Token bucket refills steadily and lets bursts spend saved tokens.',
          },
          {
            id: 'be3-q3',
            concept: 'Invalidation',
            question: 'In cache-aside, when should the cache entry usually be invalidated?',
            options: ['Never', 'When the underlying DB record updates or deletes', 'On every GET', 'Only at midnight'],
            correctIndex: 1,
            explanation: 'Invalidating on write ensures subsequent reads fetch fresh state.',
          },
        ],
      },
      {
        id: 'be-4',
        order: 4,
        title: 'Queues, Retries & Idempotency',
        duration: '2h 45m',
        summary: 'Decouple slow jobs using background queues, exponential backoff, dead-letter queues, and idempotent APIs.',
        skills: ['Idempotency Keys', 'DLQ', 'Backoff', 'Event-Driven'],
        resources: [
          { title: 'Stripe Guide to Idempotent Requests', url: 'https://stripe.com/docs/api/idempotent_requests', kind: 'guide' },
        ],
        videos: [
          { title: 'Message Queues & Dead-Letter Queues', url: 'https://www.youtube.com/results?search_query=message+queues+dead+letter+queue+exponential+backoff', duration: '34m' },
        ],
        test: [
          {
            id: 'be4-q1',
            concept: 'Idempotency',
            question: 'Why attach an Idempotency-Key header to payment POST requests?',
            options: ['Speeds up DNS', 'Ensures network retries never charge a user twice', 'Encrypts HTML', 'Formats JSON'],
            correctIndex: 1,
            explanation: 'The server deduplicates repeated requests sharing the same idempotency key.',
          },
          {
            id: 'be4-q2',
            concept: 'Retries',
            question: 'What retry strategy avoids overwhelming a recovering downstream service?',
            options: ['Tight zero-delay while loop', 'Exponential backoff with jitter', 'Retry forever silently', 'Crash the server'],
            correctIndex: 1,
            explanation: 'Backing off exponentially gives downstream services time to recover.',
          },
          {
            id: 'be4-q3',
            concept: 'DLQ',
            question: 'Where should poison messages move after exhausting max retries?',
            options: ['Deleted silently', 'Dead-letter queue (DLQ) for inspection/replay', 'Sent to users', 'Logged in CSS'],
            correctIndex: 1,
            explanation: 'DLQs preserve failing events for debugging without blocking healthy traffic.',
          },
        ],
      },
      {
        id: 'be-5',
        order: 5,
        title: 'System Design & Reliability Engineering',
        duration: '3h',
        summary: 'Scale services with stateless nodes, circuit breakers, SLIs/SLOs, and structured distributed tracing.',
        skills: ['Circuit Breaker', 'SLO/SLI', 'Load Balancing', 'Tracing'],
        resources: [
          { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', kind: 'guide' },
        ],
        videos: [
          { title: 'System Design Fundamentals for Backend Engineers', url: 'https://www.youtube.com/results?search_query=system+design+fundamentals+backend+scaling', duration: '58m' },
        ],
        test: [
          {
            id: 'be5-q1',
            concept: 'Resilience',
            question: 'What does a circuit breaker do when a dependency fails repeatedly?',
            options: ['Fails fast temporarily to stop cascading timeouts', 'Deletes the database', 'Disables TLS', 'Adds extra retries'],
            correctIndex: 0,
            explanation: 'Opening the circuit protects threads and memory until the dependency recovers.',
          },
          {
            id: 'be5-q2',
            concept: 'Scaling',
            question: 'Why keep HTTP app servers stateless?',
            options: ['Allows horizontal autoscaling behind any load balancer', 'Prevents CSS bugs', 'Avoids JSON', 'Saves fonts'],
            correctIndex: 0,
            explanation: 'Shared external session/DB stores let any node handle any request.',
          },
          {
            id: 'be5-q3',
            concept: 'Tracing',
            question: 'What header propagates a single request across multiple microservices in logs?',
            options: ['Correlation / Trace ID', 'Accept-Language', 'User-Agent', 'Content-Length'],
            correctIndex: 0,
            explanation: 'Trace IDs stitch logs across service hops for rapid root-cause debugging.',
          },
        ],
      },
    ],
    advancedProjectsPool: [
      {
        id: 'be-proj-1',
        title: 'Distributed Job Queue & Worker Scheduler',
        difficulty: 'Expert',
        estimatedHours: '6h',
        summary: 'Build a persistent job processor with priority lanes, cron schedules, exponential retries, and a dead-letter replay API.',
        deliverables: ['Priority queue engine', 'Retry backoff + jitter', 'DLQ inspection endpoint', 'Worker heartbeats'],
        stack: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis'],
        points: 270,
      },
      {
        id: 'be-proj-2',
        title: 'Zero-Trust Auth & Audit Microservice',
        difficulty: 'Advanced',
        estimatedHours: '5h',
        summary: 'Create a reusable identity service with scrypt passwords, rotating refresh sessions, RBAC policies, and tamper-evident audit logs.',
        deliverables: ['Salted scrypt auth', 'Token/session rotation', 'Policy evaluator', 'Append-only audit trail'],
        stack: ['Express', 'Node Crypto', 'SQL'],
        points: 240,
      },
      {
        id: 'be-proj-3',
        title: 'High-Throughput URL Shortener + Click Stream',
        difficulty: 'Advanced',
        estimatedHours: '4–5h',
        summary: 'Serve sub-10ms cached redirects with Base62 ID generation, rate limits, and buffered async analytics ingestion.',
        deliverables: ['Base62 collision-free codes', 'Hot-key LRU cache', 'Batch click writer', 'Per-link metrics API'],
        stack: ['Node.js', 'Cache', 'Time-Series SQL'],
        points: 230,
      },
      {
        id: 'be-proj-4',
        title: 'Log Ingestion & Alerting Pipeline',
        difficulty: 'Expert',
        estimatedHours: '6–7h',
        summary: 'Accept batched structured JSON logs, validate schemas, index by traceId, and fire webhook alerts on error-rate spikes.',
        deliverables: ['Backpressure-safe ingest', 'Trace search API', 'Sliding error alert rules', 'Retention cleanup job'],
        stack: ['Streams', 'JSON Schema', 'SQL', 'Webhooks'],
        points: 280,
      },
    ],
    dailyChallengesPool: [
      {
        id: 'be-ch-1',
        title: 'Thread-Safe Token Bucket Limiter',
        difficulty: 'Medium',
        prompt: 'Design a compact in-memory Token Bucket rate limiter supporting capacity `B`, refill rate `R` tokens/sec, bounded memory eviction of idle clients, and O(1) `allow(clientId, nowMs)`.',
        constraints: ['O(1) time per check', 'Cap total tracked keys at 100,000', 'Handle clock skew safely'],
        sampleInput: 'B=5, R=1/s, burst 6 calls at t=0, 1 call at t=1000',
        sampleOutput: '5 allowed, 1 denied, then 1 allowed at t=1000',
        language: 'Node.js / TS',
        points: 95,
      },
      {
        id: 'be-ch-2',
        title: 'Consistent Hashing Ring with Virtual Nodes',
        difficulty: 'Hard',
        prompt: 'Implement a consistent hash ring with `V` virtual replicas per server supporting `addNode`, `removeNode`, and `getNode(key)` with minimal key redistribution.',
        constraints: ['O(log(N*V)) lookup', 'Uniform key balance within 15%', 'Support empty ring errors cleanly'],
        sampleInput: 'nodes=[A,B,C], V=100, removeNode(B)',
        sampleOutput: 'Only ~1/3 of keys remap; keys on A and C stay put',
        language: 'Node.js / TS',
        points: 130,
      },
    ],
  },

  cpp: {
    id: 'cpp',
    label: 'Competitive Programming (C++)',
    shortLabel: 'C++ CP',
    tagline: 'Train algorithmic speed, C++ STL mastery, graphs, DP, segment trees, and contest podium instincts.',
    ratingBase: 1200,
    lessons: [
      {
        id: 'cpp-1',
        order: 1,
        title: 'Fast I/O, STL Containers & Complexity',
        duration: '2h',
        summary: 'Use `ios::sync_with_stdio(false)`, `vector`, `map`, `unordered_map`, `priority_queue`, and custom comparators.',
        skills: ['STL', 'Fast I/O', 'Big-O', 'Comparators'],
        resources: [
          { title: 'cppreference STL Containers', url: 'https://en.cppreference.com/w/cpp/container', kind: 'docs' },
          { title: 'CP-Algorithms', url: 'https://cp-algorithms.com/', kind: 'guide' },
        ],
        videos: [
          { title: 'C++ STL for Competitive Programming', url: 'https://www.youtube.com/results?search_query=C%2B%2B+STL+competitive+programming+full+course', duration: '52m' },
        ],
        test: [
          {
            id: 'cpp1-q1',
            concept: 'Fast I/O',
            question: 'Which pair dramatically speeds up C++ `cin`/`cout` in timed contests?',
            options: [
              'Using `endl` on every line',
              '`ios::sync_with_stdio(false); cin.tie(nullptr);` and `\\n`',
              'Calling `fflush(stdout)` repeatedly',
              'Converting ints to strings first',
            ],
            correctIndex: 1,
            explanation: 'Disabling sync with stdio and avoiding endl flushes cuts I/O overhead drastically.',
          },
          {
            id: 'cpp1-q2',
            concept: 'Overflow',
            question: 'Up to ~10^18, which C++ integer type prevents 32-bit signed overflow?',
            options: ['int', 'short', 'long long', 'char'],
            correctIndex: 2,
            explanation: '`long long` holds up to ~9.22 × 10^18 safely.',
          },
          {
            id: 'cpp1-q3',
            concept: 'Complexity',
            question: 'For N = 2×10^5 and 1-second limit, which complexity passes comfortably?',
            options: ['O(N^2)', 'O(N log N)', 'O(2^N)', 'O(N^3)'],
            correctIndex: 1,
            explanation: '~10^8 ops/sec fits O(N log N) cleanly while O(N^2) hits TLE.',
          },
        ],
      },
      {
        id: 'cpp-2',
        order: 2,
        title: 'Binary Search, Two Pointers & Prefix Sums',
        duration: '2h 30m',
        summary: 'Solve monotonic answer-search problems, sliding windows, difference arrays, and 2D prefix queries.',
        skills: ['Binary Search', 'Two Pointers', 'Prefix Sums', 'Diff Array'],
        resources: [
          { title: 'USACO Guide — Binary Search', url: 'https://usaco.guide/silver/binary-search', kind: 'guide' },
        ],
        videos: [
          { title: 'Binary Search on Answer Explained', url: 'https://www.youtube.com/results?search_query=binary+search+on+answer+competitive+programming', duration: '28m' },
        ],
        test: [
          {
            id: 'cpp2-q1',
            concept: 'Binary Search',
            question: 'How do you compute midpoint safely without integer overflow?',
            options: ['(lo + hi) / 2', 'lo + (hi - lo) / 2', 'lo * hi / 2', '(hi - lo) * 2'],
            correctIndex: 1,
            explanation: '`lo + (hi - lo) / 2` never overflows even when lo and hi are near INT_MAX.',
          },
          {
            id: 'cpp2-q2',
            concept: 'Prefix Sum',
            question: 'Once a 1D prefix array is built in O(N), what is the time per range sum query `[l, r]`?',
            options: ['O(N)', 'O(log N)', 'O(1)', 'O(N^2)'],
            correctIndex: 2,
            explanation: '`pref[r] - pref[l-1]` answers any range sum in O(1).',
          },
          {
            id: 'cpp2-q3',
            concept: 'STL',
            question: 'Which STL call finds the first element `>= x` in a sorted vector?',
            options: ['upper_bound', 'lower_bound', 'find', 'count'],
            correctIndex: 1,
            explanation: '`lower_bound` returns the first iterator not less than `x` in O(log N).',
          },
        ],
      },
      {
        id: 'cpp-3',
        order: 3,
        title: 'Graphs: BFS, DFS, Dijkstra & DSU',
        duration: '3h 30m',
        summary: 'Master shortest paths, connected components, topological sort, MST (Kruskal), and cycle detection.',
        skills: ['Dijkstra', 'DSU / Union-Find', 'BFS/DFS', 'MST'],
        resources: [
          { title: 'CP-Algorithms — Graph Theory', url: 'https://cp-algorithms.com/#graphs', kind: 'docs' },
        ],
        videos: [
          { title: 'Dijkstra & DSU Contest Guide', url: 'https://www.youtube.com/results?search_query=Dijkstra+DSU+competitive+programming+C%2B%2B', duration: '49m' },
        ],
        test: [
          {
            id: 'cpp3-q1',
            concept: 'Dijkstra',
            question: 'When does standard Dijkstra’s algorithm produce WRONG shortest paths?',
            options: ['Disconnected graph', 'Negative edge weights', 'Self-loops of weight 0', 'Undirected graphs'],
            correctIndex: 1,
            explanation: 'Negative edges break Dijkstra’s greedy assumption; use Bellman-Ford instead.',
          },
          {
            id: 'cpp3-q2',
            concept: 'DSU',
            question: 'Which two optimizations make Disjoint Set Union near O(1) amortized?',
            options: [
              'Sorting & hashing',
              'Path compression & union by size/rank',
              'Recursion & global arrays',
              'Binary search & BFS',
            ],
            correctIndex: 1,
            explanation: 'Both together achieve O(α(N)) inverse-Ackermann amortized time.',
          },
          {
            id: 'cpp3-q3',
            concept: 'Shortest Path',
            question: 'Which algorithm finds shortest paths in an unweighted graph in O(V + E)?',
            options: ['DFS', 'BFS', 'Floyd-Warshall', 'Kruskal'],
            correctIndex: 1,
            explanation: 'BFS expands nodes strictly by edge distance from the source.',
          },
        ],
      },
      {
        id: 'cpp-4',
        order: 4,
        title: 'Dynamic Programming Mastery',
        duration: '4h',
        summary: 'Formulate state, transitions, base cases for knapsack, LIS, digit DP, bitmask DP, and tree DP.',
        skills: ['Knapsack', 'LIS O(N log N)', 'Bitmask DP', 'Tree DP'],
        resources: [
          { title: 'AtCoder Educational DP Contest', url: 'https://atcoder.jp/contests/dp', kind: 'practice' },
        ],
        videos: [
          { title: 'DP Patterns from Zero to Expert', url: 'https://www.youtube.com/results?search_query=dynamic+programming+patterns+competitive+programming+C%2B%2B', duration: '1h 05m' },
        ],
        test: [
          {
            id: 'cpp4-q1',
            concept: '0/1 Knapsack',
            question: 'In 1D space-optimized 0/1 knapsack, which direction must weight `w` loop?',
            options: ['Forward from weight[i] to W', 'Backward from W down to weight[i]', 'Random order', 'Odd indices only'],
            correctIndex: 1,
            explanation: 'Looping backward prevents reusing the same item multiple times in one transition.',
          },
          {
            id: 'cpp4-q2',
            concept: 'LIS',
            question: 'What is the optimal time complexity for Longest Increasing Subsequence?',
            options: ['O(N^2)', 'O(N log N)', 'O(N^3)', 'O(2^N)'],
            correctIndex: 1,
            explanation: 'Patience sorting with `lower_bound` on tails solves LIS in O(N log N).',
          },
          {
            id: 'cpp4-q3',
            concept: 'Bitmask DP',
            question: 'Up to roughly what `N` is an `O(N^2 · 2^N)` bitmask DP practical in 1–2s?',
            options: ['N <= 18', 'N <= 100', 'N <= 1000', 'N <= 10^5'],
            correctIndex: 0,
            explanation: 'At N = 18, 2^18 ≈ 262k states, fitting tight time/memory limits.',
          },
        ],
      },
      {
        id: 'cpp-5',
        order: 5,
        title: 'Segment Trees, Fenwick Trees & Number Theory',
        duration: '3h 30m',
        summary: 'Support range updates/queries with Lazy Propagation, Binary Indexed Trees, modular inverse, and Sieve.',
        skills: ['Segment Tree', 'Fenwick / BIT', 'ModPow', 'Sieve'],
        resources: [
          { title: 'CP-Algorithms — Segment Tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html', kind: 'docs' },
        ],
        videos: [
          { title: 'Segment Tree & Lazy Propagation C++', url: 'https://www.youtube.com/results?search_query=segment+tree+lazy+propagation+C%2B%2B+tutorial', duration: '45m' },
        ],
        test: [
          {
            id: 'cpp5-q1',
            concept: 'Mod Inverse',
            question: 'For prime modulus `P`, by Fermat’s Little Theorem `a^(-1) mod P` equals:',
            options: ['a^(P-2) mod P', 'a^(P+1) mod P', 'P / a', 'a^2 mod P'],
            correctIndex: 0,
            explanation: 'Since a^(P-1) ≡ 1 (mod P), multiplying by a^(P-2) gives the modular inverse.',
          },
          {
            id: 'cpp5-q2',
            concept: 'Segment Tree',
            question: 'How many nodes are typically allocated safely for an array-based segment tree of size N?',
            options: ['N', '2*N', '4*N', 'N^2'],
            correctIndex: 2,
            explanation: 'Allocating `4 * N` guarantees enough slots for arbitrary non-power-of-two N.',
          },
          {
            id: 'cpp5-q3',
            concept: 'Sieve',
            question: 'What is the time complexity of the Sieve of Eratosthenes up to N?',
            options: ['O(N^2)', 'O(N log log N)', 'O(N log^2 N)', 'O(sqrt(N))'],
            correctIndex: 1,
            explanation: 'The sieve marks composite multiples in nearly linear O(N log log N) time.',
          },
        ],
      },
    ],
    advancedProjectsPool: [
      {
        id: 'cpp-proj-1',
        title: 'Reusable Contest Template & Stress Tester',
        difficulty: 'Advanced',
        estimatedHours: '3–4h',
        summary: 'Build a battle-tested C++20 contest library (DSU, SegTree, Fenwick, ModInt) plus a Python/Bash brute-force stress tester.',
        deliverables: ['Single-header SegTree/DSU', 'Fast ModInt struct', 'Automated random generator', 'Brute-vs-fast diff script'],
        stack: ['C++20', 'STL', 'Bash'],
        points: 220,
      },
      {
        id: 'cpp-proj-2',
        title: 'Graph Pathfinding Visualizer Engine (CLI + JSON)',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Implement Dijkstra, A*, 0-1 BFS, and Bellman-Ford with step-by-step trace export and benchmark comparisons.',
        deliverables: ['4 shortest-path solvers', 'Negative-cycle detector', 'Benchmark timing report', 'Edge-case test suite'],
        stack: ['C++20', 'Graphs', 'Unit Tests'],
        points: 240,
      },
      {
        id: 'cpp-proj-3',
        title: 'Custom Fenwick + Sparse Table Benchmark Suite',
        difficulty: 'Expert',
        estimatedHours: '4–5h',
        summary: 'Compare cache locality, build time, and query latency across BIT, iterative SegTree, and Sparse Table for 10^6 elements.',
        deliverables: ['Iterative SegTree', '2D Fenwick Tree', 'RMQ Sparse Table', 'Latency benchmark table'],
        stack: ['C++20', 'Memory Opt', 'Data Structures'],
        points: 260,
      },
      {
        id: 'cpp-proj-4',
        title: 'Mini Online Judge Runner & Verdict Checker',
        difficulty: 'Expert',
        estimatedHours: '6h',
        summary: 'Create a local C++ test runner that compiles submissions, measures CPU time/memory, and reports AC/WA/TLE verdicts.',
        deliverables: ['Auto test-case runner', 'Sub-second timing guard', 'Floating-point epsilon checker', 'Color verdict CLI'],
        stack: ['C++20', 'Subprocess', 'CLI'],
        points: 290,
      },
    ],
    dailyChallengesPool: [
      {
        id: 'cpp-ch-1',
        title: 'K-th Shortest Path with Teleport Edge',
        difficulty: 'Hard',
        prompt: 'Given a directed weighted graph with N ≤ 10^5 nodes and M ≤ 2×10^5 edges, you may halve the weight of AT MOST one edge (floor(w/2)). Output the minimum distance from node 1 to node N.',
        constraints: ['1 ≤ N ≤ 10^5, 1 ≤ w ≤ 10^9', 'Time limit: 1.5s', 'Use `long long` distances + state Dijkstra (dist[u][used])'],
        sampleInput: 'N=3, edges=[(1,2,4),(2,3,6),(1,3,9)]',
        sampleOutput: '7 (halve edge 2→3 from 6 to 3: 4 + 3 = 7)',
        language: 'C++20',
        points: 130,
      },
      {
        id: 'cpp-ch-2',
        title: 'Range Add & Subarray Max Query',
        difficulty: 'Hard',
        prompt: 'Process Q ≤ 10^5 operations on an array of length N ≤ 10^5: add `v` to `[l, r]`, or query the maximum value inside `[l, r]`. Guarantee O(log N) per operation.',
        constraints: ['1 ≤ N, Q ≤ 10^5', '|v| ≤ 10^9', 'Implement Lazy Propagation Segment Tree'],
        sampleInput: 'A=[2,1,4,3], add(1,3,5), max(0,2)',
        sampleOutput: '9',
        language: 'C++20',
        points: 120,
      },
    ],
  },
};

export const PATH_ORDER: RoadmapPathId[] = ['fullstack', 'frontend', 'backend', 'cpp'];

/** Deterministic daily index from YYYY-MM-DD so everyone gets fresh daily projects & challenges. */
export function getDaySeed(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getTodaysTwoProjects(pathId: RoadmapPathId, dateKey: string): DailyAdvancedProject[] {
  const pool = PATH_ROADMAPS[pathId].advancedProjectsPool;
  const start = getDaySeed(`${dateKey}-${pathId}`) % pool.length;
  return [pool[start], pool[(start + 1) % pool.length]];
}

export function getTodaysChallengeForPath(pathId: RoadmapPathId, dateKey: string): DailyChallenge {
  const spec = PATH_ROADMAPS[pathId];
  const idx = getDaySeed(`${dateKey}-ch-${pathId}`) % spec.dailyChallengesPool.length;
  return {
    ...spec.dailyChallengesPool[idx],
    pathId,
    pathLabel: spec.label,
  };
}

export function computePathRating(
  pathId: RoadmapPathId,
  progress: {
    completedLessons: string[];
    lessonTestScores: Record<string, number>;
    completedDailyProjects: string[];
    solvedDailyChallenges: string[];
  }
): number {
  const base = PATH_ROADMAPS[pathId].ratingBase;
  const lessonPts = progress.completedLessons.length * 45;
  const testPts = Object.values(progress.lessonTestScores).reduce(
    (sum, s) => sum + Math.round(s * 0.4),
    0
  );
  const projectPts = progress.completedDailyProjects.length * 110;
  const challengePts = progress.solvedDailyChallenges.length * 65;
  return base + lessonPts + testPts + projectPts + challengePts;
}

export function getPathRankLabel(rating: number): string {
  if (rating >= 2000) return 'Grandmaster Forge';
  if (rating >= 1650) return 'Senior Specialist';
  if (rating >= 1350) return 'Middle Builder';
  if (rating >= 1150) return 'Rising Coder';
  return 'Initiate';
}
