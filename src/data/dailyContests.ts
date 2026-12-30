import type { ContestRecord, QuizQuestion, RoadmapPathId } from '../types/app';
import { getTodayKey } from '../utils/storage';

export type ContestDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ContestQuestion extends QuizQuestion {
  difficulty: ContestDifficulty;
  points: number;
  codeSnippet?: string;
  topicTag?: string;
  hint: string;
}

export interface DailyContest {
  id: string;
  dateKey: string;
  roundNumber: number;
  pathId: RoadmapPathId;
  title: string;
  subtitle: string;
  durationMinutes: number;
  totalPoints: number;
  questions: ContestQuestion[]; // Always exactly 5 questions
}

export interface ContestStats {
  completedCount: number;
  averageScore: number;
  bestScore: number;
  totalQuestionsSolved: number;
  estimatedRating: number;
  perfectRounds: number;
}

const CONTEST_EPOCH_MS = Date.UTC(2026, 0, 1);

const CONTEST_BANKS: Record<RoadmapPathId, ContestQuestion[]> = {
  cpp: [
    {
      id: 'cpp-q1',
      concept: 'Fast I/O & Output Buffering',
      topicTag: 'implementation',
      difficulty: 'Easy',
      points: 100,
      question:
        'You need to print 200,000 integers in C++ within a 1-second time limit. Which choice prevents unnecessary stream flushing overhead?',
      codeSnippet: `ios::sync_with_stdio(false);\ncin.tie(nullptr);\nfor (int x : ans) {\n  // print x\n}`,
      options: [
        'Use cout << x << endl; on every iteration',
        'Use cout << x << \'\\n\'; instead of endl',
        'Call cout.flush(); after every 10 elements',
        'Disable optimizations with #pragma GCC optimize("O0")',
      ],
      correctIndex: 1,
      hint: 'Compare what endl does beyond outputting a newline character.',
      explanation:
        'std::endl writes a newline AND forces a buffer flush every time, which causes massive slowdowns inside large loops. Writing \'\\n\' lets output stay buffered.',
    },
    {
      id: 'cpp-q2',
      concept: 'Integer Overflow Guard',
      topicTag: 'math',
      difficulty: 'Easy',
      points: 100,
      question:
        'Given two int variables a = 100000 and b = 100000, what happens in C++ when you write long long prod = a * b;?',
      codeSnippet: `int a = 100000, b = 100000;\nlong long prod = a * b;`,
      options: [
        'prod safely becomes 10,000,000,000 because the target is long long',
        'The multiplication overflows in 32-bit int before converting to long long',
        'The compiler rejects the line as a syntax error',
        'prod is automatically clamped to INT_MAX',
      ],
      correctIndex: 1,
      hint: 'C++ evaluates the right-hand expression using the types of its operands first.',
      explanation:
        'a * b is evaluated as 32-bit signed int first, overflowing past ~2.14e9 (undefined behavior). Fix it with 1LL * a * b or static_cast<long long>(a) * b.',
    },
    {
      id: 'cpp-q3',
      concept: 'Binary Search Midpoint',
      topicTag: 'binary search',
      difficulty: 'Easy',
      points: 100,
      question:
        'Which midpoint formula avoids signed integer overflow when low and high are both close to INT_MAX?',
      options: [
        'int mid = (low + high) / 2;',
        'int mid = low + (high - low) / 2;',
        'int mid = (high + low) >> 1;',
        'int mid = (low * high) / 2;',
      ],
      correctIndex: 1,
      hint: 'Subtracting two large non-negative integers is safe when high >= low.',
      explanation:
        'Computing (low + high) first can overflow 32-bit signed int. Using low + (high - low) / 2 keeps every intermediate value within bounds.',
    },
    {
      id: 'cpp-q4',
      concept: 'Interval Scheduling Greedy',
      topicTag: 'greedy',
      difficulty: 'Medium',
      points: 150,
      question:
        'To select the maximum number of non-overlapping intervals [l, r], which greedy sorting key is provably optimal?',
      options: [
        'Sort by start time l ascending',
        'Sort by interval length (r - l) ascending',
        'Sort by end time r ascending',
        'Sort by midpoint (l + r) / 2 ascending',
      ],
      correctIndex: 2,
      hint: 'Picking the activity that finishes earliest leaves the most room for remaining activities.',
      explanation:
        'By an exchange argument, finishing as early as possible always leaves a superset of future available time compared to any other choice.',
    },
    {
      id: 'cpp-q5',
      concept: 'Modular Remainder of Negative Numbers',
      topicTag: 'math',
      difficulty: 'Medium',
      points: 150,
      question:
        'If x = -3 and MOD = 10, what does ((x % MOD) + MOD) % MOD evaluate to in C++?',
      codeSnippet: `long long x = -3, MOD = 10;\nlong long r = ((x % MOD) + MOD) % MOD;`,
      options: ['-3', '3', '7', '13'],
      correctIndex: 2,
      hint: 'In C++, (-3) % 10 evaluates to -3 before adding MOD.',
      explanation:
        'C++ keeps the sign of the dividend for %. Adding MOD shifts -3 to 7, and the outer % MOD keeps already non-negative values inside [0, MOD - 1].',
    },
    {
      id: 'cpp-q6',
      concept: 'Two Pointers Complexity',
      topicTag: 'two pointers',
      difficulty: 'Medium',
      points: 150,
      question:
        'You have a sorted array of N = 2e5 positive integers and want the longest contiguous subarray with sum <= K. What is the optimal time complexity using two pointers?',
      options: ['O(N^2)', 'O(N log N)', 'O(N)', 'O(log N)'],
      correctIndex: 2,
      hint: 'Count how many times each pointer (left and right) can move forward.',
      explanation:
        'Because all values are positive, expanding right increases the sum and advancing left decreases it. Each pointer moves at most N times, giving O(N) total time.',
    },
    {
      id: 'cpp-q7',
      concept: 'STL lower_bound Semantics',
      topicTag: 'binary search',
      difficulty: 'Medium',
      points: 150,
      question:
        'For a sorted vector v = {2, 4, 4, 7, 9}, what index does lower_bound(v.begin(), v.end(), 4) - v.begin() return?',
      codeSnippet: `vector<int> v = {2, 4, 4, 7, 9};\nauto idx = lower_bound(v.begin(), v.end(), 4) - v.begin();`,
      options: ['0', '1', '2', '3'],
      correctIndex: 1,
      hint: 'lower_bound finds the FIRST position where the element is >= target.',
      explanation:
        'lower_bound returns an iterator to the first element not less than 4, which is at index 1. (upper_bound would return index 3.)',
    },
    {
      id: 'cpp-q8',
      concept: 'Bitmask Power-of-Two Check',
      topicTag: 'bitmasks',
      difficulty: 'Medium',
      points: 200,
      question:
        'For a positive integer x > 0, which expression evaluates to true if and only if x is a power of two?',
      options: [
        '(x & (x + 1)) == 0',
        '(x & (x - 1)) == 0',
        '(x | (x - 1)) == x',
        '(x ^ (x - 1)) == 0',
      ],
      correctIndex: 1,
      hint: 'A power of two has exactly one set bit in binary.',
      explanation:
        'Subtracting 1 clears the lowest set bit and flips all trailing zeros to 1. If x had only one set bit, x & (x - 1) becomes exactly 0.',
    },
    {
      id: 'cpp-q9',
      concept: '0/1 Knapsack Iteration Order',
      topicTag: 'dp',
      difficulty: 'Hard',
      points: 250,
      question:
        'In a 1D space-optimized 0/1 Knapsack DP (each item used at most once), why must the capacity loop iterate backwards from W down to weight[i]?',
      codeSnippet: `for (int i = 0; i < n; i++)\n  for (int w = W; w >= weight[i]; w--)\n    dp[w] = max(dp[w], dp[w - weight[i]] + val[i]);`,
      options: [
        'Backward loops execute faster on CPU branch predictors',
        'So dp[w - weight[i]] still holds the state from the previous item row',
        'To turn 0/1 Knapsack into Unbounded Knapsack',
        'To avoid array out-of-bounds reads on w = 0',
      ],
      correctIndex: 1,
      hint: 'Think about what happens if you overwrite smaller capacities before reading them.',
      explanation:
        'Iterating forward lets the same item contribute multiple times (unbounded knapsack). Iterating downward guarantees we only read values untouched by the current item i.',
    },
    {
      id: 'cpp-q10',
      concept: 'Disjoint Set Union Optimization',
      topicTag: 'dsu',
      difficulty: 'Hard',
      points: 250,
      question:
        'Combining path compression and union by size/rank gives what amortized time per DSU operation across M operations on N nodes?',
      options: ['O(log N)', 'O(sqrt(N))', 'O(alpha(N)) — effectively constant', 'O(N log N)'],
      correctIndex: 2,
      hint: 'It grows far slower than even log*(N) for all practical input sizes.',
      explanation:
        'Path compression plus union by rank/size achieves amortized O(alpha(N)) time, where alpha is the inverse Ackermann function (<= 4 for any realistic N).',
    },
    {
      id: 'cpp-q11',
      concept: 'Dijkstra Constraint',
      topicTag: 'shortest paths',
      difficulty: 'Hard',
      points: 300,
      question:
        'Why can standard Dijkstra\'s algorithm produce the wrong shortest path on a graph containing negative edge weights?',
      options: [
        'The priority_queue cannot store negative numbers',
        'It assumes once a node is settled with minimal distance, no later path can improve it',
        'Adjacency lists drop negative edges automatically',
        'It only works on directed acyclic graphs (DAGs)',
      ],
      correctIndex: 1,
      hint: 'A longer path earlier might later pass through a strongly negative edge.',
      explanation:
        'Dijkstra greedily finalizes the closest unsettled vertex assuming future edges can only add >= 0 cost. Negative edges violate that invariant — use Bellman-Ford or SPFA instead.',
    },
    {
      id: 'cpp-q12',
      concept: 'Tree Diameter Two-BFS Method',
      topicTag: 'trees',
      difficulty: 'Hard',
      points: 300,
      question:
        'You want the diameter (longest path) of an unweighted tree with N = 1e5 nodes in O(N) time. What does the classic two-BFS/DFS algorithm do?',
      options: [
        'Runs BFS from every leaf node and takes the maximum',
        'Finds the farthest node u from any start node, then finds the farthest node v from u',
        'Sorts node degrees and sums the top two',
        'Runs Floyd-Warshall across all node pairs',
      ],
      correctIndex: 1,
      hint: 'Any node farthest from an arbitrary root must be an endpoint of a diameter.',
      explanation:
        'In any tree with non-negative edge weights, the farthest vertex u from an arbitrary node x is guaranteed to be one endpoint of a diameter. A second BFS/DFS from u yields the true diameter length.',
    },
  ],
  backend: [
    {
      id: 'be-q1',
      concept: 'HTTP Idempotency',
      difficulty: 'Easy',
      points: 100,
      question:
        'Which HTTP method is NOT idempotent by specification and can create duplicate records if retried blindly on timeout?',
      options: ['GET', 'PUT', 'DELETE', 'POST'],
      correctIndex: 3,
      hint: 'Which method appends a new resource without a client-supplied resource ID?',
      explanation:
        'GET, PUT, and DELETE are defined as idempotent when repeated with identical input. POST creates a new resource each time unless guarded by an Idempotency-Key header.',
    },
    {
      id: 'be-q2',
      concept: 'HTTP Status Codes',
      difficulty: 'Easy',
      points: 100,
      question:
        'An authenticated user tries to delete another user\'s private project. Which HTTP status code is the most accurate response?',
      options: ['401 Unauthorized', '403 Forbidden', '404 Bad Request', '429 Too Many Requests'],
      correctIndex: 1,
      hint: 'The server knows who the user is, but their permissions do not allow the action.',
      explanation:
        '401 means authentication is missing or invalid. 403 Forbidden means identity is verified, yet access to this resource is denied.',
    },
    {
      id: 'be-q3',
      concept: 'Parameterized SQL Queries',
      difficulty: 'Easy',
      points: 100,
      question:
        'Why do parameterized queries (prepared statements) neutralize SQL injection attacks?',
      codeSnippet: `SELECT id, email FROM users WHERE email = $1;`,
      options: [
        'They automatically strip spaces and quotes from user input',
        'The database parses SQL syntax separately from bound parameter data',
        'They encrypt all query results over TLS',
        'They prevent concurrent table writes',
      ],
      correctIndex: 1,
      hint: 'Data values never alter the query\'s abstract syntax tree.',
      explanation:
        'With prepared statements, the SQL structure is compiled first and parameters are transmitted purely as typed values, so attacker input can never become executable SQL syntax.',
    },
    {
      id: 'be-q4',
      concept: 'Database Indexing Trade-offs',
      difficulty: 'Medium',
      points: 150,
      question:
        'Adding a B-tree index on users(email) makes lookups by email much faster, but what is the main downside?',
      options: [
        'Reads become O(N) instead of O(log N)',
        'Slightly slower INSERT/UPDATE/DELETE operations and extra disk space',
        'Unique constraints stop working on indexed columns',
        'Transactions lose ACID isolation',
      ],
      correctIndex: 1,
      hint: 'Every write has to keep an additional balanced tree structure up to date.',
      explanation:
        'Indexes dramatically accelerate reads, but every row write/update/delete must also maintain the index tree and consumes extra storage and cache memory.',
    },
    {
      id: 'be-q5',
      concept: 'Composite Index Column Order',
      difficulty: 'Medium',
      points: 150,
      question:
        'You create a composite B-tree index on orders(user_id, created_at). Which query benefits MOST directly from this index?',
      options: [
        'WHERE created_at > \'2026-01-01\'',
        'WHERE user_id = 42 ORDER BY created_at DESC',
        'WHERE status = \'paid\'',
        'WHERE total > 500 AND status = \'paid\'',
      ],
      correctIndex: 1,
      hint: 'Think about the leftmost prefix rule of B-tree indexes.',
      explanation:
        'A composite B-tree sorts first by user_id and then by created_at within each user_id, so filtering by user_id and ordering by created_at scans straight through the index.',
    },
    {
      id: 'be-q6',
      concept: 'N+1 Query Problem',
      difficulty: 'Medium',
      points: 150,
      question:
        'Your endpoint fetches 50 blog posts in 1 query, then loops over each post to run SELECT * FROM users WHERE id = post.author_id. What is this issue and best fix?',
      options: [
        'Deadlock — fix by disabling foreign keys',
        'N+1 query problem — fix with a JOIN, IN (...) batch query, or DataLoader',
        'Cache stampede — fix by lengthening JWT expiry',
        'Race condition — fix with a global mutex',
      ],
      correctIndex: 1,
      hint: 'Count how many database round trips happen for 50 posts (1 + 50 = 51).',
      explanation:
        'The N+1 anti-pattern explodes database round trips as page size grows. Fetch related records together via JOIN or a single batched WHERE id IN (...) query.',
    },
    {
      id: 'be-q7',
      concept: 'Password Hashing',
      difficulty: 'Medium',
      points: 150,
      question:
        'Which algorithm is specifically designed for securely hashing user passwords in production databases?',
      options: ['SHA-256 without salt', 'MD5 with random prefix', 'Argon2id or bcrypt with per-user salt', 'Base64 encoding'],
      correctIndex: 2,
      hint: 'Password hashers should be intentionally slow and memory-hard.',
      explanation:
        'Fast general-purpose hashes like SHA-256 or MD5 let attackers brute-force billions of guesses per second. Argon2id and bcrypt add work factors, memory hardness, and unique salts.',
    },
    {
      id: 'be-q8',
      concept: 'Token Bucket Rate Limiting',
      difficulty: 'Medium',
      points: 200,
      question:
        'Compared to a fixed-window counter, why do API gateways often prefer the Token Bucket algorithm for rate limiting?',
      options: [
        'It allows short legitimate traffic bursts while enforcing a steady average refill rate',
        'It never requires storing per-client state anywhere',
        'It completely eliminates DDoS bandwidth at the DNS layer',
        'It guarantees zero HTTP 429 responses',
      ],
      correctIndex: 0,
      hint: 'Fixed windows suffer from double-traffic spikes right across window boundaries.',
      explanation:
        'Token Bucket refills tokens smoothly over time up to a burst capacity, preventing the harsh boundary spikes seen in fixed-window counters while remaining responsive for normal bursts.',
    },
    {
      id: 'be-q9',
      concept: 'ACID Isolation & Double Spending',
      difficulty: 'Hard',
      points: 250,
      question:
        'Two concurrent withdrawal requests read balance = $100 simultaneously and both succeed, leaving balance = -$100. Which SQL pattern prevents this race condition?',
      codeSnippet: `UPDATE accounts\nSET balance = balance - $1\nWHERE id = $2 AND balance >= $1;`,
      options: [
        'Atomic conditional UPDATE inside a transaction (checking affected row count) or SELECT ... FOR UPDATE',
        'Reading balance in Node.js twice with a 10ms sleep between reads',
        'Using HTTP GET instead of POST for withdrawals',
        'Storing the balance in a JavaScript global variable',
      ],
      correctIndex: 0,
      hint: 'Check and decrement must happen atomically under the database row lock.',
      explanation:
        'Checking the balance in application memory creates a check-then-act race. Performing the guard atomically inside UPDATE ... WHERE balance >= $1 or acquiring a row lock with FOR UPDATE guarantees consistency.',
    },
    {
      id: 'be-q10',
      concept: 'Cursor vs Offset Pagination',
      difficulty: 'Hard',
      points: 250,
      question:
        'Why does keyset/cursor pagination outperform OFFSET 100000 LIMIT 20 on large, frequently updated tables?',
      options: [
        'OFFSET still scans and discards 100,000 rows and can skip/duplicate rows on concurrent inserts',
        'OFFSET requires disabling all table indexes',
        'Cursor pagination returns unlimited rows in one response',
        'PostgreSQL does not support LIMIT with ORDER BY',
      ],
      correctIndex: 0,
      hint: 'Think about how the database reaches row #100,001 when new rows keep arriving.',
      explanation:
        'Large OFFSETs force the engine to walk and discard skipped rows, and insertions shift page boundaries. Keyset pagination (WHERE created_at < cursor) jumps directly via index in O(log N) time.',
    },
    {
      id: 'be-q11',
      concept: 'Cache Stampede Mitigation',
      difficulty: 'Hard',
      points: 300,
      question:
        'A hot Redis key expires while 1,000 requests/sec hit your API, causing all 1,000 requests to query PostgreSQL at once. Which technique prevents this cache stampede?',
      options: [
        'Singleflight / request coalescing lock or probabilistic early expiration',
        'Setting Redis TTL to 1 millisecond',
        'Disabling database connection pooling',
        'Returning 500 errors for the first 5 minutes',
      ],
      correctIndex: 0,
      hint: 'Only one request should recompute the missing value while others wait or serve stale.',
      explanation:
        'Request coalescing (singleflight) or distributed locking ensures only one worker hits the database on a miss while concurrent callers share the refreshed result or briefly serve stale data.',
    },
    {
      id: 'be-q12',
      concept: 'Transactional Outbox Pattern',
      difficulty: 'Hard',
      points: 300,
      question:
        'An API saves an order to PostgreSQL and then publishes an event to Kafka. If the server crashes between the two calls, what pattern guarantees reliable delivery?',
      options: [
        'Save both the order and an outbox event row in the same DB transaction, then relay asynchronously',
        'Publish to Kafka before validating the request payload',
        'Ignore Kafka errors so HTTP responses stay fast',
        'Wrap the HTTP request in setTimeout(..., 5000)',
      ],
      correctIndex: 0,
      hint: 'PostgreSQL and Kafka cannot easily share one atomic commit without extra coordination.',
      explanation:
        'The Transactional Outbox pattern writes the domain row and an event record atomically inside one database transaction. A background relay publishes pending outbox rows to Kafka with idempotent consumers.',
    },
  ],
  frontend: [
    {
      id: 'fe-q1',
      concept: 'Semantic HTML & Accessibility',
      difficulty: 'Easy',
      points: 100,
      question:
        'Which HTML element should you use for an interactive action that opens a modal or submits a filter on the current page?',
      options: [
        '<div onClick={open}>Open</div>',
        '<button type="button" onClick={open}>Open</button>',
        '<a href="#" onClick={open}>Open</a>',
        '<span role="text" onClick={open}>Open</span>',
      ],
      correctIndex: 1,
      hint: 'Consider built-in keyboard navigation (Enter/Space) and screen reader roles.',
      explanation:
        'A native <button type="button"> provides focus management, Enter/Space activation, disabled states, and proper ARIA semantics automatically with zero hacks.',
    },
    {
      id: 'fe-q2',
      concept: 'React List Keys',
      difficulty: 'Easy',
      points: 100,
      question:
        'Why should you avoid using the array index as a React key when list items can be reordered, inserted, or deleted?',
      options: [
        'Indexes cause TypeScript compilation to fail',
        'React may reuse the wrong DOM/component state across shifted items',
        'Array indexes disable Tailwind CSS classes',
        'Browsers refuse to render duplicate DOM nodes',
      ],
      correctIndex: 1,
      hint: 'Think about what happens to an input inside item #0 when a new item is prepended.',
      explanation:
        'If keys shift when items are inserted or reordered, React reconciles by index and keeps local component state (like input values or animations) attached to the wrong item.',
    },
    {
      id: 'fe-q3',
      concept: 'CSS Box Model',
      difficulty: 'Easy',
      points: 100,
      question:
        'With box-sizing: border-box, an element has width: 200px, padding: 20px, and border: 5px solid. What is its rendered outer border-box width?',
      codeSnippet: `.card {\n  box-sizing: border-box;\n  width: 200px;\n  padding: 20px;\n  border: 5px solid #444;\n}`,
      options: ['200px', '240px', '250px', '150px'],
      correctIndex: 0,
      hint: 'border-box pulls padding and border inside the declared width.',
      explanation:
        'With border-box, padding and border are included inside the 200px total width (leaving 150px for the inner content area).',
    },
    {
      id: 'fe-q4',
      concept: 'Event Loop Microtasks',
      difficulty: 'Medium',
      points: 150,
      question:
        'What order does this JavaScript snippet log to the console?',
      codeSnippet: `console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');`,
      options: ['A, B, C, D', 'A, D, C, B', 'A, C, D, B', 'C, A, D, B'],
      correctIndex: 1,
      hint: 'Microtasks (Promise callbacks) drain completely before the next macrotask (setTimeout).',
      explanation:
        'Synchronous logs run first (A, D), then the Promise microtask queue drains (C), and finally the macrotask timer callback runs (B).',
    },
    {
      id: 'fe-q5',
      concept: 'Stale Closure in React Effects',
      difficulty: 'Medium',
      points: 150,
      question:
        'Inside a setInterval created once in useEffect(..., []), calling setCount(count + 1) gets stuck at 1. What is the cleanest fix?',
      codeSnippet: `useEffect(() => {\n  const id = setInterval(() => setCount(count + 1), 1000);\n  return () => clearInterval(id);\n}, []);`,
      options: [
        'Use the functional updater: setCount(prev => prev + 1)',
        'Remove clearInterval(id) from the cleanup',
        'Mutate count directly inside the interval',
        'Wrap setInterval in a Promise',
      ],
      correctIndex: 0,
      hint: 'The effect callback captured count = 0 from the very first render.',
      explanation:
        'The empty dependency array causes the interval to close over the initial count (0). Passing a functional updater prev => prev + 1 always reads the latest queued state without recreating the timer.',
    },
    {
      id: 'fe-q6',
      concept: 'Debouncing vs Throttling',
      difficulty: 'Medium',
      points: 150,
      question:
        'You want to call a search API only after the user stops typing for 300ms. Which utility pattern fits best?',
      options: ['Throttling', 'Debouncing', 'Memoization', 'Currying'],
      correctIndex: 1,
      hint: 'Each new keystroke resets the waiting timer.',
      explanation:
        'Debouncing delays execution until quiet for the specified window after the last event. Throttling instead runs periodically at a fixed max frequency (better for scroll/resize).',
    },
    {
      id: 'fe-q7',
      concept: 'Cumulative Layout Shift (CLS)',
      difficulty: 'Medium',
      points: 150,
      question:
        'Which change most directly eliminates Cumulative Layout Shift (CLS) caused by hero images loading slowly?',
      options: [
        'Add explicit width/height attributes or CSS aspect-ratio on the image container',
        'Convert every PNG into an inline SVG filter',
        'Remove the alt attribute from images',
        'Call window.scrollTo(0, 0) on image load',
      ],
      correctIndex: 0,
      hint: 'The browser needs to reserve vertical space before pixels finish downloading.',
      explanation:
        'Reserving exact dimensions via width/height or aspect-ratio prevents text and buttons underneath from jumping down once the image decodes.',
    },
    {
      id: 'fe-q8',
      concept: 'CSS Stacking Context',
      difficulty: 'Medium',
      points: 200,
      question:
        'A modal child has z-index: 9999, yet it still renders behind a sibling header with z-index: 10. What is the most common cause?',
      options: [
        'z-index only accepts values up to 100',
        'The modal\'s parent created a new stacking context (e.g., transform, opacity < 1, or filter) with lower z-index',
        'Fixed positioning ignores z-index in modern browsers',
        'Flexbox always places the last child underneath',
      ],
      correctIndex: 1,
      hint: 'A child\'s z-index only competes within its nearest stacking context.',
      explanation:
        'Properties like transform, opacity < 1, isolation: isolate, or filter create a local stacking context. Moving the modal into a top-level Portal avoids getting trapped underneath siblings.',
    },
    {
      id: 'fe-q9',
      concept: 'AbortController Race Conditions',
      difficulty: 'Hard',
      points: 250,
      question:
        'A user types "re" then "react". The slower response for "re" arrives AFTER "react" and overwrites the search results. How do you prevent this?',
      options: [
        'Pass an AbortController signal to fetch and abort the previous request in effect cleanup',
        'Increase CSS transition duration on the results list',
        'Switch fetch from async/await to .then()',
        'Disable browser caching with no-store',
      ],
      correctIndex: 0,
      hint: 'Stale in-flight requests should be cancelled or ignored when query changes.',
      explanation:
        'Using AbortController (plus ignoring AbortError) cancels superseded requests in React effect cleanup so stale responses never overwrite newer state.',
    },
    {
      id: 'fe-q10',
      concept: 'React.memo Reference Stability',
      difficulty: 'Hard',
      points: 250,
      question:
        'A child wrapped in React.memo still re-renders every time its parent updates. Which prop is most likely breaking memoization?',
      options: [
        'A primitive string prop title="Overview"',
        'A boolean prop isOpen={true}',
        'An inline object/callback prop like onSave={() => save()} recreated on every render',
        'A constant number imported from outside the component',
      ],
      correctIndex: 2,
      hint: 'React.memo compares props with Object.is shallow equality.',
      explanation:
        'Every render creates a brand-new function or object reference for inline literals, causing shallow equality checks to fail. Stabilize hot callbacks/objects with useCallback/useMemo or move them outside.',
    },
    {
      id: 'fe-q11',
      concept: 'Virtualizing Large Lists',
      difficulty: 'Hard',
      points: 300,
      question:
        'Rendering 25,000 log rows directly in the DOM freezes scrolling. What technique keeps DOM node count tiny while preserving smooth full-height scrolling?',
      options: [
        'Windowing / list virtualization — render only rows inside (plus overscan around) the viewport',
        'Adding will-change: transform to all 25,000 rows',
        'Putting all rows inside a CSS grid instead of flex',
        'Wrapping every row in React.memo alone',
      ],
      correctIndex: 0,
      hint: 'A user can only see ~20–40 rows at once on screen.',
      explanation:
        'Virtualization positions a spacer for total scroll height while mounting only the visible slice + a tiny overscan buffer, keeping layout, paint, and memory fast.',
    },
    {
      id: 'fe-q12',
      concept: 'DOM XSS Prevention',
      difficulty: 'Hard',
      points: 300,
      question:
        'You need to display an untrusted user comment containing characters like <script>alert(1)</script>. What is the safest approach in React?',
      options: [
        'Render it as normal JSX text ({comment}) so React escapes HTML automatically',
        'Pass it to dangerouslySetInnerHTML={{ __html: comment }}',
        'Insert it using element.innerHTML = comment',
        'Wrap the string in JSON.stringify and inject via document.write',
      ],
      correctIndex: 0,
      hint: 'Never interpret untrusted user content as raw HTML markup.',
      explanation:
        'Standard React text rendering escapes special characters so user input is always displayed literally as text instead of being parsed as executable HTML/JS.',
    },
  ],
  fullstack: [
    {
      id: 'fs-q1',
      concept: 'Same-Origin & CORS Preflight',
      difficulty: 'Easy',
      points: 100,
      question:
        'When a React app at https://app.example.com sends a fetch PATCH request with Authorization header to https://api.example.com, what extra request does the browser send first?',
      options: [
        'An OPTIONS CORS preflight request',
        'A HEAD health-check request',
        'A duplicate POST request',
        'No extra request — PATCH skips CORS',
      ],
      correctIndex: 0,
      hint: 'Custom headers and non-simple methods trigger a permission check.',
      explanation:
        'Requests with non-simple methods (PUT, PATCH, DELETE) or headers like Authorization trigger a CORS OPTIONS preflight so the server can approve allowed origins, methods, and headers.',
    },
    {
      id: 'fs-q2',
      concept: 'Client vs Server Validation',
      difficulty: 'Easy',
      points: 100,
      question:
        'Your React signup form already validates password length and email format. Do you still need validation on the backend API?',
      options: [
        'No — frontend validation stops all invalid requests',
        'Yes — anyone can bypass the browser using curl, Postman, or DevTools',
        'Only if the app uses GraphQL instead of REST',
        'Only in development mode',
      ],
      correctIndex: 1,
      hint: 'Client code runs on an untrusted device controlled by the user.',
      explanation:
        'Frontend validation improves UX with instant feedback, but backend validation (e.g., Zod/schema checks) is mandatory for security and data integrity.',
    },
    {
      id: 'fs-q3',
      concept: 'Session Cookie Security Flags',
      difficulty: 'Easy',
      points: 100,
      question:
        'Which cookie attribute prevents client-side JavaScript (and therefore XSS payloads) from reading a session cookie via document.cookie?',
      options: ['Secure', 'HttpOnly', 'Path=/', 'Max-Age=3600'],
      correctIndex: 1,
      hint: 'One flag restricts access strictly to HTTP requests, not JS APIs.',
      explanation:
        'HttpOnly hides the cookie from document.cookie while still letting browsers attach it automatically on matching HTTP requests. Pair it with Secure and SameSite.',
    },
    {
      id: 'fs-q4',
      concept: 'Optimistic UI Updates',
      difficulty: 'Medium',
      points: 150,
      question:
        'When toggling a "Like" button optimistically before the server responds, what crucial step makes the UX trustworthy if the API call fails?',
      options: [
        'Ignore the error and leave the fake liked count visible',
        'Roll back to the previous confirmed state and show a clear error notice',
        'Force-reload the entire browser tab silently',
        'Disable the Like button permanently',
      ],
      correctIndex: 1,
      hint: 'UI state should stay eventually consistent with server truth.',
      explanation:
        'Optimistic UI updates feel instant when you snapshot previous state, apply the change locally, and revert cleanly with feedback if the network request rejects.',
    },
    {
      id: 'fs-q5',
      concept: 'WebSockets vs REST Polling',
      difficulty: 'Medium',
      points: 150,
      question:
        'For a real-time multiplayer quiz game showing live scores and instant question pushes to 500 connected players, which transport fits best?',
      options: [
        'Manual page refresh button',
        'Full-duplex WebSockets (with heartbeat & reconnection logic)',
        'Storing state only in localStorage',
        'Sending an email every time a player answers',
      ],
      correctIndex: 1,
      hint: 'You need low-latency bidirectional messaging between server and every client.',
      explanation:
        'WebSockets maintain a persistent bidirectional TCP connection, allowing the server to broadcast live state updates immediately with far less overhead than polling.',
    },
    {
      id: 'fs-q6',
      concept: 'Environment Secret Leakage',
      difficulty: 'Medium',
      points: 150,
      question:
        'Why must a Stripe secret key NEVER be placed in a Vite variable named VITE_STRIPE_SECRET_KEY?',
      options: [
        'Vite ignores variables containing underscores',
        'Vite inlines all VITE_* variables directly into the public browser bundle',
        'Browser localStorage clears VITE_* values on reload',
        'HTTPS rejects requests containing VITE_ headers',
      ],
      correctIndex: 1,
      hint: 'Anything shipped to frontend JavaScript can be inspected by any visitor.',
      explanation:
        'Only public keys belong in VITE_* variables. Private API keys must stay strictly on the server (process.env) and be accessed through authenticated backend proxy routes.',
    },
    {
      id: 'fs-q7',
      concept: 'OAuth 2.0 CSRF State',
      difficulty: 'Medium',
      points: 150,
      question:
        'What attack does validating a cryptographically random `state` parameter protect against during an OAuth callback?',
      options: [
        'SQL injection inside the redirect URL',
        'Cross-Site Request Forgery (login CSRF / account-linking hijack)',
        'DNS cache poisoning',
        'CSS layout shifts during redirect',
      ],
      correctIndex: 1,
      hint: 'Ensure the callback belongs to the exact browser session that started the login flow.',
      explanation:
        'Binding a random unguessable state value to the browser session prevents attackers from tricking a victim into completing an OAuth callback for the attacker\'s account.',
    },
    {
      id: 'fs-q8',
      concept: 'Server-Authoritative Game State',
      difficulty: 'Medium',
      points: 200,
      question:
        'In a multiplayer browser game, players are sending `{ type: "score", points: 99999 }` over WebSockets to cheat the leaderboard. What architectural fix stops this?',
      options: [
        'Obfuscate the client JavaScript bundle',
        'Move game rules, movement checks, and scoring to the server; clients only send raw inputs',
        'Add a client-side if (points < 1000) check',
        'Switch JSON messages to XML',
      ],
      correctIndex: 1,
      hint: 'Never trust game outcomes calculated on the player\'s browser.',
      explanation:
        'In server-authoritative architecture, clients transmit intent/inputs (like move directions or answer choice), while the server validates timing and computes the authoritative score.',
    },
    {
      id: 'fs-q9',
      concept: 'Zero-Downtime Schema Migrations',
      difficulty: 'Hard',
      points: 250,
      question:
        'You need to rename column `full_name` to `display_name` in production without breaking currently running API servers during deployment. What is the safest sequence?',
      options: [
        'Drop full_name and add display_name in one migration before deploying',
        'Expand-and-contract: add display_name, dual-write & backfill, deploy readers to new column, then drop old column later',
        'Shut down the database for 2 hours every deploy',
        'Rename the column only in TypeScript interfaces',
      ],
      correctIndex: 1,
      hint: 'Old and new application versions briefly coexist during a rolling deploy.',
      explanation:
        'The expand-and-contract pattern keeps schema backward-compatible while rolling out new code, guaranteeing zero errors for both old and new instances.',
    },
    {
      id: 'fs-q10',
      concept: 'JWT Revocation Strategy',
      difficulty: 'Hard',
      points: 250,
      question:
        'Stateless JWT access tokens remain valid until `exp` even after a user clicks "Log out of all devices". How do production apps balance performance and instant revocation?',
      options: [
        'Short-lived access JWTs (5–15 min) paired with revocable HttpOnly refresh tokens stored server-side',
        'Set JWT expiration to 10 years and delete it only from localStorage',
        'Email the user to clear their cookies manually',
        'Store the JWT signing secret inside the token payload',
      ],
      correctIndex: 0,
      hint: 'Shrink the exposure window while keeping revocation centralized.',
      explanation:
        'Short-lived access tokens keep API verification fast, while stateful rotating refresh tokens stored in a DB/Redis allow instant session revocation and logout-everywhere.',
    },
    {
      id: 'fs-q11',
      concept: 'Webhook Signature Verification',
      difficulty: 'Hard',
      points: 300,
      question:
        'Your backend exposes POST /api/webhooks/stripe to mark orders paid. What MUST happen before trusting the JSON body?',
      options: [
        'Verify the HMAC signature header against the raw request body using your webhook secret',
        'Check only that req.body.paid === true',
        'Trust the User-Agent header',
        'Allow only requests sent after midnight UTC',
      ],
      correctIndex: 0,
      hint: 'Anyone on the internet can POST forged JSON to a public webhook endpoint.',
      explanation:
        'Verifying the HMAC signature against the exact raw bytes proves the webhook came from the payment provider and wasn\'t tampered with — and idempotency keys prevent double fulfillment.',
    },
    {
      id: 'fs-q12',
      concept: 'Distributed Cache Consistency',
      difficulty: 'Hard',
      points: 300,
      question:
        'When using CDN caching for dynamic API responses containing private user dashboard data, which Cache-Control directive prevents one user\'s data from being served to another?',
      options: [
        'Cache-Control: public, max-age=3600',
        'Cache-Control: private, no-store',
        'Cache-Control: immutable',
        'ETag: "static"',
      ],
      correctIndex: 1,
      hint: 'Shared edge caches must never store or reuse user-specific responses.',
      explanation:
        'public allows CDNs and proxies to cache and serve the response to other users. private, no-store guarantees sensitive per-user responses are never stored in shared caches.',
    },
  ],
};

