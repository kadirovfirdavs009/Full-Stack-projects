import type { RoadmapPathId } from '../types/app';

export interface TopicVideo {
  title: string;
  videoId: string;
  channel: string;
  duration: string;
}

export interface CurriculumTopic {
  id: string;
  order: number;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  duration: string;
  summary: string;
  keyConcepts: string[];
  video: TopicVideo;
  w3schoolsUrl: string;
  w3schoolsLabel: string;
  extraDocUrl?: string;
  extraDocLabel?: string;
  points: number;
}

export interface WeeklyPlanItem {
  week: number;
  title: string;
  focus: string;
  dailyTarget: string;
  goals: string[];
  milestone: string;
}

export interface ProfessionTool {
  name: string;
  category: string;
  description: string;
  url: string;
}

export interface FutureProjectIdea {
  phase: string;
  title: string;
  description: string;
}

export interface ProfessionCurriculum {
  topics: CurriculumTopic[];
  weeklyPlan: WeeklyPlanItem[];
  tools: ProfessionTool[];
  futureProjectTracks: FutureProjectIdea[];
}

export const PROFESSION_CURRICULUM: Record<RoadmapPathId, ProfessionCurriculum> = {
  cpp: {
    topics: [
      {
        id: 'topic-cpp-1',
        order: 1,
        title: 'C++ Syntax, Data Types & I/O Fundamentals',
        level: 'Beginner',
        duration: '2h 30m',
        summary:
          'Write clean modern C++20 programs with strict typing, fast console I/O, namespaces, variables, constants, and compiler warning flags.',
        keyConcepts: ['main() & headers', 'int / double / char / bool', 'cin / cout & fast I/O', 'const & auto'],
        video: {
          title: 'C++ Full Course for Beginners (Start & Syntax)',
          videoId: '-TkoO8Z07hI',
          channel: 'Bro Code',
          duration: '6h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_syntax.asp',
        w3schoolsLabel: 'W3Schools: C++ Syntax',
        extraDocUrl: 'https://www.learncpp.com/',
        extraDocLabel: 'LearnCpp.com',
        points: 60,
      },
      {
        id: 'topic-cpp-2',
        order: 2,
        title: 'Control Flow, Loops & Functions',
        level: 'Beginner',
        duration: '3h',
        summary:
          'Master branching, loop optimization, function overloading, pass-by-reference vs pass-by-value, recursion, and clean modular decomposition.',
        keyConcepts: ['if / switch expressions', 'for / range-for / while', 'Pass by const ref', 'Function overloading & recursion'],
        video: {
          title: 'C++ Programming Course — Beginner to Advanced',
          videoId: '8jLOx1hD3_o',
          channel: 'freeCodeCamp',
          duration: '31h master course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_functions.asp',
        w3schoolsLabel: 'W3Schools: C++ Functions',
        extraDocUrl: 'https://www.learncpp.com/cpp-tutorial/introduction-to-functions/',
        extraDocLabel: 'LearnCpp Functions',
        points: 65,
      },
      {
        id: 'topic-cpp-3',
        order: 3,
        title: 'Arrays, Strings, References & Pointers',
        level: 'Intermediate',
        duration: '4h',
        summary:
          'Understand stack addresses, pointer arithmetic, std::string vs std::string_view, null safety, and avoiding dangling references.',
        keyConcepts: ['Stack memory layout', 'Pointers (* and &)', 'std::string_view', 'References vs raw pointers'],
        video: {
          title: 'C++ Programming Course (Pointers & Memory Section)',
          videoId: '8jLOx1hD3_o',
          channel: 'freeCodeCamp',
          duration: '31h master course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_pointers.asp',
        w3schoolsLabel: 'W3Schools: C++ Pointers',
        extraDocUrl: 'https://en.cppreference.com/w/cpp/language/pointer',
        extraDocLabel: 'cppreference Pointers',
        points: 80,
      },
      {
        id: 'topic-cpp-4',
        order: 4,
        title: 'Object-Oriented C++, Classes & Inheritance',
        level: 'Intermediate',
        duration: '4h 30m',
        summary:
          'Design expressive types using encapsulation, constructors, destructors, operator overloading, virtual dispatch, and polymorphism.',
        keyConcepts: ['Classes & access specifiers', 'Constructors & destructors', 'Virtual functions & override', 'Operator overloading'],
        video: {
          title: 'C++ Full Course (OOP & Classes)',
          videoId: '-TkoO8Z07hI',
          channel: 'Bro Code',
          duration: '6h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_classes.asp',
        w3schoolsLabel: 'W3Schools: C++ Classes & OOP',
        extraDocUrl: 'https://en.cppreference.com/w/cpp/language/classes',
        extraDocLabel: 'cppreference Classes',
        points: 85,
      },
      {
        id: 'topic-cpp-5',
        order: 5,
        title: 'RAII, Dynamic Memory & Smart Pointers',
        level: 'Advanced',
        duration: '4h',
        summary:
          'Eliminate leaks and use-after-free bugs using deterministic destructors, move semantics, Rule of 5, unique_ptr, and shared_ptr.',
        keyConcepts: ['RAII ownership model', 'std::unique_ptr & shared_ptr', 'Move semantics (&&)', 'Rule of Zero / Five'],
        video: {
          title: 'C++ Programming Course (Dynamic Memory & Smart Pointers)',
          videoId: '8jLOx1hD3_o',
          channel: 'freeCodeCamp',
          duration: '31h master course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_memory_management.asp',
        w3schoolsLabel: 'W3Schools: C++ Memory',
        extraDocUrl: 'https://en.cppreference.com/w/cpp/memory',
        extraDocLabel: 'cppreference Memory',
        points: 95,
      },
      {
        id: 'topic-cpp-6',
        order: 6,
        title: 'STL Containers: Vectors, Maps, Sets & Queues',
        level: 'Intermediate',
        duration: '3h 30m',
        summary:
          'Choose the right container for every workload using asymptotic complexity, iterators, custom comparators, and unordered hashing.',
        keyConcepts: ['std::vector & deque', 'std::map vs unordered_map', 'std::set & priority_queue', 'Iterators & lambdas'],
        video: {
          title: 'Data Structures Easy to Advanced Course',
          videoId: 'RBSGKlAvoiM',
          channel: 'freeCodeCamp / William Fiset',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_vectors.asp',
        w3schoolsLabel: 'W3Schools: C++ Vectors & STL',
        extraDocUrl: 'https://en.cppreference.com/w/cpp/container',
        extraDocLabel: 'cppreference Containers',
        points: 90,
      },
      {
        id: 'topic-cpp-7',
        order: 7,
        title: 'Algorithms, Big-O, DP & Graph Theory',
        level: 'Advanced',
        duration: '6h',
        summary:
          'Master sorting, binary search on the answer, two pointers, BFS/DFS, Dijkstra shortest paths, DSU, and dynamic programming patterns.',
        keyConcepts: ['Time & space complexity', 'Binary search & greedy', 'Graphs: BFS/DFS/Dijkstra', '1D/2D Dynamic Programming'],
        video: {
          title: 'Data Structures & Algorithms Easy to Advanced',
          videoId: 'RBSGKlAvoiM',
          channel: 'freeCodeCamp / William Fiset',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_maps.asp',
        w3schoolsLabel: 'W3Schools: C++ Maps & Algorithms',
        extraDocUrl: 'https://cses.fi/problemset/',
        extraDocLabel: 'CSES Problem Set',
        points: 110,
      },
      {
        id: 'topic-cpp-8',
        order: 8,
        title: 'Templates, File I/O, Exceptions & Debugging',
        level: 'Expert',
        duration: '4h',
        summary:
          'Write reusable generic libraries with templates, handle files safely with fstream, catch errors cleanly, and debug with sanitizers.',
        keyConcepts: ['Function & class templates', 'std::fstream & binary I/O', 'Exception safety', 'ASan / UBSan debugging'],
        video: {
          title: 'C++ Programming Course (Templates, Exceptions & Inheritance)',
          videoId: '8jLOx1hD3_o',
          channel: 'freeCodeCamp',
          duration: '31h master course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/cpp/cpp_files.asp',
        w3schoolsLabel: 'W3Schools: C++ Files & I/O',
        extraDocUrl: 'https://en.cppreference.com/w/cpp/language/templates',
        extraDocLabel: 'cppreference Templates',
        points: 110,
      },
    ],
    weeklyPlan: [
      {
        week: 1,
        title: 'Modern C++ Core & Pointers',
        focus: 'Syntax, loops, functions, memory model, references, and raw pointers.',
        dailyTarget: '2–3h · 1 topic + 3 easy CSES problems',
        goals: [
          'Compile with -Wall -Wextra -Wpedantic -std=c++20',
          'Master pass-by-const-reference and string_view',
          'Solve 15 Introductory problems on CSES',
        ],
        milestone: 'Build a pointer-safe CLI Matrix & Expression Evaluator.',
      },
      {
        week: 2,
        title: 'OOP, RAII & Smart Pointers',
        focus: 'Classes, polymorphism, Rule of 5, move semantics, and leak-free memory.',
        dailyTarget: '3h · 1 topic + 1 daily C++ project',
        goals: [
          'Implement custom unique_ptr and dynamic vector',
          'Run every binary with -fsanitize=address,undefined',
          'Compare virtual dispatch vs templates',
        ],
        milestone: 'Ship my::vector<T> passing AddressSanitizer cleanly.',
      },
      {
        week: 3,
        title: 'STL & Competitive Programming DSA',
        focus: 'Containers, sorting, binary search, greedy, prefix sums, and graphs.',
        dailyTarget: '3–4h · 4 algorithmic problems daily',
        goals: [
          'Memorize STL algorithm signatures (sort, lower_bound)',
          'Implement BFS, DFS, Dijkstra, and DSU from memory',
          'Build a stress-testing harness using mt19937_64',
        ],
        milestone: 'Solve 30+ CSES Sorting, Searching & Graph problems.',
      },
      {
        week: 4,
        title: 'Concurrency, Systems & Game Engines',
        focus: 'Multithreading, DP mastery, CMake builds, and real-time game loops.',
        dailyTarget: '4h · Capstone project + mock contest',
        goals: [
          'Complete 2 virtual Codeforces / AtCoder contests',
          'Build a TSan-clean C++20 thread pool',
          'Ship a fixed-timestep terminal/SFML game',
        ],
        milestone: 'Complete your ASCII 3D Raycasting Engine.',
      },
    ],
    tools: [
      {
        name: 'GCC / Clang (C++20/23)',
        category: 'Compiler',
        description: 'Standard compilers supporting ASan, UBSan, TSan, and strict warning flags.',
        url: 'https://gcc.gnu.org/',
      },
      {
        name: 'Compiler Explorer (Godbolt)',
        category: 'Analysis',
        description: 'Inspect generated x86/ARM assembly in real time to verify zero-cost abstractions.',
        url: 'https://godbolt.org/',
      },
      {
        name: 'CMake',
        category: 'Build System',
        description: 'Industry-standard cross-platform build system for multi-target C++ projects.',
        url: 'https://cmake.org/',
      },
      {
        name: 'CSES Problem Set',
        category: 'Judge',
        description: '300 gold-standard competitive programming problems from sorting to advanced trees.',
        url: 'https://cses.fi/problemset/',
      },
      {
        name: 'USACO Guide',
        category: 'Curriculum',
        description: 'Structured roadmap with C++ templates from Bronze through Platinum.',
        url: 'https://usaco.guide/',
      },
      {
        name: 'Codeforces',
        category: 'Contests',
        description: 'Weekly rated contests to sharpen speed, accuracy, and C++ problem-solving.',
        url: 'https://codeforces.com/',
      },
    ],
    futureProjectTracks: [
      {
        phase: 'Phase 1',
        title: 'Core Data Structures Library',
        description: 'Implement ring buffers, hash maps, LRU caches, AVL trees, and custom allocators in C++20.',
      },
      {
        phase: 'Phase 2',
        title: 'Compilers & Parsers',
        description: 'Build a tokenizer, recursive-descent AST parser, bytecode VM, and regex engine from scratch.',
      },
      {
        phase: 'Phase 3',
        title: 'Game & Graphics Engines',
        description: 'Create 2D physics sims, particle sandboxes, raytracers, and fixed-timestep SFML/SDL2 games.',
      },
      {
        phase: 'Phase 4',
        title: 'High-Performance Systems',
        description: 'Write HTTP/TCP socket servers, log-structured key-value stores, and lock-free job queues.',
      },
    ],
  },

  backend: {
    topics: [
      {
        id: 'topic-be-1',
        order: 1,
        title: 'HTTP, Node.js Runtime & Async I/O',
        level: 'Beginner',
        duration: '2h 30m',
        summary:
          'Understand how servers handle concurrent requests with the Node.js event loop, HTTP methods, status codes, headers, streams, and modules.',
        keyConcepts: ['HTTP verbs & status codes', 'Event loop & non-blocking I/O', 'Node.js core modules', 'Streams & buffers'],
        video: {
          title: 'Node.js and Express.js Full Course',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_http.asp',
        w3schoolsLabel: 'W3Schools: Node.js HTTP Module',
        extraDocUrl: 'https://nodejs.org/en/docs',
        extraDocLabel: 'Node.js Docs',
        points: 60,
      },
      {
        id: 'topic-be-2',
        order: 2,
        title: 'Express REST APIs, Routing & Middleware',
        level: 'Beginner',
        duration: '3h',
        summary:
          'Build clean versioned REST endpoints with parameterized routes, middleware pipelines, structured error handling, and request validation.',
        keyConcepts: ['REST resource design', 'Middleware chains', 'Centralized error handler', 'Zod schema validation'],
        video: {
          title: 'Node.js and Express.js Full Course (Express Section)',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_intro.asp',
        w3schoolsLabel: 'W3Schools: Node.js Intro & Modules',
        extraDocUrl: 'https://expressjs.com/',
        extraDocLabel: 'Express.js Docs',
        points: 70,
      },
      {
        id: 'topic-be-3',
        order: 3,
        title: 'SQL Fundamentals & Relational Modeling',
        level: 'Intermediate',
        duration: '3h 30m',
        summary:
          'Model normalized database schemas with primary/foreign keys, constraints, JOINs, aggregations, and safe parameterized queries.',
        keyConcepts: ['SELECT / WHERE / GROUP BY', 'INNER / LEFT JOINs', 'Normalization (1NF–3NF)', 'SQL injection prevention'],
        video: {
          title: 'SQL Tutorial — Full Database Course for Beginners',
          videoId: 'HXV3zeQKqGY',
          channel: 'freeCodeCamp / Mike Dane',
          duration: '4h 20m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/sql/sql_join.asp',
        w3schoolsLabel: 'W3Schools: SQL Joins & Queries',
        extraDocUrl: 'https://www.postgresql.org/docs/',
        extraDocLabel: 'PostgreSQL Docs',
        points: 80,
      },
      {
        id: 'topic-be-4',
        order: 4,
        title: 'PostgreSQL Indexing, Transactions & ACID',
        level: 'Advanced',
        duration: '4h',
        summary:
          'Optimize slow queries with B-Tree/GIN indexes and EXPLAIN ANALYZE while guaranteeing data consistency with transactions and row locks.',
        keyConcepts: ['B-Tree & composite indexes', 'EXPLAIN ANALYZE', 'ACID & isolation levels', 'SELECT FOR UPDATE'],
        video: {
          title: 'Learn PostgreSQL Tutorial — Full Course',
          videoId: 'qw--VYLpxG4',
          channel: 'freeCodeCamp',
          duration: '4h 20m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/sql/sql_create_index.asp',
        w3schoolsLabel: 'W3Schools: SQL Indexes',
        extraDocUrl: 'https://www.postgresql.org/docs/current/indexes.html',
        extraDocLabel: 'Postgres Indexing Guide',
        points: 95,
      },
      {
        id: 'topic-be-5',
        order: 5,
        title: 'Authentication, Password Hashing & RBAC',
        level: 'Advanced',
        duration: '3h 30m',
        summary:
          'Protect backend APIs using salted scrypt/argon2 password hashing, HttpOnly SameSite cookies, rotating refresh tokens, and role checks.',
        keyConcepts: ['scrypt / argon2 hashing', 'HttpOnly session cookies', 'JWT rotation & revocation', 'Role-Based Access Control'],
        video: {
          title: 'Node.js & Express APIs (Auth & Security)',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_get_started.asp',
        w3schoolsLabel: 'W3Schools: Node.js Server Setup',
        extraDocUrl: 'https://cheatsheetseries.owasp.org/',
        extraDocLabel: 'OWASP Cheat Sheets',
        points: 95,
      },
      {
        id: 'topic-be-6',
        order: 6,
        title: 'Files, Streaming & Background Job Queues',
        level: 'Intermediate',
        duration: '3h',
        summary:
          'Handle uploads safely, process heavy tasks asynchronously with durable queues, exponential backoff retries, and dead-letter monitoring.',
        keyConcepts: ['File streams & validation', 'Async worker queues', 'Exponential backoff', 'HMAC-signed webhooks'],
        video: {
          title: 'Node.js and Express.js Full Course (Async Patterns)',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_filesystem.asp',
        w3schoolsLabel: 'W3Schools: Node.js File System',
        extraDocUrl: 'https://docs.bullmq.io/',
        extraDocLabel: 'BullMQ Docs',
        points: 85,
      },
      {
        id: 'topic-be-7',
        order: 7,
        title: 'Caching, Rate Limiting & Query Performance',
        level: 'Advanced',
        duration: '3h 30m',
        summary:
          'Scale read-heavy services with Redis cache-aside patterns, TTL invalidation, sliding-window rate limiters, and cursor pagination.',
        keyConcepts: ['Cache-aside & TTLs', 'Redis atomic counters', 'Sliding-window rate limits', 'Cursor pagination'],
        video: {
          title: 'SQL & Database Optimization Course',
          videoId: 'qw--VYLpxG4',
          channel: 'freeCodeCamp',
          duration: '4h 20m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/sql/sql_top.asp',
        w3schoolsLabel: 'W3Schools: SQL Limits & Tuning',
        extraDocUrl: 'https://redis.io/docs/latest/',
        extraDocLabel: 'Redis Docs',
        points: 95,
      },
      {
        id: 'topic-be-8',
        order: 8,
        title: 'Docker, Containers & Production Deployment',
        level: 'Expert',
        duration: '4h',
        summary:
          'Package backend services into multi-stage Docker images, manage secrets via env vars, run health checks, and ship with CI/CD.',
        keyConcepts: ['Dockerfile multi-stage builds', 'Docker Compose (API + DB)', 'Environment config & secrets', 'Health checks & logging'],
        video: {
          title: 'Docker Tutorial for Beginners — Full Course',
          videoId: 'fqMOo95g17Y',
          channel: 'freeCodeCamp',
          duration: '2h 10m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_events.asp',
        w3schoolsLabel: 'W3Schools: Node.js Events & Runtime',
        extraDocUrl: 'https://docs.docker.com/get-started/',
        extraDocLabel: 'Docker Docs',
        points: 110,
      },
    ],
    weeklyPlan: [
      {
        week: 1,
        title: 'Node.js, HTTP & REST API Foundations',
        focus: 'Server lifecycle, Express routing, validation, and structured error handling.',
        dailyTarget: '2–3h · Build 1 CRUD endpoint suite daily',
        goals: [
          'Master HTTP status codes & idempotency rules',
          'Validate every incoming payload with Zod',
          'Return consistent JSON error envelopes',
        ],
        milestone: 'Ship a documented REST Task API with automated tests.',
      },
      {
        week: 2,
        title: 'PostgreSQL & Database Engineering',
        focus: 'Relational schema design, JOINs, indexes, migrations, and ACID transactions.',
        dailyTarget: '3h · SQL drills + schema refactoring',
        goals: [
          'Write parameterized SQL queries with zero string concat',
          'Optimize queries using EXPLAIN ANALYZE',
          'Prevent double-spends with SELECT FOR UPDATE',
        ],
        milestone: 'Complete the Double-Entry Financial Ledger API.',
      },
      {
        week: 3,
        title: 'Security, Auth, Redis & Workers',
        focus: 'Password hashing, sessions, rate limiting, caching, and webhook queues.',
        dailyTarget: '3–4h · Security hardening & async pipelines',
        goals: [
          'Implement rotating refresh tokens & RBAC guards',
          'Build an atomic sliding-window rate limiter',
          'Sign outbound webhooks with HMAC-SHA256',
        ],
        milestone: 'Ship the Multi-Role Auth & Webhook Dispatcher services.',
      },
      {
        week: 4,
        title: 'Docker, Observability & System Design',
        focus: 'Containerization, Compose stacks, structured logging, and cloud deployment.',
        dailyTarget: '4h · Dockerize & load-test services',
        goals: [
          'Containerize Node + Postgres + Redis with Docker Compose',
          'Add /health readiness probes and graceful SIGTERM shutdown',
          'Benchmark API latency under concurrent load',
        ],
        milestone: 'Deploy a full production-ready backend microservice stack.',
      },
    ],
    tools: [
      {
        name: 'PostgreSQL',
        category: 'Database',
        description: 'Open-source relational database powering ACID workloads, JSONB, and full-text search.',
        url: 'https://www.postgresql.org/',
      },
      {
        name: 'Docker Desktop / Engine',
        category: 'Containers',
        description: 'Run isolated reproducible stacks for Node.js, PostgreSQL, and Redis locally.',
        url: 'https://www.docker.com/',
      },
      {
        name: 'Postman / Hoppscotch',
        category: 'API Testing',
        description: 'Inspect HTTP requests, headers, auth cookies, and automated response assertions.',
        url: 'https://hoppscotch.io/',
      },
      {
        name: 'Redis',
        category: 'Cache & Queue',
        description: 'In-memory data store for hot caching, distributed locks, pub/sub, and rate limits.',
        url: 'https://redis.io/',
      },
      {
        name: 'Swagger / OpenAPI',
        category: 'API Docs',
        description: 'Design-first contract specification generating interactive REST documentation.',
        url: 'https://swagger.io/',
      },
      {
        name: 'OWASP Cheat Sheets',
        category: 'Security',
        description: 'Definitive backend hardening checklists for auth, SQLi, SSRF, and API security.',
        url: 'https://cheatsheetseries.owasp.org/',
      },
    ],
    futureProjectTracks: [
      {
        phase: 'Phase 1',
        title: 'Core REST & Auth Microservices',
        description: 'Build multi-tenant APIs, OAuth token relays, passwordless magic-link auth, and RBAC gateways.',
      },
      {
        phase: 'Phase 2',
        title: 'High-Scale Data Pipelines',
        description: 'Design event ingestion endpoints, CDC workers, batch exporters, and time-series rollups.',
      },
      {
        phase: 'Phase 3',
        title: 'Distributed Systems Labs',
        description: 'Implement consistent hashing rings, leader-election leases, and distributed cron schedulers.',
      },
      {
        phase: 'Phase 4',
        title: 'Production Cloud Infrastructure',
        description: 'Build observability stacks with metrics, structured tracing, zero-downtime migrations, and backups.',
      },
    ],
  },

  frontend: {
    topics: [
      {
        id: 'topic-fe-1',
        order: 1,
        title: 'Semantic HTML5 & Document Accessibility',
        level: 'Beginner',
        duration: '2h 30m',
        summary:
          'Structure websites cleanly with semantic landmarks, accessible forms, tables, media elements, and screen-reader friendly heading hierarchy.',
        keyConcepts: ['header / main / section / nav', 'Accessible forms & labels', 'Alt text & landmarks', 'SEO meta tags'],
        video: {
          title: 'HTML Full Tutorial for Beginners',
          videoId: 'kUMe1FH4CHE',
          channel: 'freeCodeCamp / Dave Gray',
          duration: '4h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/html/html5_semantic_elements.asp',
        w3schoolsLabel: 'W3Schools: HTML5 Semantic Elements',
        extraDocUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
        extraDocLabel: 'MDN HTML Guide',
        points: 55,
      },
      {
        id: 'topic-fe-2',
        order: 2,
        title: 'Modern CSS, Flexbox & Grid Layouts',
        level: 'Beginner',
        duration: '3h 30m',
        summary:
          'Build crisp responsive interfaces mastering the box model, custom properties, Flexbox alignment, CSS Grid templates, and fluid typography.',
        keyConcepts: ['Box model & sizing', 'Flexbox alignment', 'CSS Grid areas', 'Custom properties (vars)'],
        video: {
          title: 'CSS Full Course for Beginners',
          videoId: 'OXGznpKZ_sA',
          channel: 'freeCodeCamp / Dave Gray',
          duration: '11h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/css/css3_flexbox.asp',
        w3schoolsLabel: 'W3Schools: CSS Flexbox',
        extraDocUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout',
        extraDocLabel: 'MDN CSS Grid',
        points: 65,
      },
      {
        id: 'topic-fe-3',
        order: 3,
        title: 'Responsive Design, Motion & Contrast',
        level: 'Intermediate',
        duration: '2h 30m',
        summary:
          'Craft layouts that look balanced from 375px phones to ultrawide monitors with safe CSS transitions, focus rings, and prefers-reduced-motion.',
        keyConcepts: ['Media queries & breakpoints', 'clamp() fluid sizing', 'Keyframe micro-interactions', 'prefers-reduced-motion'],
        video: {
          title: 'CSS Full Course (Responsive & Animations)',
          videoId: 'OXGznpKZ_sA',
          channel: 'freeCodeCamp / Dave Gray',
          duration: '11h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/css/css_grid.asp',
        w3schoolsLabel: 'W3Schools: CSS Grid & Responsive',
        extraDocUrl: 'https://web.dev/learn/design',
        extraDocLabel: 'web.dev Design',
        points: 70,
      },
      {
        id: 'topic-fe-4',
        order: 4,
        title: 'JavaScript Fundamentals & DOM Manipulation',
        level: 'Beginner',
        duration: '4h',
        summary:
          'Master ES6+ syntax, arrays, objects, closures, event delegation, and updating the DOM cleanly without fragile spaghetti code.',
        keyConcepts: ['let/const & arrow functions', 'map / filter / reduce', 'Closures & scope', 'DOM events & delegation'],
        video: {
          title: 'Learn JavaScript — Full Course for Beginners',
          videoId: 'PkZVYWIVfdg',
          channel: 'freeCodeCamp',
          duration: '3h 26m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_htmldom.asp',
        w3schoolsLabel: 'W3Schools: JavaScript DOM',
        extraDocUrl: 'https://javascript.info/',
        extraDocLabel: 'javascript.info',
        points: 75,
      },
      {
        id: 'topic-fe-5',
        order: 5,
        title: 'Async JavaScript, Promises & Fetch API',
        level: 'Intermediate',
        duration: '3h',
        summary:
          'Consume REST APIs gracefully using async/await, Promise.all, AbortController cancellation, loading skeletons, and retry error states.',
        keyConcepts: ['Event loop & microtasks', 'Promises & async/await', 'Fetch API & JSON', 'AbortController & errors'],
        video: {
          title: 'JavaScript Full Course (Async & ES6)',
          videoId: 'PkZVYWIVfdg',
          channel: 'freeCodeCamp',
          duration: '3h 26m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_async.asp',
        w3schoolsLabel: 'W3Schools: JS Async / Await',
        extraDocUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API',
        extraDocLabel: 'MDN Fetch API',
        points: 80,
      },
      {
        id: 'topic-fe-6',
        order: 6,
        title: 'TypeScript for Safer UI Engineering',
        level: 'Intermediate',
        duration: '3h 30m',
        summary:
          'Catch UI and API bugs before runtime using discriminated unions, generics, strict null checks, and strongly typed React props.',
        keyConcepts: ['Interfaces & type unions', 'Generics & utility types', 'Strict null checks', 'Typed API responses'],
        video: {
          title: 'Learn TypeScript — Full Tutorial',
          videoId: '30LWjhZzg50',
          channel: 'freeCodeCamp',
          duration: '5h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_strict.asp',
        w3schoolsLabel: 'W3Schools: JS Strict Mode & Typing',
        extraDocUrl: 'https://www.typescriptlang.org/docs/',
        extraDocLabel: 'TypeScript Handbook',
        points: 90,
      },
      {
        id: 'topic-fe-7',
        order: 7,
        title: 'React Components, State & Hooks',
        level: 'Advanced',
        duration: '5h',
        summary:
          'Architect reusable component trees powered by useState, useEffect, useMemo, custom hooks, lifted state, and clean unidirectional data flow.',
        keyConcepts: ['JSX & composition', 'useState & useEffect', 'Custom hooks', 'Derived state vs effects'],
        video: {
          title: 'React Course — Beginner’s Tutorial',
          videoId: 'bMknfKXIFA8',
          channel: 'freeCodeCamp',
          duration: '12h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/react/react_hooks.asp',
        w3schoolsLabel: 'W3Schools: React Hooks',
        extraDocUrl: 'https://react.dev/learn',
        extraDocLabel: 'react.dev Official',
        points: 100,
      },
      {
        id: 'topic-fe-8',
        order: 8,
        title: 'State Architecture, Routing & Core Web Vitals',
        level: 'Expert',
        duration: '4h',
        summary:
          'Scale complex web apps with Context/reducers, client routing, lazy code-splitting, caching, and Lighthouse performance optimization.',
        keyConcepts: ['useReducer & Context API', 'Client-side routing', 'Code-splitting & lazy loading', 'LCP, CLS & INP tuning'],
        video: {
          title: 'React Hooks, Context & State Deep Dive',
          videoId: '4pO-rboBwHU',
          channel: 'freeCodeCamp',
          duration: '4h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/react/react_usecontext.asp',
        w3schoolsLabel: 'W3Schools: React Context',
        extraDocUrl: 'https://web.dev/explore/fast',
        extraDocLabel: 'web.dev Performance',
        points: 105,
      },
    ],
    weeklyPlan: [
      {
        week: 1,
        title: 'HTML5, CSS Layout & Responsive UI',
        focus: 'Semantic markup, Flexbox, CSS Grid, dark themes, and mobile-first layouts.',
        dailyTarget: '2–3h · Recreate 1 responsive section daily',
        goals: [
          'Use clean semantic landmarks without div-soup',
          'Build fluid 375px–1440px grids using Grid & Flexbox',
          'Pass WCAG AA contrast checks on all text',
        ],
        milestone: 'Ship the SaaS Landing Page & Portfolio websites.',
      },
      {
        week: 2,
        title: 'Modern JavaScript & Browser APIs',
        focus: 'ES6+, DOM events, async/await, Fetch API, and localStorage persistence.',
        dailyTarget: '3h · Interactive labs + API fetching',
        goals: [
          'Build debounced search with AbortController',
          'Eliminate unhandled promise rejections',
          'Handle empty, loading, and error states gracefully',
        ],
        milestone: 'Build the Weather & Air Quality Command Web App.',
      },
      {
        week: 3,
        title: 'TypeScript & React Architecture',
        focus: 'Component composition, custom hooks, strict types, and accessible primitives.',
        dailyTarget: '3–4h · Reusable typed components',
        goals: [
          'Build Modal, Tabs, Toast & Dropdown with ARIA roles',
          'Avoid redundant effects by deriving state cleanly',
          'Extract reusable logic into typed custom hooks',
        ],
        milestone: 'Publish an Accessible React Component Library.',
      },
      {
        week: 4,
        title: 'Performance, Testing & Portfolio Polish',
        focus: 'Core Web Vitals, code-splitting, animations, and offline-first web apps.',
        dailyTarget: '4h · Optimize Lighthouse to 95+',
        goals: [
          'Wrap animations inside prefers-reduced-motion',
          'Split heavy views cleanly and optimize images',
          'Add keyboard shortcuts & Command Palette UX',
        ],
        milestone: 'Ship the Markdown Notes & Knowledge Graph Web App.',
      },
    ],
    tools: [
      {
        name: 'Chrome DevTools',
        category: 'Debugging',
        description: 'Inspect DOM layout shifts, CSS Grid overlays, network waterfalls, and memory.',
        url: 'https://developer.chrome.com/docs/devtools/',
      },
      {
        name: 'Lighthouse / PageSpeed',
        category: 'Performance',
        description: 'Audit LCP, CLS, accessibility contrast, SEO metadata, and JS bundle weight.',
        url: 'https://developer.chrome.com/docs/lighthouse/',
      },
      {
        name: 'MDN Web Docs',
        category: 'Reference',
        description: 'Authoritative compatibility tables and deep guides for HTML, CSS, and Web APIs.',
        url: 'https://developer.mozilla.org/',
      },
      {
        name: 'Figma',
        category: 'Design',
        description: 'Translate spacing tokens, typographic scales, and prototypes into clean code.',
        url: 'https://www.figma.com/',
      },
      {
        name: 'Tailwind CSS',
        category: 'Styling',
        description: 'Utility-first styling system enabling rapid, consistent responsive design tokens.',
        url: 'https://tailwindcss.com/docs',
      },
      {
        name: 'react.dev',
        category: 'Docs',
        description: 'Modern hooks-first interactive React documentation and architecture mental models.',
        url: 'https://react.dev/',
      },
    ],
    futureProjectTracks: [
      {
        phase: 'Phase 1',
        title: 'High-Converting Websites',
        description: 'Build editorial landing pages, agency sites, docs hubs, and SEO-tuned product launches.',
      },
      {
        phase: 'Phase 2',
        title: 'Interactive Web Apps',
        description: 'Ship budgeting apps, habit trackers, recipe planners, and live API dashboards.',
      },
      {
        phase: 'Phase 3',
        title: 'Design Systems & UI Kits',
        description: 'Author themeable accessible React component libraries with full keyboard support.',
      },
      {
        phase: 'Phase 4',
        title: 'Offline-First PWAs & Canvas',
        description: 'Create IndexedDB note wikis, whiteboards, audio visualizers, and browser editors.',
      },
    ],
  },

  fullstack: {
    topics: [
      {
        id: 'topic-fs-1',
        order: 1,
        title: 'Full-Stack Web Architecture & HTTP',
        level: 'Beginner',
        duration: '2h 30m',
        summary:
          'Connect browser rendering, DNS, HTTP request/response lifecycles, API gateways, databases, and deployment topologies into one mental model.',
        keyConcepts: ['Client-server lifecycle', 'HTML5 + semantic structure', 'HTTP verbs & CORS', 'REST vs WebSockets'],
        video: {
          title: 'HTML & Web Structure Full Tutorial',
          videoId: 'kUMe1FH4CHE',
          channel: 'freeCodeCamp / Dave Gray',
          duration: '4h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/html/default.asp',
        w3schoolsLabel: 'W3Schools: HTML & Web Foundations',
        extraDocUrl: 'https://roadmap.sh/full-stack',
        extraDocLabel: 'roadmap.sh/full-stack',
        points: 60,
      },
      {
        id: 'topic-fs-2',
        order: 2,
        title: 'Interactive React UI & State Management',
        level: 'Intermediate',
        duration: '4h 30m',
        summary:
          'Build fast frontend views communicating cleanly with backend endpoints using optimistic updates, forms, error boundaries, and custom hooks.',
        keyConcepts: ['React components & hooks', 'Forms & client validation', 'Optimistic UI updates', 'Loading & error states'],
        video: {
          title: 'React Course — Beginner’s Tutorial',
          videoId: 'bMknfKXIFA8',
          channel: 'freeCodeCamp',
          duration: '12h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/react/react_hooks.asp',
        w3schoolsLabel: 'W3Schools: React Hooks & State',
        extraDocUrl: 'https://react.dev/learn',
        extraDocLabel: 'react.dev Official',
        points: 85,
      },
      {
        id: 'topic-fs-3',
        order: 3,
        title: 'TypeScript Shared Contracts (Client ↔ Server)',
        level: 'Intermediate',
        duration: '3h 30m',
        summary:
          'Eliminate drift between frontend and backend by sharing strict DTO types, validation schemas, and typed API client wrappers.',
        keyConcepts: ['Shared API DTO types', 'Runtime schema validation', 'Discriminated unions', 'End-to-end type safety'],
        video: {
          title: 'Learn TypeScript — Full Tutorial',
          videoId: '30LWjhZzg50',
          channel: 'freeCodeCamp',
          duration: '5h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_async.asp',
        w3schoolsLabel: 'W3Schools: JS Async & API Calls',
        extraDocUrl: 'https://www.typescriptlang.org/docs/',
        extraDocLabel: 'TypeScript Handbook',
        points: 85,
      },
      {
        id: 'topic-fs-4',
        order: 4,
        title: 'Node.js & Express API Engineering',
        level: 'Intermediate',
        duration: '4h',
        summary:
          'Write clean backend route modules, auth middleware, structured error responses, rate limits, and server-side proxies keeping keys private.',
        keyConcepts: ['Express routers & middleware', 'Server-side API proxies', 'Input validation (Zod)', 'Structured error responses'],
        video: {
          title: 'Node.js and Express.js Full Course',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/nodejs/nodejs_http.asp',
        w3schoolsLabel: 'W3Schools: Node.js Server & HTTP',
        extraDocUrl: 'https://fullstackopen.com/en/',
        extraDocLabel: 'Full Stack Open',
        points: 90,
      },
      {
        id: 'topic-fs-5',
        order: 5,
        title: 'SQL & PostgreSQL Data Modeling',
        level: 'Advanced',
        duration: '4h',
        summary:
          'Design normalized multi-tenant database schemas, migrations, indexes, transactions, and analytical aggregations powering full-stack apps.',
        keyConcepts: ['Tables & foreign keys', 'SQL JOINs & GROUP BY', 'Indexes & migrations', 'Multi-tenant isolation'],
        video: {
          title: 'Learn PostgreSQL Tutorial — Full Course',
          videoId: 'qw--VYLpxG4',
          channel: 'freeCodeCamp',
          duration: '4h 20m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/sql/sql_join.asp',
        w3schoolsLabel: 'W3Schools: SQL Joins & Modeling',
        extraDocUrl: 'https://www.postgresql.org/docs/',
        extraDocLabel: 'PostgreSQL Docs',
        points: 95,
      },
      {
        id: 'topic-fs-6',
        order: 6,
        title: 'Auth, RBAC, Cookies & Web Security',
        level: 'Advanced',
        duration: '3h 30m',
        summary:
          'Ship hardened login flows using OAuth, salted password hashing, HttpOnly SameSite cookies, CSRF defense, and role-based permissions.',
        keyConcepts: ['OAuth 2.0 & Google Sign-In', 'HttpOnly session cookies', 'XSS & CSRF prevention', 'Server-side RBAC checks'],
        video: {
          title: 'Node.js & Express APIs (Security & Auth)',
          videoId: 'Oe421EPjeBE',
          channel: 'freeCodeCamp',
          duration: '8h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_cookies.asp',
        w3schoolsLabel: 'W3Schools: Browser Cookies & Auth',
        extraDocUrl: 'https://owasp.org/www-project-top-ten/',
        extraDocLabel: 'OWASP Top 10',
        points: 100,
      },
      {
        id: 'topic-fs-7',
        order: 7,
        title: 'Real-Time Multiplayer & WebSockets',
        level: 'Advanced',
        duration: '4h',
        summary:
          'Power collaborative apps and multiplayer browser games with server-authoritative state, room broadcasting, presence, and reconnection.',
        keyConcepts: ['WebSocket lifecycle', 'Server-authoritative timers', 'Room state sync', 'Presence & reconnection'],
        video: {
          title: 'React Context, Hooks & Real-Time State',
          videoId: '4pO-rboBwHU',
          channel: 'freeCodeCamp',
          duration: '4h course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/js/js_json_intro.asp',
        w3schoolsLabel: 'W3Schools: JSON & Data Sync',
        extraDocUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
        extraDocLabel: 'MDN WebSockets',
        points: 105,
      },
      {
        id: 'topic-fs-8',
        order: 8,
        title: 'Docker, CI/CD & Production Shipping',
        level: 'Expert',
        duration: '4h',
        summary:
          'Automate tests, builds, migrations, environment secrets, and containerized deployments across staging and production.',
        keyConcepts: ['Multi-stage Dockerfiles', 'CI build & lint gates', 'Env vars & secret hygiene', 'Zero-downtime deploys'],
        video: {
          title: 'Docker Tutorial for Beginners — Full Course',
          videoId: 'fqMOo95g17Y',
          channel: 'freeCodeCamp',
          duration: '2h 10m course',
        },
        w3schoolsUrl: 'https://www.w3schools.com/sql/sql_check.asp',
        w3schoolsLabel: 'W3Schools: Data Integrity & Checks',
        extraDocUrl: 'https://docs.docker.com/',
        extraDocLabel: 'Docker Docs',
        points: 110,
      },
    ],
    weeklyPlan: [
      {
        week: 1,
        title: 'UI, React & Shared TypeScript',
        focus: 'Responsive React frontends paired with strict shared API types.',
        dailyTarget: '3h · 1 interactive view + clean TS models',
        goals: [
          'Separate API adapters from UI components',
          'Handle loading, error, and empty states cleanly',
          'Design accessible responsive layouts',
        ],
        milestone: 'Build the frontend shell for the Kanban Sprint Board.',
      },
      {
        week: 2,
        title: 'Node.js APIs & PostgreSQL',
        focus: 'RESTful servers, schema modeling, migrations, and secure queries.',
        dailyTarget: '3–4h · Wire full CRUD + SQL aggregations',
        goals: [
          'Keep private keys strictly in server process.env',
          'Normalize relational tables with foreign keys',
          'Enforce server-side validation on every mutation',
        ],
        milestone: 'Ship the SaaS Analytics & Invoice Portal.',
      },
      {
        week: 3,
        title: 'Real-Time Multiplayer Games & Auth',
        focus: 'WebSockets, presence, server-authoritative game state, and RBAC auth.',
        dailyTarget: '4h · Live multi-tab browser testing',
        goals: [
          'Broadcast room events without trusting client scores',
          'Implement HttpOnly session auth and role checks',
          'Recover cleanly from dropped connections',
        ],
        milestone: 'Ship the Multiplayer Arena Quiz & Chess Platform.',
      },
      {
        week: 4,
        title: 'Docker, Testing & Live Launch',
        focus: 'Containers, automated lint/build checks, and end-to-end deployment.',
        dailyTarget: '4h · Production deploy & observability',
        goals: [
          'Run frontend + API + DB together via Docker Compose',
          'Configure health endpoints and structured error logs',
          'Publish live portfolio links with README architecture diagrams',
        ],
        milestone: 'Launch your Real-Time Code Collaboration Pad.',
      },
    ],
    tools: [
      {
        name: 'GitHub Actions',
        category: 'CI/CD',
        description: 'Run automated type checks, tests, builds, and container deploys on every push.',
        url: 'https://github.com/features/actions',
      },
      {
        name: 'Docker',
        category: 'Containers',
        description: 'Package frontend, API, and Postgres identically across dev and production.',
        url: 'https://www.docker.com/',
      },
      {
        name: 'Supabase / PostgreSQL',
        category: 'Database',
        description: 'Managed relational storage, row-level security, and real-time subscriptions.',
        url: 'https://supabase.com/docs',
      },
      {
        name: 'Vercel / Render',
        category: 'Hosting',
        description: 'Zero-config preview deployments and scalable full-stack web services.',
        url: 'https://vercel.com/docs',
      },
      {
        name: 'The Odin Project',
        category: 'Course',
        description: 'Deep project-driven full-stack JavaScript path with real git workflows.',
        url: 'https://www.theodinproject.com/',
      },
      {
        name: 'Full Stack Open',
        category: 'Course',
        description: 'University of Helsinki course spanning React, Node, TypeScript, and Docker.',
        url: 'https://fullstackopen.com/en/',
      },
    ],
    futureProjectTracks: [
      {
        phase: 'Phase 1',
        title: 'Full-Stack Productivity SaaS',
        description: 'Ship Linear-style Kanban boards, note wikis, team chat, and invoice analytics portals.',
      },
      {
        phase: 'Phase 2',
        title: 'Multiplayer Browser Games',
        description: 'Build live trivia arenas, turn-based chess/checkers, and cooperative drawing rooms.',
      },
      {
        phase: 'Phase 3',
        title: 'Marketplace & Booking Platforms',
        description: 'Engineer search, role dashboards, availability calendars, reviews, and audit logs.',
      },
      {
        phase: 'Phase 4',
        title: 'Developer Tools & Live Sandboxes',
        description: 'Create collaborative code pads, API monitors, uptime status pages, and CI viewers.',
      },
    ],
  },
};
