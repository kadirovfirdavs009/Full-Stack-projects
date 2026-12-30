import type { JsTestCaseSpec } from '../utils/jsContestRunner';

export interface ContestTestCase {
  label: string;
  input: string;
  expected: string;
  /** Present for JavaScript problems so tests run instantaneously in the isolated browser sandbox. */
  runnerScript?: string;
}

export interface ContestCodingTask {
  language: 'cpp' | 'javascript';
  functionSignature: string;
  problemStatement: string;
  constraints: string;
  starterCode: string;
  testCases: ContestTestCase[];
}

function jsTask(
  functionSignature: string,
  problemStatement: string,
  constraints: string,
  starterCode: string,
  testCases: JsTestCaseSpec[]
): ContestCodingTask {
  return {
    language: 'javascript',
    functionSignature,
    problemStatement,
    constraints,
    starterCode,
    testCases,
  };
}

function cppTask(
  functionSignature: string,
  problemStatement: string,
  constraints: string,
  starterCode: string,
  testCases: { label: string; input: string; expected: string }[]
): ContestCodingTask {
  return {
    language: 'cpp',
    functionSignature,
    problemStatement,
    constraints,
    starterCode,
    testCases,
  };
}

/**
 * Every daily contest question (all 48 problems across C++, Backend, Frontend, and Full-Stack)
 * has a concrete coding task with test cases that can be tested and submitted for an Accepted / Failed verdict.
 */