const ROUND_TITLES: Record<RoadmapPathId, string[]> = {
  cpp: [
    'Speed & STL Sprint',
    'Algorithms Forge Round',
    'Codeforces Readiness Trial',
    'Data Structures Gauntlet',
    'DP & Graph Mastery Cup',
  ],
  backend: [
    'API & SQL Reliability Round',
    'Systems & Scaling Sprint',
    'Security & Auth Gauntlet',
    'Database Performance Cup',
    'Production Architecture Trial',
  ],
  frontend: [
    'React & DOM Sprint',
    'Performance & Layout Cup',
    'Browser Internals Round',
    'State & Async Gauntlet',
    'UI Engineering Mastery Trial',
  ],
  fullstack: [
    'End-to-End Architecture Round',
    'Real-Time & Auth Sprint',
    'Security & Shipping Cup',
    'System Integration Gauntlet',
    'Full-Stack Senior Trial',
  ],
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function getContestRoundNumber(dateKey = getTodayKey()): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return 1;
  const targetMs = Date.UTC(y, m - 1, d);
  const diffDays = Math.floor((targetMs - CONTEST_EPOCH_MS) / 86_400_000);
  return Math.max(1, diffDays + 1);
}

/** Deterministically returns today's 5-question daily contest for any profession. */
export function getDailyContestForPath(
  pathId: RoadmapPathId,
  dateKey = getTodayKey()
): DailyContest {
  const bank = CONTEST_BANKS[pathId];
  const seed = hashString(`${dateKey}:${pathId}`);
  const easy = seededShuffle(
    bank.filter((q) => q.difficulty === 'Easy'),
    seed + 11
  );
  const medium = seededShuffle(
    bank.filter((q) => q.difficulty === 'Medium'),
    seed + 29
  );
  const hard = seededShuffle(
    bank.filter((q) => q.difficulty === 'Hard'),
    seed + 47
  );

  // Guaranteed 5 questions every day: 1 Easy, 2 Medium, 2 Hard (ordered Easy -> Hard)
  const selected: ContestQuestion[] = [];
  if (easy[0]) selected.push(easy[0]);
  selected.push(...medium.slice(0, 2));
  selected.push(...hard.slice(0, 2));

  // Fallback safety if bank counts ever change
  if (selected.length < 5) {
    const usedIds = new Set(selected.map((q) => q.id));
    for (const q of seededShuffle(bank, seed + 71)) {
      if (selected.length >= 5) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  const questions = selected.slice(0, 5);
  const roundNumber = getContestRoundNumber(dateKey);
  const titles = ROUND_TITLES[pathId];
  const title = titles[(roundNumber - 1) % titles.length];

  return {
    id: `${dateKey}:${pathId}`,
    dateKey,
    roundNumber,
    pathId,
    title: `Daily Round #${roundNumber}: ${title}`,
    subtitle: '5 curated questions rotating every day at midnight. Earn XP once per day per profession.',
    durationMinutes: 20,
    totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
    questions,
  };
}

export function getMsUntilNextDay(now = new Date()): number {
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  return Math.max(0, tomorrow.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getContestHistoryList(
  contestHistory: Record<string, ContestRecord>
): ContestRecord[] {
  return Object.values(contestHistory).sort((a, b) =>
    b.completedAt.localeCompare(a.completedAt)
  );
}

export function computeContestStats(
  contestHistory: Record<string, ContestRecord>
): ContestStats {
  const list = Object.values(contestHistory);
  if (list.length === 0) {
    return {
      completedCount: 0,
      averageScore: 0,
      bestScore: 0,
      totalQuestionsSolved: 0,
      estimatedRating: 800,
      perfectRounds: 0,
    };
  }
  const sumScore = list.reduce((sum, r) => sum + r.score, 0);
  const bestScore = list.reduce((max, r) => Math.max(max, r.score), 0);
  const totalQuestionsSolved = list.reduce((sum, r) => sum + r.correctCount, 0);
  const perfectRounds = list.filter((r) => r.correctCount === r.totalQuestions).length;
  const ratingGain = list.reduce((acc, r) => {
    const delta = r.score >= 80 ? 35 : r.score >= 60 ? 20 : r.score >= 40 ? 8 : 0;
    return acc + delta;
  }, 0);

  return {
    completedCount: list.length,
    averageScore: Math.round(sumScore / list.length),
    bestScore,
    totalQuestionsSolved,
    estimatedRating: Math.min(2400, 800 + ratingGain),
    perfectRounds,
  };
}
