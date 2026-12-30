import type { RoadmapPathId } from '../types/app';

export interface OnlineCourseSource {
  title: string;
  provider: string;
  url: string;
  description: string;
  type: 'Roadmap' | 'Full Course' | 'Docs' | 'Practice';
}

export interface GuidedDailyProject {
  id: string;
  category: 'Full-Stack App' | 'Full-Stack Game' | 'Backend API' | 'Backend System' | 'Website' | 'Web App' | 'C++ App' | 'C++ Game' | 'C++ Systems';
  title: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Expert';
  estimatedHours: string;
  summary: string;
  stack: string[];
  howToBuild: string[];
  deliverables: string[];
  points: number;
}

export interface ProfessionMeta {
  id: RoadmapPathId;
  title: string;
  shortTitle: string;
  tagline: string;
  heroDescription: string;
  badgeText: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  primaryLanguage: string;
  onlineCourses: OnlineCourseSource[];
  dailyFiveProjects: GuidedDailyProject[];
}

export const PROFESSION_ORDER: RoadmapPathId[] = ['fullstack', 'backend', 'frontend', 'cpp'];

export const PROFESSION_CATALOG: Record<RoadmapPathId, ProfessionMeta> = {
  fullstack: {
    id: 'fullstack',
    title: 'Full-Stack Developer',
    shortTitle: 'Full-Stack',
    tagline: 'Build complete apps, real-time multiplayer games, APIs, databases, and cloud deployments.',
    heroDescription:
      'Dedicated standalone Full-Stack curriculum sourced from roadmap.sh, The Odin Project, and Full Stack Open — with 5 advanced full-stack app & game projects every day and step-by-step build guides.',
    badgeText: 'End-to-End Web Engineering',
    accentText: 'text-orange-300',
    accentBg: 'bg-orange-500/15',
    accentBorder: 'border-orange-500/45',
    primaryLanguage: 'TypeScript · React · Node.js · PostgreSQL',
    onlineCourses: [
      {
        title: 'Full Stack Developer Roadmap',
        provider: 'roadmap.sh',
        url: 'https://roadmap.sh/full-stack',
        description: 'Official visual blueprint from HTML/CSS & React to Node.js, SQL, Docker, and cloud CI/CD.',
        type: 'Roadmap',
      },
      {
        title: 'Full Stack JavaScript Path',
        provider: 'The Odin Project',
        url: 'https://www.theodinproject.com/paths/full-stack-javascript',
        description: 'Free project-based curriculum teaching real git workflows, Node.js, Express, and React.',
        type: 'Full Course',
      },
      {
        title: 'Full Stack Open',
        provider: 'University of Helsinki',
        url: 'https://fullstackopen.com/en/',
        description: 'Deep modern web course covering React, Node, TypeScript, GraphQL, testing, and containers.',
        type: 'Full Course',
      },
      {
        title: 'MDN Learn Web Development',
        provider: 'Mozilla MDN',
        url: 'https://developer.mozilla.org/en-US/docs/Learn',
        description: 'Authoritative reference guides for HTTP, REST APIs, security headers, and browser engines.',
        type: 'Docs',
      },
    ],
    dailyFiveProjects: [
      {
        id: 'fs-daily-1',
        category: 'Full-Stack Game',
        title: 'Real-Time Multiplayer Arena Quiz Game',
        difficulty: 'Advanced',
        estimatedHours: '4–5h',
        summary: 'Build a live room-based trivia & speed-coding arena with WebSockets, countdown timers, live scoreboards, and persistent player ratings.',
        stack: ['React', 'TypeScript', 'Node.js', 'WebSockets', 'PostgreSQL'],
        howToBuild: [
          'Model database tables for users, quiz_rooms, questions, and match_results with foreign keys.',
          'Create an Express + WebSocket (ws/Socket.IO) server that manages joinRoom, submitAnswer, and broadcastScores events.',
          'Enforce server-authoritative timers and scoring so clients cannot forge answers or points.',
          'Build the React lobby, live countdown ring, instant answer feedback, and animated leaderboard UI.',
          'Deploy frontend and server, test with 3 browser tabs simultaneously, and log match history.',
        ],
        deliverables: ['Room join code flow', 'Server-validated timer', 'Live leaderboard', 'Persistent Elo rating'],
        points: 180,
      },
      {
        id: 'fs-daily-2',
        category: 'Full-Stack App',
        title: 'Collaborative Kanban & Sprint Board (Linear-Style)',
        difficulty: 'Advanced',
        estimatedHours: '5h',
        summary: 'Ship a multi-user project management app featuring drag-and-drop columns, comments, role permissions, optimistic UI updates, and search.',
        stack: ['React', 'TypeScript', 'Express', 'Prisma', 'PostgreSQL'],
        howToBuild: [
          'Design normalized relational tables: Workspace, Member, Board, Column, Issue, Comment.',
          'Implement JWT or HttpOnly cookie authentication and RBAC middleware checking workspace membership.',
          'Build REST endpoints for issue CRUD, status moves with integer rank ordering, and full-text filtering.',
          'Implement accessible drag-and-drop on the frontend with optimistic state updates and rollback on error.',
          'Add real-time sync updates, toast notifications, and automated integration tests for permissions.',
        ],
        deliverables: ['Auth & RBAC roles', 'Drag-and-drop board', 'Optimistic updates', 'Filtered search'],
        points: 190,
      },
      {
        id: 'fs-daily-3',
        category: 'Full-Stack Game',
        title: 'Browser Multiplayer Chess / Checkers Platform',
        difficulty: 'Expert',
        estimatedHours: '6h',
        summary: 'Create a turn-based board game with server-side move validation, spectator mode, move replay history, and rematch rooms.',
        stack: ['React', 'Canvas/SVG', 'Node.js', 'WebSockets', 'Redis'],
        howToBuild: [
          'Write pure move-validation logic on the server so illegal moves are rejected before broadcasting.',
          'Store active game state (board FEN, turn, clocks) inside Redis or memory with PostgreSQL persistence.',
          'Build an interactive SVG/Grid board supporting click-to-move, legal move highlights, and check indicators.',
          'Add server-ticked game clocks, draw/resign actions, and read-only spectator streams.',
          'Implement a post-game replay scrubber stepping through each recorded move.',
        ],
        deliverables: ['Server-side legal move checks', 'Turn clocks', 'Spectator view', 'Move replay'],
        points: 220,
      },
      {
        id: 'fs-daily-4',
        category: 'Full-Stack App',
        title: 'SaaS Subscription Analytics & Invoice Portal',
        difficulty: 'Advanced',
        estimatedHours: '4.5h',
        summary: 'Build a multi-tenant SaaS dashboard with team invites, usage metrics charts, PDF/printable invoice records, and webhook audit logs.',
        stack: ['Next.js / React', 'Node.js', 'PostgreSQL', 'Zod', 'Charts'],
        howToBuild: [
          'Create tenant-scoped schemas (orgs, subscriptions, invoices, usage_events) enforcing orgId filtering on every query.',
          'Add Zod validation on all POST/PATCH endpoints plus rate limiting for auth and webhook routes.',
          'Compute daily MRR, churn, and active user aggregations via SQL GROUP BY queries.',
          'Render responsive KPI cards and trend charts alongside printable invoice detail pages.',
          'Record every plan change and webhook event inside an append-only audit log table.',
        ],
        deliverables: ['Tenant isolation', 'SQL analytics endpoint', 'Invoice history view', 'Audit log'],
        points: 185,
      },
      {
        id: 'fs-daily-5',
        category: 'Full-Stack App',
        title: 'Real-Time Code Collaboration Pad & Runner',
        difficulty: 'Expert',
        estimatedHours: '5–6h',
        summary: 'Ship a shared coding room with live cursor/presence indicators, sandboxed preview execution, session snapshots, and shareable links.',
        stack: ['React', 'TypeScript', 'WebSockets', 'Sandboxed iframe', 'PostgreSQL'],
        howToBuild: [
          'Define a room state model with unique slug, language mode, code snapshots, and connected participant list.',
          'Broadcast throttled document diffs and active user presence across WebSocket room channels.',
          'Execute learner HTML/CSS/JS inside a strictly sandboxed iframe (`sandbox="allow-scripts"`, no same-origin).',
          'Add snapshot saving, version history restore, and keyboard shortcut formatting.',
          'Test reconnection logic when a user drops offline and rejoins mid-session.',
        ],
        deliverables: ['Live shared editor', 'Isolated preview sandbox', 'Presence indicators', 'Snapshot restore'],
        points: 210,
      },
    ],
  },

  backend: {
    id: 'backend',
    title: 'Backend Developer',
    shortTitle: 'Backend',
    tagline: 'Engineer resilient APIs, PostgreSQL schemas, auth systems, caching, queues, and microservices.',
    heroDescription:
      'Dedicated standalone Backend roadmap sourced from roadmap.sh/backend, Node.js docs, PostgreSQL & Prisma guides, and freeCodeCamp — with 5 backend system & API projects every day.',
    badgeText: 'APIs · Databases · Distributed Systems',
    accentText: 'text-emerald-300',
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-500/45',
    primaryLanguage: 'Node.js · TypeScript · PostgreSQL · Redis · Docker',
    onlineCourses: [
      {
        title: 'Backend Developer Roadmap',
        provider: 'roadmap.sh',
        url: 'https://roadmap.sh/backend',
        description: 'Industry-standard guide covering internet protocols, relational DBs, caching, auth, and scaling.',
        type: 'Roadmap',
      },
      {
        title: 'Node.js Ecosystem Roadmap',
        provider: 'roadmap.sh',
        url: 'https://roadmap.sh/nodejs',
        description: 'Event loop internals, streams, async error handling, REST/GraphQL servers, and deployment.',
        type: 'Roadmap',
      },
      {
        title: 'PostgreSQL DBA & SQL Roadmap',
        provider: 'roadmap.sh',
        url: 'https://roadmap.sh/postgresql-dba',
        description: 'Schema design, indexing, EXPLAIN query plans, ACID transactions, and backups.',
        type: 'Docs',
      },
      {
        title: 'Back End Development & APIs',
        provider: 'freeCodeCamp',
        url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/',
        description: 'Free hands-on certification building Express microservices, validation, and REST endpoints.',
        type: 'Full Course',
      },
    ],
    dailyFiveProjects: [
      {
        id: 'be-daily-1',
        category: 'Backend API',
        title: 'Multi-Role Auth & Refresh-Token Service',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Build a hardened authentication server supporting scrypt/argon2 hashing, rotating refresh tokens, RBAC guards, and account lockout.',
        stack: ['Node.js', 'TypeScript', 'PostgreSQL', 'HttpOnly Cookies', 'Zod'],
        howToBuild: [
          'Design users, sessions, and audit_events tables; store hashed refresh tokens so leaks cannot hijack sessions.',
          'Implement password hashing with Node crypto.scrypt + unique per-user salt and timingSafeEqual comparison.',
          'Build /register, /login, /refresh (with token rotation + reuse detection), and /logout endpoints.',
          'Write reusable Express middleware verifying access token validity and required role permissions.',
          'Add IP/email rate limiting and write tests proving expired or revoked tokens return 401.',
        ],
        deliverables: ['Hashed passwords', 'Token rotation', 'RBAC middleware', 'Audit trail'],
        points: 180,
      },
      {
        id: 'be-daily-2',
        category: 'Backend System',
        title: 'Distributed Sliding-Window Rate Limiter',
        difficulty: 'Expert',
        estimatedHours: '4h',
        summary: 'Engineer an API gateway middleware supporting sliding-window counters, burst allowances, per-tenant keys, and standard Retry-After headers.',
        stack: ['Node.js', 'Redis / Lua', 'Express', 'OpenAPI'],
        howToBuild: [
          'Implement token bucket and sliding-window algorithms cleanly behind a shared limiter interface.',
          'Use atomic Redis scripts (MULTI/EVAL) so concurrent API instances never race on request counts.',
          'Expose X-RateLimit-Limit, X-RateLimit-Remaining, and Retry-After response headers.',
          'Support custom plan tiers (free, pro, enterprise) mapped from API key records.',
          'Benchmark throughput under simulated concurrent spikes and verify graceful fallback if Redis is slow.',
        ],
        deliverables: ['Atomic Redis limiter', 'Tiered quotas', 'Standard headers', 'Load test report'],
        points: 200,
      },
      {
        id: 'be-daily-3',
        category: 'Backend API',
        title: 'Double-Entry Ledger & Wallet Transaction API',
        difficulty: 'Expert',
        estimatedHours: '5h',
        summary: 'Build a strictly consistent financial ledger API enforcing atomic balance transfers, idempotency keys, and zero negative-balance races.',
        stack: ['PostgreSQL', 'Node.js', 'TypeScript', 'ACID Transactions'],
        howToBuild: [
          'Model accounts, journal_entries, and ledger_lines where every transfer produces balanced debit/credit rows.',
          'Require an Idempotency-Key header on every transfer POST to eliminate duplicate charges on network retries.',
          'Execute transfers inside PostgreSQL SERIALIZABLE or SELECT ... FOR UPDATE transactions with deterministic lock ordering.',
          'Expose paginated statement queries with cursor pagination and running balances.',
          'Test concurrent conflicting transfers from 20 parallel workers and confirm invariants hold.',
        ],
        deliverables: ['Idempotent POST API', 'Balanced double-entry schema', 'Deadlock-free locks', 'Concurrency test'],
        points: 220,
      },
      {
        id: 'be-daily-4',
        category: 'Backend System',
        title: 'Background Job Queue & Webhook Dispatcher',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Design an asynchronous job worker that delivers signed outbound webhooks with exponential backoff, retries, and a dead-letter queue.',
        stack: ['Node.js', 'PostgreSQL / BullMQ', 'HMAC-SHA256', 'Docker'],
        howToBuild: [
          'Create job records with status (pending, running, succeeded, dead), attempts, next_run_at, and payload.',
          'Build a worker loop polling safely with row locking (`FOR UPDATE SKIP LOCKED`) so multiple workers never double-run.',
          'Sign every webhook payload using HMAC-SHA256 in an X-Signature header for receiver verification.',
          'Apply exponential backoff with jitter on 5xx/timeout errors and move jobs to a dead-letter list after max retries.',
          'Add admin inspection endpoints to replay failed webhook jobs on demand.',
        ],
        deliverables: ['Safe concurrent worker', 'HMAC webhook signing', 'Exponential backoff', 'DLQ replay endpoint'],
        points: 195,
      },
      {
        id: 'be-daily-5',
        category: 'Backend API',
        title: 'High-Speed URL Shortener with Click Analytics',
        difficulty: 'Intermediate',
        estimatedHours: '3h',
        summary: 'Ship a low-latency redirect service with base62 code generation, Redis hot-key caching, expiration TTLs, and async click analytics.',
        stack: ['Node.js', 'Express', 'PostgreSQL', 'Redis'],
        howToBuild: [
          'Create links table with unique short_code index, target_url validation (allow only http/https), and expires_at.',
          'Generate collision-resistant Base62 slugs and handle custom aliases with clear 409 conflict responses.',
          'Cache popular slug-to-URL lookups in Redis with TTL so 302 redirects resolve in single-digit milliseconds.',
          'Queue click events (referrer, country, timestamp) asynchronously so analytics never slow redirects.',
          'Expose GET /api/links/:code/stats returning daily click counts and top referrers.',
        ],
        deliverables: ['Safe URL validation', 'Redis cache layer', 'Async analytics pipeline', 'Stats endpoint'],
        points: 165,
      },
    ],
  },

  frontend: {
    id: 'frontend',
    title: 'Frontend Developer',
    shortTitle: 'Frontend',
    tagline: 'Craft blazing-fast websites, accessible design systems, responsive layouts, and interactive web apps.',
    heroDescription:
      'Dedicated standalone Frontend roadmap sourced from roadmap.sh/frontend, MDN Web Docs, javascript.info, react.dev, TypeScript Handbook, and Next.js Learn — with 5 website & web-app projects every day.',
    badgeText: 'UI Engineering · React · Performance',
    accentText: 'text-sky-300',
    accentBg: 'bg-sky-500/15',
    accentBorder: 'border-sky-500/45',
    primaryLanguage: 'HTML5 · CSS3 · TypeScript · React · Tailwind CSS',
    onlineCourses: [
      {
        title: 'Frontend Developer Roadmap',
        provider: 'roadmap.sh',
        url: 'https://roadmap.sh/frontend',
        description: 'Complete interactive checklist covering HTML, CSS, JS, React, TypeScript, testing, and performance.',
        type: 'Roadmap',
      },
      {
        title: 'The Modern JavaScript Tutorial',
        provider: 'javascript.info',
        url: 'https://javascript.info/',
        description: 'The clearest deep-dive guide into DOM, closures, event loop, promises, and browser APIs.',
        type: 'Full Course',
      },
      {
        title: 'Learn React (Official Interactive)',
        provider: 'react.dev',
        url: 'https://react.dev/learn',
        description: 'Hooks-first interactive React curriculum covering state, effects, context, and architecture.',
        type: 'Full Course',
      },
      {
        title: 'Learn Next.js Official Course',
        provider: 'Vercel / Next.js',
        url: 'https://nextjs.org/learn',
        description: 'Hands-on free course teaching App Router, SSR, streaming, and production optimization.',
        type: 'Full Course',
      },
    ],
    dailyFiveProjects: [
      {
        id: 'fe-daily-1',
        category: 'Website',
        title: 'High-Converting SaaS Product Landing Page',
        difficulty: 'Intermediate',
        estimatedHours: '3h',
        summary: 'Design and build a responsive marketing website with crisp typography, hero showcase, interactive pricing toggle, FAQ accordion, and dark mode.',
        stack: ['HTML5', 'Tailwind CSS', 'React', 'Accessibility'],
        howToBuild: [
          'Structure semantic HTML landmarks (<header>, <main>, <section>, <footer>) and a clear H1 → H2 hierarchy.',
          'Define consistent color, spacing, and typography tokens so the design feels cohesive at every width.',
          'Build an interactive Monthly/Annual pricing switcher with smooth state transitions and keyboard support.',
          'Implement an accessible FAQ accordion using aria-expanded and focus-visible rings.',
          'Audit mobile layout at 375px, compress imagery, and verify Lighthouse performance & contrast scores.',
        ],
        deliverables: ['Responsive hero & grid', 'Pricing toggle', 'Accessible FAQ', '95+ Lighthouse score'],
        points: 150,
      },
      {
        id: 'fe-daily-2',
        category: 'Web App',
        title: 'Interactive Weather & Air Quality Command App',
        difficulty: 'Intermediate',
        estimatedHours: '3.5h',
        summary: 'Build a real-time weather web app fetching public forecast APIs with city autocomplete, hourly chart, saved favorites, and graceful offline errors.',
        stack: ['React', 'TypeScript', 'Fetch API', 'LocalStorage'],
        howToBuild: [
          'Create typed API adapters for geocoding and forecast endpoints with AbortController cancellation.',
          'Add debounced search input with keyboard arrow selection and loading skeleton states.',
          'Render current conditions, 7-day forecast rows, and an inline SVG hourly temperature curve.',
          'Persist pinned cities and °C/°F unit preferences inside localStorage.',
          'Handle network failures, empty states, and rate-limited requests with clear retry actions.',
        ],
        deliverables: ['Debounced search', 'Hourly SVG chart', 'Unit toggle & pins', 'Error/loading skeletons'],
        points: 165,
      },
      {
        id: 'fe-daily-3',
        category: 'Web App',
        title: 'Accessible Design System & Component Library',
        difficulty: 'Advanced',
        estimatedHours: '4.5h',
        summary: 'Build a reusable UI kit (Button, Modal, Toast, Dropdown, Tabs, DataTable) with full keyboard navigation, ARIA roles, and interactive preview page.',
        stack: ['React', 'TypeScript', 'Tailwind CSS', 'ARIA'],
        howToBuild: [
          'Design typed component props with clear variant/size unions and forwarded refs.',
          'Implement focus trapping, Escape-to-close, and scroll locking inside the Modal component.',
          'Build Arrow-key roving tabindex navigation for Tabs and Dropdown menu items.',
          'Create a Toast notification queue provider supporting auto-dismiss and manual close.',
          'Document every component on a live interactive showcase page with copyable usage examples.',
        ],
        deliverables: ['6 core UI primitives', 'Focus trap & ARIA', 'Interactive docs page', 'Strict TS types'],
        points: 195,
      },
      {
        id: 'fe-daily-4',
        category: 'Website',
        title: 'Motion-Rich Developer Portfolio Website',
        difficulty: 'Intermediate',
        estimatedHours: '3.5h',
        summary: 'Create an editorial personal portfolio website showcasing case studies, interactive project filters, resume download, and reduced-motion support.',
        stack: ['React', 'CSS Keyframes', 'Tailwind CSS', 'SEO Meta'],
        howToBuild: [
          'Build an asymmetric editorial hero featuring your role, concise value statement, and featured work CTA.',
          'Add category filters (All, Web Apps, Open Source, Systems) with smooth layout transitions.',
          'Build a project detail drawer explaining problem, architecture, stack, and live/repo links.',
          'Wrap all decorative animations behind `prefers-reduced-motion` media queries.',
          'Configure OpenGraph meta tags, semantic headings, and crisp print/PDF resume styling.',
        ],
        deliverables: ['Editorial hero', 'Filterable case studies', 'Project detail drawer', 'Reduced-motion safe'],
        points: 160,
      },
      {
        id: 'fe-daily-5',
        category: 'Web App',
        title: 'Markdown Notes & Knowledge Graph Web App',
        difficulty: 'Advanced',
        estimatedHours: '4.5h',
        summary: 'Build an offline-first personal wiki app with split-pane safe markdown preview, wiki-links, instant fuzzy search, tags, and JSON export.',
        stack: ['React', 'TypeScript', 'IndexedDB', 'Canvas/SVG'],
        howToBuild: [
          'Store notes locally in IndexedDB with id, title, content, tags, and updatedAt timestamps.',
          'Build a safe React-node markdown renderer (zero dangerouslySetInnerHTML) supporting code blocks and headings.',
          'Parse `[[Note Title]]` wiki-links to build bi-directional backlinks between notes.',
          'Add a Cmd/Ctrl+K quick-switcher palette with fuzzy title and tag filtering.',
          'Render a clean interactive SVG graph connecting linked notes with click-to-open navigation.',
        ],
        deliverables: ['Safe markdown preview', 'Cmd+K fuzzy search', 'Backlinks & graph', 'Export backup'],
        points: 200,
      },
    ],
  },

  cpp: {
    id: 'cpp',
    title: 'C++ Programming Language',
    shortTitle: 'C++',
    tagline: 'Master modern C++20/23, STL, memory safety, algorithms, systems tools, and competitive programming.',
    heroDescription:
      'Dedicated standalone C++ Programming Language course sourced from LearnCpp.com, Cppreference, CSES Problem Set, and USACO Guide — with 5 C++ systems, game & algorithm projects every day.',
    badgeText: 'Modern C++20 · DSA · Systems & Games',
    accentText: 'text-amber-300',
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-500/45',
    primaryLanguage: 'C++20 / C++23 · STL · CMake',
    onlineCourses: [
      {
        title: 'Learn C++ (Zero to Modern C++20/23)',
        provider: 'LearnCpp.com',
        url: 'https://www.learncpp.com/',
        description: 'The #1 free comprehensive C++ course covering OOP, RAII, smart pointers, templates, and quizzes.',
        type: 'Full Course',
      },
      {
        title: 'C++ Standard Library Reference',
        provider: 'cppreference.com',
        url: 'https://en.cppreference.com/w/',
        description: 'Official technical specification for STL containers, algorithms, concurrency, and C++20/23 features.',
        type: 'Docs',
      },
      {
        title: 'CSES Problem Set (300 Core Problems)',
        provider: 'CSES.fi',
        url: 'https://cses.fi/problemset/',
        description: 'Legendary problem set spanning sorting, searching, dynamic programming, trees, and graph algorithms.',
        type: 'Practice',
      },
      {
        title: 'USACO Guide (Bronze to Platinum)',
        provider: 'USACO Guide',
        url: 'https://usaco.guide/',
        description: 'Structured free competitive programming & DSA curriculum with C++ templates and curated problems.',
        type: 'Roadmap',
      },
    ],
    dailyFiveProjects: [
      {
        id: 'cpp-daily-1',
        category: 'C++ Systems',
        title: 'Custom Dynamic Array & Smart Pointer Library',
        difficulty: 'Advanced',
        estimatedHours: '4h',
        summary: 'Re-implement `my::vector<T>` and `my::unique_ptr<T>` from scratch to master RAII, move semantics, exception safety, and manual placement new.',
        stack: ['C++20', 'Templates', 'RAII', 'CMake', 'Sanitizers'],
        howToBuild: [
          'Implement Rule-of-5 (destructor, copy/move ctor, copy/move assignment) for `my::unique_ptr<T>` deleting copy ops.',
          'Build `my::vector<T>` managing raw aligned storage with geometric growth (`capacity * 2`) and `emplace_back`.',
          'Add iterator begin()/end() support so range-based for loops and `<algorithm>` functions work naturally.',
          'Compile with `-Wall -Wextra -Wpedantic -fsanitize=address,undefined` and test non-trivial types (strings, movable-only).',
          'Benchmark push_back speed and zero-leak cleanup against `std::vector`.',
        ],
        deliverables: ['Move-only unique_ptr', 'Generic vector<T>', 'AddressSanitizer clean', 'Unit tests'],
        points: 195,
      },
      {
        id: 'cpp-daily-2',
        category: 'C++ Game',
        title: 'Terminal / SFML Snake & Pathfinding AI Game',
        difficulty: 'Intermediate',
        estimatedHours: '3.5h',
        summary: 'Build a smooth 60 FPS Snake game in C++ with clean decoupled game-loop timing, collision checks, high scores, and an optional BFS autopilot AI.',
        stack: ['C++20', 'STL deque', 'Game Loop', 'BFS / A*'],
        howToBuild: [
          'Model the grid and snake body with `std::deque<Vec2>` for O(1) head push and tail pop.',
          'Write a fixed-timestep update loop separating input handling, physics tick, and frame rendering.',
          'Prevent 180-degree self-reversal bugs and spawn food strictly on unoccupied cells.',
          'Implement an optional Breadth-First Search (BFS) autopilot that computes the shortest safe path to food.',
          'Persist top-5 scores to a local binary/text file using RAII `std::fstream`.',
        ],
        deliverables: ['Fixed-timestep loop', 'O(1) deque movement', 'BFS AI autopilot', 'Persistent high scores'],
        points: 175,
      },
      {
        id: 'cpp-daily-3',
        category: 'C++ Systems',
        title: 'Multi-Threaded Task Pool & Benchmark Runner',
        difficulty: 'Expert',
        estimatedHours: '5h',
        summary: 'Engineer a reusable C++20 thread pool executing async tasks with `std::future`, condition variables, graceful shutdown, and speedup benchmarks.',
        stack: ['C++20', 'std::thread', 'std::mutex', 'std::condition_variable'],
        howToBuild: [
          'Create a fixed vector of worker threads waiting on a task queue protected by `std::mutex` + `condition_variable`.',
          'Expose a templated `submit(Func&&, Args&&...)` method returning `std::future<R>` using `std::packaged_task`.',
          'Implement RAII destructor shutdown setting `stop = true`, calling `notify_all()`, and joining all workers.',
          'Compile with `-fsanitize=thread` (TSan) to verify zero data races under heavy contention.',
          'Compare parallel vs single-thread throughput on prime counting or matrix multiplication.',
        ],
        deliverables: ['Generic submit() -> future', 'TSan race-free', 'RAII clean join', 'Speedup chart'],
        points: 220,
      },
      {
        id: 'cpp-daily-4',
        category: 'C++ App',
        title: 'Competitive Programming Template & Stress-Tester',
        difficulty: 'Advanced',
        estimatedHours: '3.5h',
        summary: 'Build a C++20 CLI tool containing DSU, Fenwick Tree, Lazy Segment Tree, and an automated brute-vs-fast stress-testing harness.',
        stack: ['C++20', 'STL', 'DSA', 'mt19937'],
        howToBuild: [
          'Implement clean header-only templates for `DSU`, `FenwickTree`, and `SegTree` with zero global state.',
          'Add fast I/O helpers and deterministic `std::mt19937_64` random test-case generators (arrays, trees, graphs).',
          'Build a runner comparing your O(N log N) solution against a simple O(N^2) brute-force solver for 10,000 cases.',
          'Print the minimal failing counterexample immediately when outputs diverge.',
          'Verify against 3 classic problems from the CSES Problem Set.',
        ],
        deliverables: ['DSU + BIT + SegTree', 'Random tree/graph gen', '10k-case stress loop', 'CSES verified'],
        points: 190,
      },
      {
        id: 'cpp-daily-5',
        category: 'C++ Game',
        title: 'ASCII 3D Raycasting Maze Engine (Wolfenstein-Style)',
        difficulty: 'Expert',
        estimatedHours: '5–6h',
        summary: 'Write a real-time pseudo-3D raycaster from first principles using DDA grid traversal, distance shading, smooth camera rotation, and minimap.',
        stack: ['C++20', 'Linear Algebra', 'DDA Raycasting', 'ANSI Terminal'],
        howToBuild: [
          'Define a 2D map grid alongside player position `(px, py)` and normalized heading angle/plane vector.',
          'Cast one ray per screen column using the DDA algorithm to compute exact wall hit distance and hit side.',
          'Fix fisheye distortion by projecting perpendicular camera distance before computing wall slice height.',
          'Shade walls by distance and orientation using ASCII luminance gradients (`@`, `#`, `*`, `.`).',
          'Overlay a corner 2D minimap showing player direction and smooth keyboard movement.',
        ],
        deliverables: ['Fisheye-free DDA rays', 'Distance wall shading', 'Live 2D minimap', 'Zero external assets'],
        points: 230,
      },
    ],
  },
};