export const CONTEST_CODING_TASKS: Record<string, ContestCodingTask> = {
  // ======================= C++20 COMPETITIVE PROGRAMMING =======================
  'cpp-q1': cppTask(
    'int main() — fast I/O stdin/stdout',
    'Read integer N, then N integers. Print all integers separated by a single space on one line, followed by "\\n" (use fast I/O, never endl inside loops).',
    '1 <= N <= 2 * 10^5, |a[i]| <= 10^9',
    `#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int& x : a) cin >> x;

    // TODO: print elements separated by single space ending with '\\n'
    return 0;
}`,
    [
      { label: 'Sample 1', input: '5\n1 2 3 4 5', expected: '1 2 3 4 5' },
      { label: 'Single Element', input: '1\n42', expected: '42' },
      { label: 'Negatives', input: '4\n-10 0 7 -3', expected: '-10 0 7 -3' },
    ]
  ),
  'cpp-q2': cppTask(
    'long long safeProduct(int a, int b)',
    'Read two 32-bit integers a and b and print their exact product as a 64-bit signed integer without overflowing int.',
    '-10^9 <= a, b <= 10^9',
    `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    // TODO: avoid 32-bit int overflow
    long long prod = 0;
    cout << prod << '\\n';
    return 0;
}`,
    [
      { label: 'Large Positives', input: '100000 100000', expected: '10000000000' },
      { label: 'Mixed Sign', input: '-1000000000 3', expected: '-3000000000' },
      { label: 'Zero', input: '999999999 0', expected: '0' },
    ]
  ),
  'cpp-q3': cppTask(
    'int firstGreaterOrEqual(const vector<int>& a, int target)',
    'Implement binary search without midpoint overflow: read N, a sorted array of N integers, and target X. Print the 0-based index of the first element >= X, or -1 if none exists.',
    '1 <= N <= 2 * 10^5, array sorted non-decreasing',
    `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, x;
    cin >> n;
    vector<int> a(n);
    for (int& v : a) cin >> v;
    cin >> x;

    // TODO: binary search using low + (high - low) / 2
    int ans = -1;
    cout << ans << '\\n';
    return 0;
}`,
    [
      { label: 'Duplicate Target', input: '5\n2 4 4 7 9\n4', expected: '1' },
      { label: 'Not Found', input: '4\n1 3 5 7\n10', expected: '-1' },
      { label: 'First Element', input: '3\n5 8 12\n1', expected: '0' },
    ]
  ),
  'cpp-q4': cppTask(
    'int maxNonOverlapping(vector<pair<int,int>>& segs)',
    'Read N intervals [l, r]. Print the maximum number of mutually non-overlapping intervals (an interval starting at r >= previous end is allowed).',
    '1 <= N <= 2 * 10^5, 0 <= l < r <= 10^9',
    `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<pair<int, int>> segs(n);
    for (auto& [l, r] : segs) cin >> l >> r;

    // TODO: sort by end time and count greedily
    int count = 0;
    cout << count << '\\n';
    return 0;
}`,
    [
      { label: 'Basic Overlap', input: '4\n1 3\n2 4\n3 5\n6 8', expected: '3' },
      { label: 'Nested Long', input: '3\n1 10\n2 3\n4 5', expected: '2' },
      { label: 'All Overlap', input: '3\n1 5\n2 6\n3 7', expected: '1' },
    ]
  ),
  'cpp-q5': cppTask(
    'long long safeMod(long long x, long long mod)',
    'Read integers x and M (M > 0). Print the mathematically non-negative remainder in range [0, M - 1].',
    '-10^18 <= x <= 10^18, 1 <= M <= 10^9',
    `#include <iostream>
using namespace std;

int main() {
    long long x, m;
    cin >> x >> m;
    // TODO: return remainder strictly inside [0, m - 1]
    long long r = 0;
    cout << r << '\\n';
    return 0;
}`,
    [
      { label: 'Negative Dividend', input: '-3 10', expected: '7' },
      { label: 'Exact Multiple', input: '-20 10', expected: '0' },
      { label: 'Positive Value', input: '27 10', expected: '7' },
    ]
  ),
  'cpp-q6': cppTask(
    'int longestSubarrayAtMostK(const vector<int>& a, long long k)',
    'Read N, K, and N positive integers. Using two pointers in O(N), print the maximum length of a contiguous subarray with sum <= K.',
    '1 <= N <= 2 * 10^5, 1 <= a[i] <= 10^9, 0 <= K <= 10^15',
    `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    long long k;
    cin >> n >> k;
    vector<int> a(n);
    for (int& x : a) cin >> x;

    // TODO: sliding window two pointers
    int best = 0;
    cout << best << '\\n';
    return 0;
}`,
    [
      { label: 'Sample Window', input: '5 7\n2 1 5 1 1', expected: '3' },
      { label: 'Too Large', input: '3 2\n5 6 7', expected: '0' },
      { label: 'Entire Array', input: '4 100\n10 20 30 40', expected: '4' },
    ]
  ),
  'cpp-q7': cppTask(
    'int countOccurrences(const vector<int>& sorted, int x)',
    'Read N, a sorted array of N integers, and query value X. Print how many times X appears using lower_bound and upper_bound.',
    '1 <= N <= 2 * 10^5',
    `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, x;
    cin >> n;
    vector<int> v(n);
    for (int& e : v) cin >> e;
    cin >> x;

    // TODO: compute upper_bound - lower_bound
    int cnt = 0;
    cout << cnt << '\\n';
    return 0;
}`,
    [
      { label: 'Duplicates', input: '5\n2 4 4 7 9\n4', expected: '2' },
      { label: 'Missing', input: '5\n2 4 4 7 9\n5', expected: '0' },
      { label: 'All Equal', input: '4\n8 8 8 8\n8', expected: '4' },
    ]
  ),
  'cpp-q8': cppTask(
    'bool isPowerOfTwo(long long x)',
    'Read an integer x. Print "YES" if x is a strictly positive power of two (1, 2, 4, 8, ...), otherwise print "NO".',
    '-10^18 <= x <= 10^18',
    `#include <iostream>
using namespace std;

int main() {
    long long x;
    cin >> x;
    // TODO: handle x <= 0 and use bitwise check (x & (x - 1)) == 0
    bool ok = false;
    cout << (ok ? "YES" : "NO") << '\\n';
    return 0;
}`,
    [
      { label: 'Power of Two', input: '16', expected: 'YES' },
      { label: 'Zero Edge Case', input: '0', expected: 'NO' },
      { label: 'Non-Power', input: '12', expected: 'NO' },
    ]
  ),
  'cpp-q9': cppTask(
    'long long knapsack01(int n, int W, vector<int>& wt, vector<int>& val)',
    'Solve 0/1 Knapsack: read N and capacity W, followed by N pairs (weight, value). Print the maximum total value using each item at most once.',
    '1 <= N <= 200, 0 <= W <= 5000',
    `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, W;
    cin >> n >> W;
    vector<long long> dp(W + 1, 0);

    for (int i = 0; i < n; i++) {
        int wt, val;
        cin >> wt >> val;
        // TODO: iterate w backwards from W down to wt
    }
    cout << dp[W] << '\\n';
    return 0;
}`,
    [
      { label: 'Classic 3 Items', input: '3 4\n1 15\n3 20\n4 30', expected: '35' },
      { label: 'Zero Capacity', input: '2 0\n1 10\n2 20', expected: '0' },
      { label: 'Single Heavy', input: '3 5\n6 100\n2 10\n3 25', expected: '35' },
    ]
  ),
  'cpp-q10': cppTask(
    'struct DSU { find, unite }',
    'Read N nodes and M undirected edges (1-indexed). Print the number of connected components using Disjoint Set Union (path compression + union by size).',
    '1 <= N <= 2 * 10^5, 0 <= M <= 2 * 10^5',
    `#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct DSU {
    vector<int> p, sz;
    int components;
    DSU(int n) : p(n + 1), sz(n + 1, 1), components(n) {
        iota(p.begin(), p.end(), 0);
    }
    int find(int x) {
        // TODO: path compression
        return x;
    }
    void unite(int a, int b) {
        // TODO: merge by size and decrement components
    }
};

int main() {
    int n, m;
    cin >> n >> m;
    DSU dsu(n);
    while (m--) {
        int u, v;
        cin >> u >> v;
        dsu.unite(u, v);
    }
    cout << dsu.components << '\\n';
    return 0;
}`,
    [
      { label: 'Two Components', input: '5 3\n1 2\n2 3\n4 5', expected: '2' },
      { label: 'No Edges', input: '4 0', expected: '4' },
      { label: 'Cycle Merge', input: '3 3\n1 2\n2 3\n1 3', expected: '1' },
    ]
  ),
  'cpp-q11': cppTask(
    'vector<long long> dijkstra(int src)',
    'Read N nodes, M directed weighted edges (u, v, w with w >= 0). Print the shortest distance from node 1 to node N, or -1 if unreachable.',
    '1 <= N <= 10^5, 0 <= w <= 10^9',
    `#include <iostream>
#include <limits>
#include <queue>
#include <vector>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    const long long INF = numeric_limits<long long>::max() / 4;
    vector<long long> dist(n + 1, INF);
    // TODO: run Dijkstra from node 1 using min priority_queue

    cout << (dist[n] >= INF ? -1 : dist[n]) << '\\n';
    return 0;
}`,
    [
      { label: 'Shortcut Path', input: '4 4\n1 2 10\n1 3 2\n3 2 3\n2 4 4', expected: '9' },
      { label: 'Unreachable', input: '3 1\n1 2 5', expected: '-1' },
      { label: 'Single Node', input: '1 0', expected: '0' },
    ]
  ),
  'cpp-q12': cppTask(
    'int treeDiameter(int n, adj)',
    'Read N nodes and N - 1 undirected edges of a tree. Print the tree diameter (maximum number of edges between any two nodes) using two BFS/DFS passes.',
    '1 <= N <= 2 * 10^5',
    `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < n - 1; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    // TODO: BFS from node 1 -> farthest u; BFS from u -> max distance
    int diameter = 0;
    cout << diameter << '\\n';
    return 0;
}`,
    [
      { label: 'Path Tree', input: '4\n1 2\n2 3\n3 4', expected: '3' },
      { label: 'Star Tree', input: '5\n1 2\n1 3\n1 4\n1 5', expected: '2' },
      { label: 'Single Node', input: '1', expected: '0' },
    ]
  ),

  // ======================= BACKEND ENGINEERING (JS/NODE) =======================
  'be-q1': jsTask(
    'function createIdempotencyStore()',
    'Write a function handlePayment(key, amount, store) where `store` is a Map. If `key` was already processed, return the previously stored receipt object WITHOUT creating a new charge. Otherwise store `{ key, amount, status: "charged" }` and return it.',
    'Preserve existing entry if key already exists.',
    `function handlePayment(key, amount, store) {
  // TODO: return existing receipt if key is in store; else store & return new receipt
}`,
    [
      {
        label: 'First charge creates receipt',
        input: 'handlePayment("k1", 50, new Map())',
        expected: '{"key":"k1","amount":50,"status":"charged"}',
        runnerScript:
          'const m = new Map(); const r = handlePayment("k1", 50, m); return { actual: r, passed: r && r.key==="k1" && r.amount===50 && r.status==="charged" && m.size===1 };',
      },
      {
        label: 'Duplicate key returns original receipt',
        input: 'handlePayment("k1", 99, existingMap)',
        expected: '{"key":"k1","amount":50,"status":"charged"}',
        runnerScript:
          'const m = new Map(); handlePayment("k1", 50, m); const r2 = handlePayment("k1", 99, m); return { actual: r2, passed: r2 && r2.amount===50 && m.size===1 };',
      },
      {
        label: 'Distinct keys charge separately',
        input: 'k1 & k2 both processed',
        expected: 'store.size === 2',
        runnerScript:
          'const m = new Map(); handlePayment("k1", 20, m); handlePayment("k2", 35, m); return { actual: m.size, passed: m.size===2 && m.get("k2").amount===35 };',
      },
    ]
  ),
  'be-q2': jsTask(
    'function authorizeDelete(user, resourceOwnerId)',
    'Return the correct HTTP status code: 401 if `user` is null/undefined, 403 if `user.id !== resourceOwnerId && user.role !== "admin"`, or 200 if allowed.',
    'Always check authentication before authorization.',
    `function authorizeDelete(user, resourceOwnerId) {
  // TODO: return 401, 403, or 200
}`,
    [
      {
        label: 'Unauthenticated user',
        input: 'authorizeDelete(null, "u1")',
        expected: '401',
        runnerScript: 'const a = authorizeDelete(null, "u1"); return { actual: a, passed: a === 401 };',
      },
      {
        label: 'Different non-admin user',
        input: 'authorizeDelete({ id: "u2", role: "user" }, "u1")',
        expected: '403',
        runnerScript:
          'const a = authorizeDelete({ id: "u2", role: "user" }, "u1"); return { actual: a, passed: a === 403 };',
      },
      {
        label: 'Owner or admin allowed',
        input: 'owner & admin both delete',
        expected: '200',
        runnerScript:
          'const a = authorizeDelete({ id: "u1", role: "user" }, "u1"); const b = authorizeDelete({ id: "u9", role: "admin" }, "u1"); return { actual: [a, b], passed: a === 200 && b === 200 };',
      },
    ]
  ),
  'be-q3': jsTask(
    'function buildSafeUserQuery(email)',
    'Return a parameterized SQL object `{ text, values }` so user input is NEVER concatenated into the SQL string. `text` must select from `users` where `email = $1`.',
    'Never interpolate email directly into text.',
    `function buildSafeUserQuery(email) {
  // TODO: return { text: "...", values: [email] }
}`,
    [
      {
        label: 'Uses $1 placeholder',
        input: 'buildSafeUserQuery("alice@dev.io")',
        expected: '{ text contains "$1", values: ["alice@dev.io"] }',
        runnerScript:
          'const q = buildSafeUserQuery("alice@dev.io"); const ok = q && typeof q.text==="string" && q.text.includes("$1") && !q.text.includes("alice@dev.io") && Array.isArray(q.values) && q.values[0]==="alice@dev.io"; return { actual: q, passed: ok };',
      },
      {
        label: 'Blocks SQL injection string',
        input: 'buildSafeUserQuery("\' OR 1=1 --")',
        expected: 'Payload stays inside values[0] only',
        runnerScript:
          'const bad = "\' OR 1=1 --"; const q = buildSafeUserQuery(bad); const ok = q && !q.text.includes("OR 1=1") && q.values[0] === bad; return { actual: q, passed: ok };',
      },
      {
        label: 'Targets users table',
        input: 'SELECT ... FROM users WHERE email = $1',
        expected: 'Valid SELECT users query',
        runnerScript:
          'const q = buildSafeUserQuery("bob@x.com"); const ok = q && /select/i.test(q.text) && /from\\s+users/i.test(q.text) && /where/i.test(q.text); return { actual: q && q.text, passed: ok };',
      },
    ]
  ),
  'be-q4': jsTask(
    'function hasUniqueEmail(users, newEmail)',
    'Check case-insensitively whether `newEmail` is already taken in `users` (array of `{ email }`). Return `true` if available, `false` if duplicate.',
    'Trim whitespace and compare lowercase.',
    `function hasUniqueEmail(users, newEmail) {
  // TODO: return true if newEmail is unique (case-insensitive)
}`,
    [
      {
        label: 'Case-insensitive duplicate',
        input: 'hasUniqueEmail([{ email: "Ana@Dev.io" }], "ana@dev.io")',
        expected: 'false',
        runnerScript:
          'const a = hasUniqueEmail([{ email: "Ana@Dev.io" }], "ana@dev.io"); return { actual: a, passed: a === false };',
      },
      {
        label: 'New unique email',
        input: 'hasUniqueEmail([{ email: "a@b.com" }], "c@d.com")',
        expected: 'true',
        runnerScript:
          'const a = hasUniqueEmail([{ email: "a@b.com" }], "c@d.com"); return { actual: a, passed: a === true };',
      },
      {
        label: 'Ignores surrounding spaces',
        input: 'hasUniqueEmail([{ email: "x@y.com" }], "  X@Y.COM ")',
        expected: 'false',
        runnerScript:
          'const a = hasUniqueEmail([{ email: "x@y.com" }], "  X@Y.COM "); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'be-q5': jsTask(
    'function getUserOrders(orders, userId)',
    'Filter `orders` by `userId` and return them sorted by `createdAt` descending (newest first). Do NOT mutate the input array.',
    'createdAt is a numeric timestamp.',
    `function getUserOrders(orders, userId) {
  // TODO: filter by userId and sort by createdAt DESC
}`,
    [
      {
        label: 'Filters & sorts descending',
        input: 'userId = 1',
        expected: 'Order timestamps [300, 100]',
        runnerScript:
          'const src = [{id:1,userId:1,createdAt:100},{id:2,userId:2,createdAt:500},{id:3,userId:1,createdAt:300}]; const res = getUserOrders(src, 1); return { actual: res.map(x=>x.createdAt), passed: res.length===2 && res[0].createdAt===300 && res[1].createdAt===100 };',
      },
      {
        label: 'No matching orders',
        input: 'userId = 99',
        expected: '[]',
        runnerScript:
          'const res = getUserOrders([{id:1,userId:1,createdAt:10}], 99); return { actual: res, passed: Array.isArray(res) && res.length===0 };',
      },
      {
        label: 'Does not mutate input',
        input: 'Original array order unchanged',
        expected: '[100, 300]',
        runnerScript:
          'const src = [{id:1,userId:1,createdAt:100},{id:2,userId:1,createdAt:300}]; getUserOrders(src, 1); return { actual: src.map(x=>x.createdAt), passed: src[0].createdAt===100 };',
      },
    ]
  ),
  'be-q6': jsTask(
    'function joinPostsWithAuthors(posts, users)',
    'Eliminate the N+1 pattern by indexing `users` in a Map and attaching `authorName` to each post (`"Unknown"` if missing). Return the new array.',
    'Use O(N + M) lookup via Map.',
    `function joinPostsWithAuthors(posts, users) {
  // TODO: build user Map by id and map posts adding authorName
}`,
    [
      {
        label: 'Attaches matching author names',
        input: '2 posts, 2 users',
        expected: '["Ali", "Sara"]',
        runnerScript:
          'const out = joinPostsWithAuthors([{id:1,authorId:10},{id:2,authorId:20}], [{id:10,name:"Ali"},{id:20,name:"Sara"}]); return { actual: out.map(x=>x.authorName), passed: out[0].authorName==="Ali" && out[1].authorName==="Sara" };',
      },
      {
        label: 'Handles missing author',
        input: 'authorId = 99',
        expected: '"Unknown"',
        runnerScript:
          'const out = joinPostsWithAuthors([{id:1,authorId:99}], []); return { actual: out[0]?.authorName, passed: out[0]?.authorName==="Unknown" };',
      },
      {
        label: 'Empty posts array',
        input: '[]',
        expected: '[]',
        runnerScript:
          'const out = joinPostsWithAuthors([], [{id:1,name:"A"}]); return { actual: out, passed: Array.isArray(out) && out.length===0 };',
      },
    ]
  ),
  'be-q7': jsTask(
    'function isStrongPassword(pw)',
    'Validate a password: return `true` only if length >= 8, contains at least one uppercase letter, one lowercase letter, and one digit.',
    'Return a boolean.',
    `function isStrongPassword(pw) {
  // TODO: validate length >= 8, upper, lower, digit
}`,
    [
      {
        label: 'Valid strong password',
        input: '"Forge2026"',
        expected: 'true',
        runnerScript: 'const a = isStrongPassword("Forge2026"); return { actual: a, passed: a === true };',
      },
      {
        label: 'Too short',
        input: '"Ab1"',
        expected: 'false',
        runnerScript: 'const a = isStrongPassword("Ab1"); return { actual: a, passed: a === false };',
      },
      {
        label: 'Missing digit',
        input: '"StrongPass"',
        expected: 'false',
        runnerScript: 'const a = isStrongPassword("StrongPass"); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'be-q8': jsTask(
    'function consumeToken(bucket, nowSec)',
    'Token bucket rate limiter: `bucket` has `{ tokens, capacity, refillPerSec, lastRefill }`. Refill tokens based on `(nowSec - lastRefill) * refillPerSec` capped at `capacity`. If `tokens >= 1`, subtract 1, update `lastRefill`, and return `true`; else return `false`.',
    'Update bucket in place.',
    `function consumeToken(bucket, nowSec) {
  // TODO: refill tokens, cap at capacity, consume 1 if available
}`,
    [
      {
        label: 'Allows request when token available',
        input: 'tokens: 2, nowSec: 10',
        expected: 'true (tokens left: 1)',
        runnerScript:
          'const b = { tokens: 2, capacity: 5, refillPerSec: 1, lastRefill: 10 }; const ok = consumeToken(b, 10); return { actual: { ok, tokens: b.tokens }, passed: ok===true && b.tokens===1 };',
      },
      {
        label: 'Blocks when empty',
        input: 'tokens: 0, elapsed: 0s',
        expected: 'false',
        runnerScript:
          'const b = { tokens: 0, capacity: 5, refillPerSec: 1, lastRefill: 10 }; const ok = consumeToken(b, 10); return { actual: ok, passed: ok===false };',
      },
      {
        label: 'Refills over time & caps',
        input: 'tokens: 0, elapsed: 10s, cap: 3',
        expected: 'true (tokens left: 2)',
        runnerScript:
          'const b = { tokens: 0, capacity: 3, refillPerSec: 1, lastRefill: 0 }; const ok = consumeToken(b, 10); return { actual: { ok, tokens: b.tokens }, passed: ok===true && b.tokens===2 };',
      },
    ]
  ),
  'be-q9': jsTask(
    'function withdraw(account, amount)',
    'Atomically guard against overdraft: if `amount <= 0` or `account.balance < amount`, return `{ ok: false, balance: account.balance }` without modifying `account.balance`. Otherwise subtract and return `{ ok: true, balance: account.balance }`.',
    'Never allow negative balance.',
    `function withdraw(account, amount) {
  // TODO: validate amount and sufficient balance atomically
}`,
    [
      {
        label: 'Valid withdrawal',
        input: 'balance: 100, amount: 40',
        expected: '{"ok":true,"balance":60}',
        runnerScript:
          'const acc = { balance: 100 }; const r = withdraw(acc, 40); return { actual: r, passed: r && r.ok===true && r.balance===60 && acc.balance===60 };',
      },
      {
        label: 'Prevents overdraft',
        input: 'balance: 50, amount: 80',
        expected: '{"ok":false,"balance":50}',
        runnerScript:
          'const acc = { balance: 50 }; const r = withdraw(acc, 80); return { actual: r, passed: r && r.ok===false && r.balance===50 && acc.balance===50 };',
      },
      {
        label: 'Rejects negative amount',
        input: 'balance: 50, amount: -20',
        expected: '{"ok":false,"balance":50}',
        runnerScript:
          'const acc = { balance: 50 }; const r = withdraw(acc, -20); return { actual: r, passed: r && r.ok===false && acc.balance===50 };',
      },
    ]
  ),
  'be-q10': jsTask(
    'function paginateByCursor(items, cursorId, limit)',
    'Given `items` sorted by `id` descending (e.g. 10, 9, 8...), return `{ data, nextCursor }` containing up to `limit` items strictly less than `cursorId` (or from start if `cursorId == null`). `nextCursor` is the last item\'s `id`, or `null` if no more items remain.',
    'Keyset pagination.',
    `function paginateByCursor(items, cursorId, limit) {
  // TODO: slice up to limit items with id < cursorId, return { data, nextCursor }
}`,
    [
      {
        label: 'First page',
        input: 'cursorId: null, limit: 2',
        expected: 'ids [10, 9], nextCursor: 9',
        runnerScript:
          'const items = [{id:10},{id:9},{id:8},{id:7}]; const p = paginateByCursor(items, null, 2); return { actual: p, passed: p && p.data.map(x=>x.id).join(",")==="10,9" && p.nextCursor===9 };',
      },
      {
        label: 'Second page',
        input: 'cursorId: 9, limit: 2',
        expected: 'ids [8, 7], nextCursor: null',
        runnerScript:
          'const items = [{id:10},{id:9},{id:8},{id:7}]; const p = paginateByCursor(items, 9, 2); return { actual: p, passed: p && p.data.map(x=>x.id).join(",")==="8,7" && p.nextCursor===null };',
      },
      {
        label: 'Empty remaining',
        input: 'cursorId: 1, limit: 2',
        expected: 'data: [], nextCursor: null',
        runnerScript:
          'const p = paginateByCursor([{id:5},{id:3}], 1, 2); return { actual: p, passed: p && p.data.length===0 && p.nextCursor===null };',
      },
    ]
  ),
  'be-q11': jsTask(
    'function coalesceCalls(key, inflightMap, factory)',
    'Implement singleflight request coalescing: if `inflightMap.has(key)`, return the existing Promise without calling `factory()` again. Otherwise invoke `factory()`, store the Promise, delete it in `.finally()`, and return it.',
    'Prevents cache stampedes.',
    `function coalesceCalls(key, inflightMap, factory) {
  // TODO: return existing promise or run factory once and cleanup in finally
}`,
    [
      {
        label: 'Reuses in-flight promise',
        input: '2 concurrent calls for "hot"',
        expected: 'factory called 1 time',
        runnerScript:
          'const map = new Map(); let calls = 0; const f = () => { calls++; return new Promise(() => {}); }; const p1 = coalesceCalls("hot", map, f); const p2 = coalesceCalls("hot", map, f); return { actual: { calls, same: p1 === p2 }, passed: calls === 1 && p1 === p2 };',
      },
      {
        label: 'Separates distinct keys',
        input: '"k1" and "k2"',
        expected: 'factory called 2 times',
        runnerScript:
          'const map = new Map(); let calls = 0; const f = () => { calls++; return new Promise(() => {}); }; coalesceCalls("k1", map, f); coalesceCalls("k2", map, f); return { actual: calls, passed: calls === 2 && map.size === 2 };',
      },
      {
        label: 'Stores active promise in map',
        input: 'coalesceCalls("x", map, f)',
        expected: 'map.has("x") === true',
        runnerScript:
          'const map = new Map(); coalesceCalls("x", map, () => new Promise(() => {})); return { actual: map.has("x"), passed: map.has("x") === true };',
      },
    ]
  ),
  'be-q12': jsTask(
    'function createOutboxEntry(dbOrders, dbOutbox, order)',
    'Transactional outbox helper: push `order` into `dbOrders` AND push `{ eventType: "order.created", orderId: order.id, published: false }` into `dbOutbox`. Return `true`. If `order.id` is missing, leave BOTH arrays untouched and return `false`.',
    'Both arrays must stay consistent.',
    `function createOutboxEntry(dbOrders, dbOutbox, order) {
  // TODO: validate order.id, then write to both dbOrders and dbOutbox
}`,
    [
      {
        label: 'Writes both order and outbox row',
        input: 'order = { id: "o1", total: 99 }',
        expected: 'true (both arrays length 1)',
        runnerScript:
          'const o=[], ob=[]; const ok = createOutboxEntry(o, ob, { id: "o1", total: 99 }); return { actual: { ok, o: o.length, ob: ob[0] }, passed: ok===true && o.length===1 && ob.length===1 && ob[0].orderId==="o1" && ob[0].published===false };',
      },
      {
        label: 'Rejects invalid order without side effects',
        input: 'order = { total: 50 }',
        expected: 'false (both arrays length 0)',
        runnerScript:
          'const o=[], ob=[]; const ok = createOutboxEntry(o, ob, { total: 50 }); return { actual: { ok, o: o.length, ob: ob.length }, passed: ok===false && o.length===0 && ob.length===0 };',
      },
      {
        label: 'Sets eventType order.created',
        input: 'order = { id: "o2" }',
        expected: '"order.created"',
        runnerScript:
          'const o=[], ob=[]; createOutboxEntry(o, ob, { id: "o2" }); return { actual: ob[0]?.eventType, passed: ob[0]?.eventType==="order.created" };',
      },
    ]
  ),

  // ======================= FRONTEND ENGINEERING (JS) =======================
  'fe-q1': jsTask(
    'function getButtonA11yProps(label, disabled)',
    'Return an object `{ type: "button", "aria-label": label.trim(), disabled: Boolean(disabled), tabIndex: disabled ? -1 : 0 }` for accessible buttons.',
    'Trim label cleanly.',
    `function getButtonA11yProps(label, disabled) {
  // TODO: return accessible button props object
}`,
    [
      {
        label: 'Enabled button props',
        input: 'getButtonA11yProps("  Save  ", false)',
        expected: '{ type: "button", "aria-label": "Save", disabled: false, tabIndex: 0 }',
        runnerScript:
          'const p = getButtonA11yProps("  Save  ", false); return { actual: p, passed: p && p.type==="button" && p["aria-label"]==="Save" && p.disabled===false && p.tabIndex===0 };',
      },
      {
        label: 'Disabled button props',
        input: 'getButtonA11yProps("Submit", true)',
        expected: 'disabled: true, tabIndex: -1',
        runnerScript:
          'const p = getButtonA11yProps("Submit", true); return { actual: p, passed: p && p.disabled===true && p.tabIndex===-1 };',
      },
      {
        label: 'Always uses type="button"',
        input: 'getButtonA11yProps("Close", 0)',
        expected: 'type: "button", disabled: false',
        runnerScript:
          'const p = getButtonA11yProps("Close", 0); return { actual: p, passed: p && p.type==="button" && p.disabled===false };',
      },
    ]
  ),
  'fe-q2': jsTask(
    'function getStableKeys(items)',
    'Map an array of `{ id, label }` objects into an array of unique string keys formatted as `item-${id}`. Throw no error on empty arrays.',
    'Never use array index as key.',
    `function getStableKeys(items) {
  // TODO: return array of stable string keys based on item.id
}`,
    [
      {
        label: 'Uses item IDs',
        input: '[{ id: 42 }, { id: 7 }]',
        expected: '["item-42", "item-7"]',
        runnerScript:
          'const k = getStableKeys([{ id: 42 }, { id: 7 }]); return { actual: k, passed: Array.isArray(k) && k.join(",")==="item-42,item-7" };',
      },
      {
        label: 'Order-independent keys',
        input: 'Reversed items keep own keys',
        expected: '["item-7", "item-42"]',
        runnerScript:
          'const k = getStableKeys([{ id: 7 }, { id: 42 }]); return { actual: k, passed: k[0]==="item-7" && k[1]==="item-42" };',
      },
      {
        label: 'Empty list',
        input: '[]',
        expected: '[]',
        runnerScript:
          'const k = getStableKeys([]); return { actual: k, passed: Array.isArray(k) && k.length===0 };',
      },
    ]
  ),
  'fe-q3': jsTask(
    'function getContentWidth(box)',
    'Given `{ width, paddingX, borderX, boxSizing }`, return the inner content width. Under `"border-box"`, subtract `2 * paddingX + 2 * borderX`; under `"content-box"`, return `width`.',
    'Never return below 0.',
    `function getContentWidth(box) {
  // TODO: calculate inner content width based on boxSizing
}`,
    [
      {
        label: 'border-box subtracts padding & border',
        input: 'width: 200, paddingX: 20, borderX: 5',
        expected: '150',
        runnerScript:
          'const w = getContentWidth({ width: 200, paddingX: 20, borderX: 5, boxSizing: "border-box" }); return { actual: w, passed: w === 150 };',
      },
      {
        label: 'content-box keeps declared width',
        input: 'width: 200, paddingX: 20, borderX: 5',
        expected: '200',
        runnerScript:
          'const w = getContentWidth({ width: 200, paddingX: 20, borderX: 5, boxSizing: "content-box" }); return { actual: w, passed: w === 200 };',
      },
      {
        label: 'Clamps at 0',
        input: 'width: 20, paddingX: 30, borderX: 5',
        expected: '0',
        runnerScript:
          'const w = getContentWidth({ width: 20, paddingX: 30, borderX: 5, boxSizing: "border-box" }); return { actual: w, passed: w === 0 };',
      },
    ]
  ),
  'fe-q4': jsTask(
    'function orderEventLoopTasks(tasks)',
    'Given an array of `{ name, queue }` where `queue` is `"sync"`, `"micro"`, or `"macro"`, return task names ordered by JS event loop priority: all `"sync"` first, then `"micro"`, then `"macro"` (preserving relative order within each queue).',
    'Stable order inside each queue.',
    `function orderEventLoopTasks(tasks) {
  // TODO: return names ordered sync -> micro -> macro
}`,
    [
      {
        label: 'Standard A/B/C/D case',
        input: 'A(sync), B(macro), C(micro), D(sync)',
        expected: '["A","D","C","B"]',
        runnerScript:
          'const res = orderEventLoopTasks([{name:"A",queue:"sync"},{name:"B",queue:"macro"},{name:"C",queue:"micro"},{name:"D",queue:"sync"}]); return { actual: res, passed: res.join(",")==="A,D,C,B" };',
      },
      {
        label: 'All microtasks before macrotasks',
        input: 'M1(macro), u1(micro), u2(micro)',
        expected: '["u1","u2","M1"]',
        runnerScript:
          'const res = orderEventLoopTasks([{name:"M1",queue:"macro"},{name:"u1",queue:"micro"},{name:"u2",queue:"micro"}]); return { actual: res, passed: res.join(",")==="u1,u2,M1" };',
      },
      {
        label: 'Empty list',
        input: '[]',
        expected: '[]',
        runnerScript:
          'const res = orderEventLoopTasks([]); return { actual: res, passed: Array.isArray(res) && res.length===0 };',
      },
    ]
  ),
  'fe-q5': jsTask(
    'function applyFunctionalUpdates(initial, updaters)',
    'Simulate React queued state updates: apply each updater function `(prev) => next` in order starting from `initial`, and return the final state.',
    'Do not skip any queued updater.',
    `function applyFunctionalUpdates(initial, updaters) {
  // TODO: reduce updaters starting from initial
}`,
    [
      {
        label: 'Three +1 increments',
        input: 'initial = 0, [p=>p+1, p=>p+1, p=>p+1]',
        expected: '3',
        runnerScript:
          'const out = applyFunctionalUpdates(0, [p=>p+1, p=>p+1, p=>p+1]); return { actual: out, passed: out === 3 };',
      },
      {
        label: 'Mixed operations',
        input: 'initial = 5, [p=>p*2, p=>p-3]',
        expected: '7',
        runnerScript:
          'const out = applyFunctionalUpdates(5, [p=>p*2, p=>p-3]); return { actual: out, passed: out === 7 };',
      },
      {
        label: 'No updaters',
        input: 'initial = 10, []',
        expected: '10',
        runnerScript:
          'const out = applyFunctionalUpdates(10, []); return { actual: out, passed: out === 10 };',
      },
    ]
  ),
  'fe-q6': jsTask(
    'function debounce(fn, delayMs)',
    'Implement `debounce(fn, delayMs)` returning a wrapper function that delays calling `fn(...args)` until `delayMs` has passed since the last call.',
    'Forward latest arguments.',
    `function debounce(fn, delayMs) {
  let timer = null;
  // TODO: clear previous timer and schedule new setTimeout
}`,
    [
      {
        label: 'Returns a function',
        input: 'typeof debounce(() => {}, 50)',
        expected: '"function"',
        runnerScript:
          'const d = debounce(() => {}, 50); return { actual: typeof d, passed: typeof d === "function" };',
      },
      {
        label: 'Does not invoke synchronously',
        input: 'Call debounced 3x immediately',
        expected: 'callCount === 0 immediately',
        runnerScript:
          'let c = 0; const d = debounce(() => { c++; }, 100); d(); d(); d(); return { actual: c, passed: c === 0 };',
      },
      {
        label: 'Cancels earlier timer (implementation check)',
        input: 'Uses clearTimeout & setTimeout',
        expected: 'true',
        runnerScript:
          'const src = debounce.toString(); const ok = src.includes("clearTimeout") && src.includes("setTimeout"); return { actual: ok, passed: ok };',
      },
    ]
  ),
  'fe-q7': jsTask(
    'function computeAspectHeight(width, widthRatio, heightRatio)',
    'Given container `width` and aspect ratio `widthRatio:heightRatio`, return the reserved height rounded to nearest integer to prevent CLS.',
    'Return 0 if widthRatio <= 0.',
    `function computeAspectHeight(width, widthRatio, heightRatio) {
  // TODO: compute Math.round(width * heightRatio / widthRatio)
}`,
    [
      {
        label: '16:9 hero image',
        input: 'width: 1600, 16:9',
        expected: '900',
        runnerScript:
          'const h = computeAspectHeight(1600, 16, 9); return { actual: h, passed: h === 900 };',
      },
      {
        label: 'Square 1:1 avatar',
        input: 'width: 256, 1:1',
        expected: '256',
        runnerScript:
          'const h = computeAspectHeight(256, 1, 1); return { actual: h, passed: h === 256 };',
      },
      {
        label: 'Zero widthRatio guard',
        input: 'width: 400, 0:9',
        expected: '0',
        runnerScript:
          'const h = computeAspectHeight(400, 0, 9); return { actual: h, passed: h === 0 };',
      },
    ]
  ),
  'fe-q8': jsTask(
    'function createsStackingContext(styles)',
    'Return `true` if a CSS style object creates a new stacking context (`transform` not `"none"`, `opacity < 1`, or `isolation === "isolate"`).',
    'Handle omitted properties safely.',
    `function createsStackingContext(styles) {
  // TODO: return boolean
}`,
    [
      {
        label: 'Opacity < 1 creates context',
        input: '{ opacity: 0.9 }',
        expected: 'true',
        runnerScript:
          'const a = createsStackingContext({ opacity: 0.9 }); return { actual: a, passed: a === true };',
      },
      {
        label: 'Transform creates context',
        input: '{ transform: "translateZ(0)" }',
        expected: 'true',
        runnerScript:
          'const a = createsStackingContext({ transform: "translateZ(0)" }); return { actual: a, passed: a === true };',
      },
      {
        label: 'Default static styles do not',
        input: '{ opacity: 1, transform: "none" }',
        expected: 'false',
        runnerScript:
          'const a = createsStackingContext({ opacity: 1, transform: "none" }); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'fe-q9': jsTask(
    'function shouldApplyResponse(requestId, latestRequestId, aborted)',
    'Prevent stale search results from overwriting newer results: return `true` only if `!aborted && requestId === latestRequestId`.',
    'Strict equality check.',
    `function shouldApplyResponse(requestId, latestRequestId, aborted) {
  // TODO: return true only for latest non-aborted request
}`,
    [
      {
        label: 'Latest completed request applies',
        input: 'shouldApplyResponse(5, 5, false)',
        expected: 'true',
        runnerScript:
          'const a = shouldApplyResponse(5, 5, false); return { actual: a, passed: a === true };',
      },
      {
        label: 'Stale request ignored',
        input: 'shouldApplyResponse(3, 5, false)',
        expected: 'false',
        runnerScript:
          'const a = shouldApplyResponse(3, 5, false); return { actual: a, passed: a === false };',
      },
      {
        label: 'Aborted request ignored',
        input: 'shouldApplyResponse(5, 5, true)',
        expected: 'false',
        runnerScript:
          'const a = shouldApplyResponse(5, 5, true); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'fe-q10': jsTask(
    'function shallowEqualProps(prev, next)',
    'Implement React.memo-style shallow prop equality using `Object.is` across own enumerable keys.',
    'Handles NaN and +0/-0 accurately.',
    `function shallowEqualProps(prev, next) {
  // TODO: compare key counts and every key via Object.is
}`,
    [
      {
        label: 'Identical primitives match',
        input: '{ a: 1, b: "x" } vs { a: 1, b: "x" }',
        expected: 'true',
        runnerScript:
          'const ok = shallowEqualProps({ a: 1, b: "x" }, { a: 1, b: "x" }); return { actual: ok, passed: ok === true };',
      },
      {
        label: 'New inline function reference differs',
        input: '{ onSave: () => {} } vs { onSave: () => {} }',
        expected: 'false',
        runnerScript:
          'const ok = shallowEqualProps({ onSave: () => {} }, { onSave: () => {} }); return { actual: ok, passed: ok === false };',
      },
      {
        label: 'NaN equals NaN with Object.is',
        input: '{ v: NaN } vs { v: NaN }',
        expected: 'true',
        runnerScript:
          'const ok = shallowEqualProps({ v: NaN }, { v: NaN }); return { actual: ok, passed: ok === true };',
      },
    ]
  ),
  'fe-q11': jsTask(
    'function getVirtualWindow(total, rowHeight, scrollTop, viewportHeight, overscan)',
    'Calculate the visible slice `{ startIndex, endIndex }` (inclusive end, clamped to `[0, total - 1]`) for a virtualized list.',
    'Subtract/add overscan safely.',
    `function getVirtualWindow(total, rowHeight, scrollTop, viewportHeight, overscan) {
  // TODO: return { startIndex, endIndex }
}`,
    [
      {
        label: 'Scrolled middle window',
        input: 'total: 1000, rowH: 40, scrollTop: 400, vh: 200, overscan: 2',
        expected: '{ startIndex: 8, endIndex: 17 }',
        runnerScript:
          'const w = getVirtualWindow(1000, 40, 400, 200, 2); return { actual: w, passed: w && w.startIndex===8 && w.endIndex===17 };',
      },
      {
        label: 'Clamps startIndex to 0',
        input: 'scrollTop: 0, overscan: 5',
        expected: 'startIndex: 0',
        runnerScript:
          'const w = getVirtualWindow(100, 50, 0, 200, 5); return { actual: w, passed: w && w.startIndex===0 && w.endIndex>=4 };',
      },
      {
        label: 'Clamps endIndex to total - 1',
        input: 'total: 10, scrollTop: 400, vh: 200, overscan: 3',
        expected: 'endIndex: 9',
        runnerScript:
          'const w = getVirtualWindow(10, 50, 400, 200, 3); return { actual: w, passed: w && w.endIndex===9 };',
      },
    ]
  ),
  'fe-q12': jsTask(
    'function escapeHtml(text)',
    'Escape untrusted user text for safe HTML display by replacing `&`, `<`, `>`, `"`, and `\'` with HTML entities.',
    'Replace & first to avoid double escaping.',
    `function escapeHtml(text) {
  // TODO: escape &, <, >, ", '
}`,
    [
      {
        label: 'Neutralizes script tag',
        input: '"<script>alert(1)</script>"',
        expected: '"&lt;script&gt;alert(1)&lt;/script&gt;"',
        runnerScript:
          'const s = escapeHtml("<script>alert(1)</script>"); return { actual: s, passed: s === "&lt;script&gt;alert(1)&lt;/script&gt;" };',
      },
      {
        label: 'Escapes quotes & ampersand',
        input: '"a & \\"b\\" \'c\'"',
        expected: '"a &amp; &quot;b&quot; &#39;c&#39;"',
        runnerScript:
          'const s = escapeHtml("a & \\"b\\" \'c\'"); return { actual: s, passed: s.includes("&amp;") && s.includes("&quot;") && !s.includes("\\"") };',
      },
      {
        label: 'Leaves plain text unchanged',
        input: '"Hello Forge"',
        expected: '"Hello Forge"',
        runnerScript:
          'const s = escapeHtml("Hello Forge"); return { actual: s, passed: s === "Hello Forge" };',
      },
    ]
  ),

  // ======================= FULL-STACK ENGINEERING (JS) =======================
  'fs-q1': jsTask(
    'function needsCorsPreflight(method, headers)',
    'Return `true` if a cross-origin fetch requires an OPTIONS preflight: `method` not in `GET`/`HEAD`/`POST`, OR any header name (lowercased) is `"authorization"` or `"content-type"` not starting with simple types.',
    'Normalize method uppercase.',
    `function needsCorsPreflight(method, headers) {
  // TODO: return boolean indicating whether CORS OPTIONS preflight is triggered
}`,
    [
      {
        label: 'PATCH with Authorization triggers preflight',
        input: '("PATCH", { Authorization: "Bearer x" })',
        expected: 'true',
        runnerScript:
          'const a = needsCorsPreflight("PATCH", { Authorization: "Bearer x" }); return { actual: a, passed: a === true };',
      },
      {
        label: 'Simple GET has no preflight',
        input: '("GET", {})',
        expected: 'false',
        runnerScript:
          'const a = needsCorsPreflight("GET", {}); return { actual: a, passed: a === false };',
      },
      {
        label: 'GET with Authorization triggers preflight',
        input: '("GET", { authorization: "Bearer token" })',
        expected: 'true',
        runnerScript:
          'const a = needsCorsPreflight("GET", { authorization: "Bearer token" }); return { actual: a, passed: a === true };',
      },
    ]
  ),
  'fs-q2': jsTask(
    'function validateSignupPayload(body)',
    'Server-side validation: return `{ valid: true }` if `body.email` contains `@` and `.`, and `body.password` has length >= 8. Otherwise return `{ valid: false, error: "..." }`.',
    'Handle null/missing fields safely.',
    `function validateSignupPayload(body) {
  // TODO: validate email and password on server
}`,
    [
      {
        label: 'Accepts valid signup',
        input: '{ email: "dev@forge.io", password: "password123" }',
        expected: '{ valid: true }',
        runnerScript:
          'const r = validateSignupPayload({ email: "dev@forge.io", password: "password123" }); return { actual: r, passed: r && r.valid === true };',
      },
      {
        label: 'Rejects short password',
        input: '{ email: "dev@forge.io", password: "123" }',
        expected: '{ valid: false, error: "..." }',
        runnerScript:
          'const r = validateSignupPayload({ email: "dev@forge.io", password: "123" }); return { actual: r, passed: r && r.valid === false && typeof r.error === "string" };',
      },
      {
        label: 'Rejects malformed email',
        input: '{ email: "bad-email", password: "password123" }',
        expected: '{ valid: false }',
        runnerScript:
          'const r = validateSignupPayload({ email: "bad-email", password: "password123" }); return { actual: r, passed: r && r.valid === false };',
      },
    ]
  ),
  'fs-q3': jsTask(
    'function buildSessionCookie(token)',
    'Return a secure Set-Cookie header string containing `sid=${token}`, `HttpOnly`, `Secure`, `SameSite=None`, and `Path=/`.',
    'Include all 4 security attributes.',
    `function buildSessionCookie(token) {
  // TODO: return Set-Cookie header string
}`,
    [
      {
        label: 'Contains HttpOnly & Secure',
        input: 'buildSessionCookie("abc123")',
        expected: 'Includes HttpOnly and Secure',
        runnerScript:
          'const c = buildSessionCookie("abc123"); return { actual: c, passed: typeof c==="string" && c.includes("sid=abc123") && /HttpOnly/i.test(c) && /Secure/i.test(c) };',
      },
      {
        label: 'Contains SameSite=None',
        input: 'buildSessionCookie("xyz")',
        expected: 'Includes SameSite=None',
        runnerScript:
          'const c = buildSessionCookie("xyz"); return { actual: c, passed: /SameSite=None/i.test(c) };',
      },
      {
        label: 'Contains Path=/',
        input: 'buildSessionCookie("tok")',
        expected: 'Includes Path=/',
        runnerScript:
          'const c = buildSessionCookie("tok"); return { actual: c, passed: /Path=\\//i.test(c) };',
      },
    ]
  ),
  'fs-q4': jsTask(
    'function optimisticToggleLike(state, serverSucceeded)',
    'Snapshot `prev = state.liked` and `prevCount = state.count`. Toggle optimistically. If `serverSucceeded` is `false`, roll back to the exact previous snapshot and return `{ ...snapshot, error: "Could not save" }`; otherwise return the toggled state.',
    'Do not mutate input state.',
    `function optimisticToggleLike(state, serverSucceeded) {
  // TODO: toggle optimistically, rollback on failure
}`,
    [
      {
        label: 'Commits toggle when server succeeds',
        input: '{ liked: false, count: 10 }, true',
        expected: '{ liked: true, count: 11 }',
        runnerScript:
          'const r = optimisticToggleLike({ liked: false, count: 10 }, true); return { actual: r, passed: r && r.liked===true && r.count===11 };',
      },
      {
        label: 'Rolls back on failure',
        input: '{ liked: false, count: 10 }, false',
        expected: '{ liked: false, count: 10, error: "..." }',
        runnerScript:
          'const r = optimisticToggleLike({ liked: false, count: 10 }, false); return { actual: r, passed: r && r.liked===false && r.count===10 && typeof r.error==="string" };',
      },
      {
        label: 'Unlikes cleanly on success',
        input: '{ liked: true, count: 5 }, true',
        expected: '{ liked: false, count: 4 }',
        runnerScript:
          'const r = optimisticToggleLike({ liked: true, count: 5 }, true); return { actual: r, passed: r && r.liked===false && r.count===4 };',
      },
    ]
  ),
  'fs-q5': jsTask(
    'function rankLeaderboard(players)',
    'Return a sorted copy of `players` (`{ name, score, timeSec }`) ordered by `score` descending, breaking ties by `timeSec` ascending (faster wins).',
    'Do not mutate input.',
    `function rankLeaderboard(players) {
  // TODO: sort by score DESC, then timeSec ASC
}`,
    [
      {
        label: 'Higher score ranks first',
        input: 'Ali(80), Sara(100)',
        expected: '["Sara", "Ali"]',
        runnerScript:
          'const res = rankLeaderboard([{name:"Ali",score:80,timeSec:10},{name:"Sara",score:100,timeSec:20}]); return { actual: res.map(x=>x.name), passed: res[0].name==="Sara" && res[1].name==="Ali" };',
      },
      {
        label: 'Faster time breaks score tie',
        input: 'Bob(90, 40s) vs Mia(90, 25s)',
        expected: '["Mia", "Bob"]',
        runnerScript:
          'const res = rankLeaderboard([{name:"Bob",score:90,timeSec:40},{name:"Mia",score:90,timeSec:25}]); return { actual: res.map(x=>x.name), passed: res[0].name==="Mia" && res[1].name==="Bob" };',
      },
      {
        label: 'Does not mutate input',
        input: 'First element remains original',
        expected: '"Ali"',
        runnerScript:
          'const src = [{name:"Ali",score:10,timeSec:5},{name:"Zoe",score:99,timeSec:5}]; rankLeaderboard(src); return { actual: src[0].name, passed: src[0].name==="Ali" };',
      },
    ]
  ),
  'fs-q6': jsTask(
    'function findLeakedViteSecrets(envKeys)',
    'Return all env variable names starting with `VITE_` that contain secret keywords (`SECRET`, `PRIVATE`, `TOKEN`, or `PASSWORD`, case-insensitive).',
    'Flag only VITE_* keys.',
    `function findLeakedViteSecrets(envKeys) {
  // TODO: filter keys starting with VITE_ and matching secret words
}`,
    [
      {
        label: 'Catches VITE_STRIPE_SECRET_KEY',
        input: '["VITE_STRIPE_SECRET_KEY", "STRIPE_SECRET_KEY", "VITE_APP_NAME"]',
        expected: '["VITE_STRIPE_SECRET_KEY"]',
        runnerScript:
          'const res = findLeakedViteSecrets(["VITE_STRIPE_SECRET_KEY", "STRIPE_SECRET_KEY", "VITE_APP_NAME"]); return { actual: res, passed: res.length===1 && res[0]==="VITE_STRIPE_SECRET_KEY" };',
      },
      {
        label: 'Allows safe server-only secrets',
        input: '["DB_PASSWORD", "API_TOKEN"]',
        expected: '[]',
        runnerScript:
          'const res = findLeakedViteSecrets(["DB_PASSWORD", "API_TOKEN"]); return { actual: res, passed: res.length===0 };',
      },
      {
        label: 'Detects private token in VITE_',
        input: '["VITE_GH_TOKEN"]',
        expected: '["VITE_GH_TOKEN"]',
        runnerScript:
          'const res = findLeakedViteSecrets(["VITE_GH_TOKEN"]); return { actual: res, passed: res[0]==="VITE_GH_TOKEN" };',
      },
    ]
  ),
  'fs-q7': jsTask(
    'function verifyOAuthState(expectedState, receivedState)',
    'Return `true` ONLY when both values are non-empty strings of identical length and equal character-by-character (using constant-time XOR accumulation).',
    'Reject empty or mismatched types.',
    `function verifyOAuthState(expectedState, receivedState) {
  // TODO: check non-empty strings, equal length, constant-time compare
}`,
    [
      {
        label: 'Matching state accepted',
        input: '("abc123", "abc123")',
        expected: 'true',
        runnerScript:
          'const a = verifyOAuthState("abc123", "abc123"); return { actual: a, passed: a === true };',
      },
      {
        label: 'Mismatched state rejected',
        input: '("abc123", "abc124")',
        expected: 'false',
        runnerScript:
          'const a = verifyOAuthState("abc123", "abc124"); return { actual: a, passed: a === false };',
      },
      {
        label: 'Empty state rejected',
        input: '("", "")',
        expected: 'false',
        runnerScript:
          'const a = verifyOAuthState("", ""); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'fs-q8': jsTask(
    'function applyServerMove(state, input)',
    'Server-authoritative game move: ignore any `score`/`points` sent inside `input`. Only apply `dx`/`dy` clamped to `[-1, 1]` and position clamped inside `[0, 10]`. Return `{ x, y, score: state.score }`.',
    'Never trust client-supplied score.',
    `function applyServerMove(state, input) {
  // TODO: clamp dx/dy to [-1, 1], clamp x/y to [0, 10], preserve server score
}`,
    [
      {
        label: 'Ignores forged client score',
        input: 'input: { dx: 1, dy: 0, score: 99999 }',
        expected: 'x: 1, y: 0, score: 10',
        runnerScript:
          'const s = applyServerMove({ x: 0, y: 0, score: 10 }, { dx: 1, dy: 0, score: 99999 }); return { actual: s, passed: s && s.x===1 && s.y===0 && s.score===10 };',
      },
      {
        label: 'Clamps illegal teleport speed',
        input: 'input: { dx: 50, dy: -50 } from (5,5)',
        expected: 'x: 6, y: 4',
        runnerScript:
          'const s = applyServerMove({ x: 5, y: 5, score: 0 }, { dx: 50, dy: -50 }); return { actual: s, passed: s && s.x===6 && s.y===4 };',
      },
      {
        label: 'Clamps to arena walls [0, 10]',
        input: 'input: { dx: -1, dy: 1 } from (0,10)',
        expected: 'x: 0, y: 10',
        runnerScript:
          'const s = applyServerMove({ x: 0, y: 10, score: 0 }, { dx: -1, dy: 1 }); return { actual: s, passed: s && s.x===0 && s.y===10 };',
      },
    ]
  ),
  'fs-q9': jsTask(
    'function getDisplayName(row)',
    'Expand-and-contract reader helper: return `row.display_name` if non-empty, otherwise fall back to `row.full_name`, or `"Anonymous"` if both are missing.',
    'Trim whitespace cleanly.',
    `function getDisplayName(row) {
  // TODO: prefer display_name, fallback to full_name, else "Anonymous"
}`,
    [
      {
        label: 'Prefers new column',
        input: '{ display_name: "New", full_name: "Old" }',
        expected: '"New"',
        runnerScript:
          'const r = getDisplayName({ display_name: "New", full_name: "Old" }); return { actual: r, passed: r === "New" };',
      },
      {
        label: 'Falls back to legacy column',
        input: '{ display_name: "", full_name: "Legacy Name" }',
        expected: '"Legacy Name"',
        runnerScript:
          'const r = getDisplayName({ display_name: "", full_name: "Legacy Name" }); return { actual: r, passed: r === "Legacy Name" };',
      },
      {
        label: 'Defaults to Anonymous',
        input: '{}',
        expected: '"Anonymous"',
        runnerScript:
          'const r = getDisplayName({}); return { actual: r, passed: r === "Anonymous" };',
      },
    ]
  ),
  'fs-q10': jsTask(
    'function shouldRefreshAccessToken(expUnixSec, nowUnixSec)',
    'Return `true` if the access JWT is expired or will expire within the next 60 seconds (`expUnixSec - nowUnixSec <= 60`).',
    'Refresh proactively before expiry.',
    `function shouldRefreshAccessToken(expUnixSec, nowUnixSec) {
  // TODO: return boolean
}`,
    [
      {
        label: 'Refreshes within 60s window',
        input: 'exp: 1050, now: 1000',
        expected: 'true',
        runnerScript:
          'const a = shouldRefreshAccessToken(1050, 1000); return { actual: a, passed: a === true };',
      },
      {
        label: 'Refreshes expired token',
        input: 'exp: 900, now: 1000',
        expected: 'true',
        runnerScript:
          'const a = shouldRefreshAccessToken(900, 1000); return { actual: a, passed: a === true };',
      },
      {
        label: 'Keeps fresh token',
        input: 'exp: 1500, now: 1000',
        expected: 'false',
        runnerScript:
          'const a = shouldRefreshAccessToken(1500, 1000); return { actual: a, passed: a === false };',
      },
    ]
  ),
  'fs-q11': jsTask(
    'function processWebhookOnce(eventId, seenSet, handler)',
    'Idempotent webhook guard: if `seenSet.has(eventId)`, return `"duplicate"` without calling `handler()`. Otherwise add `eventId` to `seenSet`, invoke `handler()`, and return `"processed"`.',
    'Prevents double fulfillment.',
    `function processWebhookOnce(eventId, seenSet, handler) {
  // TODO: ensure webhook eventId is processed at most once
}`,
    [
      {
        label: 'First delivery processed',
        input: 'eventId: "evt_1"',
        expected: '"processed" (handler called 1x)',
        runnerScript:
          'const s = new Set(); let c = 0; const r = processWebhookOnce("evt_1", s, () => c++); return { actual: { r, c }, passed: r==="processed" && c===1 };',
      },
      {
        label: 'Retry ignored',
        input: 'Same eventId delivered twice',
        expected: '"duplicate" (handler called 1x)',
        runnerScript:
          'const s = new Set(); let c = 0; processWebhookOnce("evt_1", s, () => c++); const r2 = processWebhookOnce("evt_1", s, () => c++); return { actual: { r2, c }, passed: r2==="duplicate" && c===1 };',
      },
      {
        label: 'Different event runs separately',
        input: 'evt_1 and evt_2',
        expected: 'handler called 2x',
        runnerScript:
          'const s = new Set(); let c = 0; processWebhookOnce("evt_1", s, () => c++); processWebhookOnce("evt_2", s, () => c++); return { actual: c, passed: c===2 };',
      },
    ]
  ),
  'fs-q12': jsTask(
    'function getCacheControlHeader(isPrivateUserData)',
    'Return `"private, no-store"` when `isPrivateUserData` is true, or `"public, max-age=3600"` for safe public static data.',
    'Protect user dashboards from CDN caching.',
    `function getCacheControlHeader(isPrivateUserData) {
  // TODO: return safe Cache-Control directive
}`,
    [
      {
        label: 'Private dashboard disables shared cache',
        input: 'true',
        expected: '"private, no-store"',
        runnerScript:
          'const h = getCacheControlHeader(true); return { actual: h, passed: h === "private, no-store" };',
      },
      {
        label: 'Public asset cached',
        input: 'false',
        expected: '"public, max-age=3600"',
        runnerScript:
          'const h = getCacheControlHeader(false); return { actual: h, passed: h === "public, max-age=3600" };',
      },
      {
        label: 'Never returns public for private',
        input: 'true',
        expected: 'Does not contain "public"',
        runnerScript:
          'const h = getCacheControlHeader(true); return { actual: h, passed: typeof h==="string" && !h.includes("public") };',
      },
    ]
  ),
};
