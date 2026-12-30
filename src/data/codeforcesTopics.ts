export interface CfTopicGuide {
  tag: string;
  title: string;
  recognize: string;
  strategy: string[];
  complexity: string;
  pitfalls: string[];
  cppTemplate: string;
  guideUrl: string;
  guideLabel: string;
}

export const CF_TOPIC_GUIDES: Record<string, CfTopicGuide> = {
  implementation: {
    tag: 'implementation',
    title: 'Implementation & Fast I/O',
    recognize: 'The statement directly describes rules to simulate step by step without a hidden trick.',
    strategy: [
      'Read constraints carefully and map each rule straight into clean loops or helper functions.',
      'Use ios::sync_with_stdio(false); cin.tie(nullptr); for fast C++ input/output.',
      'Trace sample cases by hand and double-check off-by-one indices (0-based vs 1-based).',
    ],
    complexity: 'Typically O(N) to O(N · M) time, O(N) space',
    pitfalls: ['Forgetting to handle edge cases like N = 1 or empty strings', 'Slow endl flushing inside loops (use "\\n")'],
    cppTemplate: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t = 1;
    // cin >> t; // enable for multi-test problems
    while (t--) {
        int n; cin >> n;
        vector<int> a(n);
        for (int& x : a) cin >> x;
        cout << n << '\\n';
    }
}`,
    guideUrl: 'https://www.w3schools.com/cpp/cpp_for_loop.asp',
    guideLabel: 'W3Schools: C++ Loops & Logic',
  },
  math: {
    tag: 'math',
    title: 'Math, Modular Arithmetic & Formulas',
    recognize: 'Huge limits (10^9 to 10^18) make simulation too slow — look for a closed-form formula or parity rule.',
    strategy: [
      'Test small inputs (N = 1..6) and look for patterns, divisibility, or even/odd invariants.',
      'Always use long long for products and intermediate sums to prevent 32-bit overflow.',
      'When answers are asked modulo M (like 1e9+7), apply % M after every addition and multiplication.',
    ],
    complexity: 'Typically O(1) or O(log N) per test case',
    pitfalls: ['Integer overflow using int instead of long long', 'Negative remainders (fix with ((x % M) + M) % M)'],
    cppTemplate: `using ll = long long;
const ll MOD = 1'000'000'007;

ll mod_pow(ll base, ll exp, ll mod = MOD) {
    ll res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp & 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}`,
    guideUrl: 'https://cp-algorithms.com/algebra/binary-exp.html',
    guideLabel: 'CP-Algorithms: Binary Exponentiation',
  },
  greedy: {
    tag: 'greedy',
    title: 'Greedy Algorithms',
    recognize: 'The task asks for the minimum/maximum count or cost where choosing the best local option never hurts the future.',
    strategy: [
      'Ask: "If I swap two choices, does sorting by end time, value, or ratio strictly improve the answer?"',
      'Sort the array or use a priority_queue to always pick the optimal next candidate.',
      'Try to break your greedy rule on a tiny counterexample before coding.',
    ],
    complexity: 'Typically O(N log N) due to sorting or heap',
    pitfalls: ['Assuming greedy works without checking swap-argument proof', 'Picking wrong tie-break order during sort'],
    cppTemplate: `#include <algorithm>
#include <vector>
using namespace std;

// Example: maximum non-overlapping intervals
int maxIntervals(vector<pair<int, int>>& segs) {
    sort(segs.begin(), segs.end(), [](auto& a, auto& b) {
        return a.second < b.second; // sort by finish time
    });
    int count = 0, lastEnd = -1e9;
    for (auto [l, r] : segs) {
        if (l >= lastEnd) { count++; lastEnd = r; }
    }
    return count;
}`,
    guideUrl: 'https://usaco.guide/bronze/intro-greedy',
    guideLabel: 'USACO Guide: Greedy Intro',
  },
  'brute force': {
    tag: 'brute force',
    title: 'Brute Force & Complete Search',
    recognize: 'Small input bounds (e.g., N ≤ 20, N ≤ 1000, or small fixed answer range) allow checking every valid candidate.',
    strategy: [
      'Estimate total operations first: C++ runs roughly 10^8 simple ops per second.',
      'Loop over all pairs, triplets, permutations (next_permutation), or bitmask subsets (1 << N).',
      'Prune branches early as soon as a partial state already violates constraints.',
    ],
    complexity: 'O(N^2), O(N^3), or O(2^N) depending on bounds',
    pitfalls: ['Exceeding time limit by adding unnecessary inner loops', 'Forgetting to reset visited flags in recursion'],
    cppTemplate: `int n; // suppose n <= 20
for (int mask = 0; mask < (1 << n); ++mask) {
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        if (mask & (1 << i)) sum += a[i];
    }
    // evaluate subset sum
}`,
    guideUrl: 'https://usaco.guide/bronze/intro-complete',
    guideLabel: 'USACO Guide: Complete Search',
  },
  dp: {
    tag: 'dp',
    title: 'Dynamic Programming (DP)',
    recognize: 'Optimal substructure and overlapping subproblems — counting ways or min/max cost over prefixes, ranges, or states.',
    strategy: [
      'Define the exact meaning of dp[state] in one clear English sentence before coding.',
      'Write the recurrence transition linking smaller states to the current state.',
      'Set base cases carefully and decide iteration order (bottom-up) or memoization (top-down).',
    ],
    complexity: 'Number of states × transition cost',
    pitfalls: ['Uninitialized DP array (use -1 for uncomputed memo)', 'Overflowing sum of ways without taking % MOD'],
    cppTemplate: `// Classic 1D DP: min coins to reach target sum
const int INF = 1e9;
vector<int> dp(target + 1, INF);
dp[0] = 0;
for (int s = 1; s <= target; ++s) {
    for (int c : coins) {
        if (s >= c) dp[s] = min(dp[s], dp[s - c] + 1);
    }
}`,
    guideUrl: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html',
    guideLabel: 'CP-Algorithms: Intro to DP',
  },
  'binary search': {
    tag: 'binary search',
    title: 'Binary Search (Value & Answer)',
    recognize: 'Sorted data or a monotonic yes/no predicate (e.g., "can we achieve X?" stays true after a threshold).',
    strategy: [
      'Identify the monotonic check(mid) function returning true/false.',
      'Use lo/hi invariants carefully so every step strictly shrinks the search range.',
      'Use std::lower_bound / std::upper_bound when searching sorted STL vectors.',
    ],
    complexity: 'O(log(Range) · CheckCost)',
    pitfalls: ['Infinite loops from mid rounding (lo = mid vs mid + 1)', 'Overflow in (lo + hi) / 2 (use lo + (hi - lo) / 2)'],
    cppTemplate: `long long lo = 0, hi = 1e18;
while (lo < hi) {
    long long mid = lo + (hi - lo) / 2;
    if (can(mid)) hi = mid;      // feasible -> try smaller
    else lo = mid + 1;           // infeasible -> need larger
}
// lo is the minimum feasible answer`,
    guideUrl: 'https://usaco.guide/silver/binary-search',
    guideLabel: 'USACO Guide: Binary Search',
  },
  sortings: {
    tag: 'sortings',
    title: 'Sorting & Custom Comparators',
    recognize: 'Order does not matter, or arranging elements reveals adjacent pairs, medians, or sweep-line events.',
    strategy: [
      'Sort with std::sort and inspect neighbors a[i] and a[i-1] or extremes a[0] and a[n-1].',
      'Write strict weak ordering comparators (use <, never <=).',
      'Pair values with their original indices when you must restore input order later.',
    ],
    complexity: 'O(N log N) time',
    pitfalls: ['Using <= inside a sort comparator causes undefined behavior', 'Forgetting std::sort on C++ arrays needs a + n'],
    cppTemplate: `vector<pair<int, int>> items(n);
for (int i = 0; i < n; ++i) {
    cin >> items[i].first;
    items[i].second = i; // original index
}
sort(items.begin(), items.end());`,
    guideUrl: 'https://www.w3schools.com/cpp/cpp_algorithms.asp',
    guideLabel: 'W3Schools: C++ Algorithms & Sort',
  },
  strings: {
    tag: 'strings',
    title: 'Strings & Character Processing',
    recognize: 'Tasks operating on words, palindromes, prefixes/suffixes, anagrams, or frequency counts of a..z.',
    strategy: [
      'Count lowercase letters in a fixed vector<int> freq(26, 0) using c - \'a\'.',
      'Check palindromes or matching substrings using two indices from both ends.',
      'For heavy string matching, learn prefix-function (KMP), Z-function, or rolling hashes.',
    ],
    complexity: 'O(|S|) linear scan for most patterns',
    pitfalls: ['Repeatedly concatenating s = s + c instead of s += c (causes O(N^2))', 'Mixing uppercase and lowercase ASCII offsets'],
    cppTemplate: `string s; cin >> s;
int freq[26] = {};
for (char c : s) freq[c - 'a']++;

bool isPal = true;
for (int l = 0, r = (int)s.size() - 1; l < r; ++l, --r) {
    if (s[l] != s[r]) { isPal = false; break; }
}`,
    guideUrl: 'https://www.w3schools.com/cpp/cpp_strings.asp',
    guideLabel: 'W3Schools: C++ Strings',
  },
  'data structures': {
    tag: 'data structures',
    title: 'STL Data Structures & Range Queries',
    recognize: 'Dynamic insertions, deletions, lookups, prefix sums, or range min/max/sum queries under tight time limits.',
    strategy: [
      'Pick the lightest tool needed: prefix sums -> set/map -> Fenwick (BIT) -> Segment Tree.',
      'Prefer std::vector + sort over std::set when data is static (faster cache locality).',
      'For hash maps under Codeforces anti-hash tests, add a custom splitmix64 hash.',
    ],
    complexity: 'O(log N) per update/query typically',
    pitfalls: ['unordered_map hacked to O(N^2) on Codeforces without custom hash', 'Confusing lower_bound method on set vs std::lower_bound'],
    cppTemplate: `struct Fenwick {
    int n; vector<long long> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (; i <= n; i += i & -i) bit[i] += delta;
    }
    long long sum(int i) {
        long long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};`,
    guideUrl: 'https://www.w3schools.com/cpp/cpp_vectors.asp',
    guideLabel: 'W3Schools: C++ Vectors & STL',
  },
  'two pointers': {
    tag: 'two pointers',
    title: 'Two Pointers & Sliding Window',
    recognize: 'Find the longest/shortest contiguous subarray or pair matching a monotonic sum/distinct condition.',
    strategy: [
      'Keep window [l, r]: expand r every loop step to include new elements.',
      'While the window violates the constraint (or stays valid), shrink l forward.',
      'Update the best answer cleanly once the invariant holds.',
    ],
    complexity: 'O(N) because both pointers only move forward',
    pitfalls: ['Using two pointers when negative numbers break monotonicity', 'Off-by-one window length (r - l + 1)'],
    cppTemplate: `// Longest subarray with sum <= K (non-negative values)
long long sum = 0;
int l = 0, best = 0;
for (int r = 0; r < n; ++r) {
    sum += a[r];
    while (sum > K) sum -= a[l++];
    best = max(best, r - l + 1);
}`,
    guideUrl: 'https://usaco.guide/silver/two-pointers',
    guideLabel: 'USACO Guide: Two Pointers',
  },
  graphs: {
    tag: 'graphs',
    title: 'Graphs, DFS & BFS',
    recognize: 'Nodes/cities connected by edges/roads — reachability, connected components, cycles, or unweighted shortest paths.',
    strategy: [
      'Store sparse graphs in adjacency lists: vector<vector<int>> adj(n + 1).',
      'Use BFS for minimum number of edges (shortest path in unweighted graphs).',
      'Use DFS for components, topological ordering, cycle detection, and subtree logic.',
    ],
    complexity: 'O(V + E) time and space',
    pitfalls: ['Forgetting to push undirected edges in both directions (u->v and v->u)', 'Not marking nodes visited when pushing to BFS queue'],
    cppTemplate: `vector<vector<int>> adj(n + 1);
vector<int> dist(n + 1, -1);
queue<int> q;
dist[start] = 0;
q.push(start);
while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
        if (dist[v] == -1) {
            dist[v] = dist[u] + 1;
            q.push(v);
        }
    }
}`,
    guideUrl: 'https://cp-algorithms.com/graph/breadth-first-search.html',
    guideLabel: 'CP-Algorithms: BFS & Graphs',
  },
  'dfs and similar': {
    tag: 'dfs and similar',
    title: 'DFS & Recursive Traversal',
    recognize: 'Explore connected regions on grids/graphs, detect cycles, or compute subtree aggregates.',
    strategy: [
      'Write a clean recursive dfs(u) or iterative stack when N can reach 2e5.',
      'For 2D grids, use dx/dy direction arrays ({1,-1,0,0}, {0,0,1,-1}).',
      'Mark visited immediately on entry to prevent infinite recursion.',
    ],
    complexity: 'O(V + E) or O(Rows · Cols)',
    pitfalls: ['Stack overflow on deep path graphs with small system stack', 'Forgetting grid boundary checks'],
    cppTemplate: `void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    for (int v : adj[u]) {
        if (!vis[v]) dfs(v, adj, vis);
    }
}`,
    guideUrl: 'https://cp-algorithms.com/graph/depth-first-search.html',
    guideLabel: 'CP-Algorithms: Depth-First Search',
  },
  trees: {
    tag: 'trees',
    title: 'Trees & Subtree DP',
    recognize: 'Connected graph with N nodes and exactly N - 1 edges (zero cycles, unique path between any pair).',
    strategy: [
      'Root the tree at node 1 and pass the parent p into dfs(u, p) — no visited array needed!',
      'Compute subtree sizes, depths, or tree DP on the post-order return path.',
      'For path queries, use Binary Lifting (LCA) or Euler Tour + Fenwick/Segment Tree.',
    ],
    complexity: 'O(N) for DFS/DP, O(N log N) for LCA',
    pitfalls: ['Traversing back to parent p infinitely', 'Confusing leaf detection at root when root has degree 1'],
    cppTemplate: `void dfs(int u, int p, const vector<vector<int>>& adj, vector<int>& sub) {
    sub[u] = 1;
    for (int v : adj[u]) {
        if (v == p) continue;
        dfs(v, u, adj, sub);
        sub[u] += sub[v];
    }
}`,
    guideUrl: 'https://usaco.guide/silver/intro-tree',
    guideLabel: 'USACO Guide: Tree Basics',
  },
  'shortest paths': {
    tag: 'shortest paths',
    title: 'Shortest Paths (Dijkstra)',
    recognize: 'Weighted edges requiring the minimum total cost from a source to one or all destinations.',
    strategy: [
      'For non-negative weights, run Dijkstra using a min priority_queue.',
      'Skip stale heap entries with if (d != dist[u]) continue;.',
      'For small N (≤ 500) needing all-pairs distances, Floyd-Warshall takes just 3 loops.',
    ],
    complexity: 'O((V + E) log V) with Dijkstra',
    pitfalls: ['Using int instead of long long for INF / dist[]', 'Using Dijkstra when negative edge weights exist'],
    cppTemplate: `const long long INF = 4e18;
vector<long long> dist(n + 1, INF);
priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
dist[src] = 0; pq.push({0, src});
while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d != dist[u]) continue;
    for (auto [v, w] : adj[u]) {
        if (d + w < dist[v]) {
            dist[v] = d + w;
            pq.push({dist[v], v});
        }
    }
}`,
    guideUrl: 'https://cp-algorithms.com/graph/dijkstra_sparse.html',
    guideLabel: 'CP-Algorithms: Dijkstra',
  },
  dsu: {
    tag: 'dsu',
    title: 'Disjoint Set Union (DSU)',
    recognize: 'Merge components dynamically and answer "are A and B in the same group?" or build Minimum Spanning Trees.',
    strategy: [
      'Combine path compression in find() with union-by-size for near-constant amortized speed.',
      'Track extra component data (size, min, sum) on root nodes when merging.',
      'Sort edges by weight and call unite() to implement Kruskal MST.',
    ],
    complexity: 'O(α(N)) amortized per operation',
    pitfalls: ['Updating metadata on non-root indices instead of find(x)', 'Forgetting to guard if (a == b) return false;'],
    cppTemplate: `struct DSU {
    vector<int> p, sz;
    DSU(int n) : p(n + 1), sz(n + 1, 1) { iota(p.begin(), p.end(), 0); }
    int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        p[b] = a; sz[a] += sz[b];
        return true;
    }
};`,
    guideUrl: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html',
    guideLabel: 'CP-Algorithms: DSU',
  },
  bitmasks: {
    tag: 'bitmasks',
    title: 'Bitmasks & Bitwise Operations',
    recognize: 'XOR, AND, OR operations, powers of 2, or subset states with N ≤ 20.',
    strategy: [
      'Analyze each bit position 0..30 independently — bits rarely interact in AND/OR/XOR.',
      'Use GCC builtins: __builtin_popcountll(x) and __builtin_ctzll(x).',
      'Always use 1LL << b instead of 1 << b for shifts ≥ 31.',
    ],
    complexity: 'O(30 · N) or O(N)',
    pitfalls: ['Bitwise operator precedence (& binds looser than ==! Always add parentheses)', 'Shifting a 32-bit int past bit 30'],
    cppTemplate: `// Check if bit b is set (safe for 64-bit)
bool hasBit(long long x, int b) {
    return (x & (1LL << b)) != 0;
}
int countOnes(long long x) {
    return __builtin_popcountll(x);
}`,
    guideUrl: 'https://cp-algorithms.com/algebra/bit-manipulation.html',
    guideLabel: 'CP-Algorithms: Bit Manipulation',
  },
  'number theory': {
    tag: 'number theory',
    title: 'Number Theory (GCD, Primes, Sieve)',
    recognize: 'Prime factorization, divisors, GCD/LCM, coprime pairs, or modular inverses.',
    strategy: [
      'Use std::gcd(a, b) and compute LCM safely as a / gcd(a, b) * b.',
      'Factor a single number in O(sqrt(N)) or run a Sieve of Eratosthenes for all primes ≤ N.',
      'Remember prime modulus inverse: inv(a) = mod_pow(a, MOD - 2).',
    ],
    complexity: 'O(sqrt(N)) factoring, O(N log log N) sieve',
    pitfalls: ['Computing a * b / gcd(a, b) overflows before dividing', 'Not guarding 1 as non-prime'],
    cppTemplate: `vector<bool> sieve(int n) {
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = isPrime[1] = false;
    for (int i = 2; 1LL * i * i <= n; ++i)
        if (isPrime[i])
            for (int j = i * i; j <= n; j += i)
                isPrime[j] = false;
    return isPrime;
}`,
    guideUrl: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html',
    guideLabel: 'CP-Algorithms: Sieve of Eratosthenes',
  },
  'constructive algorithms': {
    tag: 'constructive algorithms',
    title: 'Constructive Algorithms',
    recognize: '"Build any valid array/string/permutation satisfying these constraints, or print -1."',
    strategy: [
      'Start with the simplest extreme construction (sorted, alternating, all 1s, mirror pairs).',
      'Identify necessary impossibility conditions first (parity, min/max sum bounds).',
      'Verify your built output actually satisfies every rule on small random tests.',
    ],
    complexity: 'Usually O(N) construction time',
    pitfalls: ['Missing a boundary case like N = 2 or N = 3', 'Printing duplicate values when a permutation is required'],
    cppTemplate: `// Alternating permutation construction pattern
vector<int> ans;
for (int i = 2; i <= n; i += 2) ans.push_back(i);
for (int i = 1; i <= n; i += 2) ans.push_back(i);`,
    guideUrl: 'https://codeforces.com/blog/entry/89217',
    guideLabel: 'Codeforces: Constructive Patterns',
  },
  combinatorics: {
    tag: 'combinatorics',
    title: 'Combinatorics (nCr & Counting)',
    recognize: 'Count the number of valid arrangements, subsets, or paths modulo 1e9+7 or 998244353.',
    strategy: [
      'Precompute fact[i] and invFact[i] up to maxN in O(N) time.',
      'Apply nCr(n, r) = fact[n] * invFact[r] % M * invFact[n-r] % M.',
      'Look for inclusion-exclusion or counting the complement (total - bad).',
    ],
    complexity: 'O(N) precomputation, O(1) per nCr query',
    pitfalls: ['Forgetting to check r < 0 || r > n (return 0)', 'Using wrong MOD constant (1e9+7 vs 998244353)'],
    cppTemplate: `long long nCr(int n, int r, const vector<long long>& fact,
              const vector<long long>& invFact, long long MOD) {
    if (r < 0 || r > n) return 0;
    return fact[n] * invFact[r] % MOD * invFact[n - r] % MOD;
}`,
    guideUrl: 'https://cp-algorithms.com/combinatorics/binomial-coefficients.html',
    guideLabel: 'CP-Algorithms: Binomial Coefficients',
  },
  games: {
    tag: 'games',
    title: 'Game Theory (Nim & Winning States)',
    recognize: 'Two optimal players taking turns; predict who wins ("First" or "Second").',
    strategy: [
      'Classify states as Winning (can move to a Losing state) or Losing (all moves lead to Winning).',
      'Compute small N outcomes with brute-force memoization to spot parity or XOR patterns.',
      'For independent Nim piles, the first player wins iff XOR of all pile sizes != 0.',
    ],
    complexity: 'Often O(N) invariant check',
    pitfalls: ['Missing base terminal state (when no move is possible)', 'Misreading misère play (last move loses vs wins)'],
    cppTemplate: `int xorSum = 0;
for (int pile : piles) xorSum ^= pile;
cout << (xorSum != 0 ? "First\\n" : "Second\\n");`,
    guideUrl: 'https://cp-algorithms.com/game_theory/sprague-grundy-nim.html',
    guideLabel: 'CP-Algorithms: Nim & Grundy',
  },
  geometry: {
    tag: 'geometry',
    title: 'Computational Geometry',
    recognize: 'Points, segments, triangles, circles, slopes, distances, or convex hulls.',
    strategy: [
      'Avoid floating-point division whenever possible — use squared distances and cross products.',
      'Represent points with long long (x, y) to stay 100% exact.',
      'When floats are required, compare with EPS (1e-9) and print with fixed << setprecision(10).',
    ],
    complexity: 'O(1) formulas to O(N log N) convex hull',
    pitfalls: ['Precision errors from sqrt() or slope division by zero', 'Forgetting long double for sensitive area problems'],
    cppTemplate: `struct Pt { long long x, y; };
long long cross(Pt a, Pt b, Pt c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}
long long dist2(Pt a, Pt b) {
    long long dx = a.x - b.x, dy = a.y - b.y;
    return dx * dx + dy * dy;
}`,
    guideUrl: 'https://cp-algorithms.com/geometry/basic-geometry.html',
    guideLabel: 'CP-Algorithms: Basic Geometry',
  },
};

export function getTopicGuide(tag: string): CfTopicGuide {
  const key = tag.toLowerCase().trim();
  const exact = CF_TOPIC_GUIDES[key];
  if (exact) return exact;

  return {
    tag: key,
    title: key.replace(/\b\w/g, (ch) => ch.toUpperCase()),
    recognize: `This problem uses "${key}" techniques commonly featured in rated Codeforces C++ rounds.`,
    strategy: [
      'Inspect the constraints first to determine the required time complexity (O(N), O(N log N), or O(N^2)).',
      'Break the problem into a smaller invariant or helper function and verify against every sample case.',
      'Use STL containers and fast C++20 I/O, then stress-test edge cases (min/max values, duplicates).',
    ],
    complexity: 'Choose complexity to fit ≤ 10^8 operations/sec in C++',
    pitfalls: ['32-bit integer overflow (use long long)', 'Forgetting edge cases like N = 1 or disconnected inputs'],
    cppTemplate: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // Solve "${key}" task here
}`,
    guideUrl: 'https://cp-algorithms.com/',
    guideLabel: 'CP-Algorithms Reference',
  };
}

export function getCodeforcesRatingMeta(rating: number): {
  label: string;
  colorClass: string;
  bgClass: string;
} {
  if (rating < 1200)
    return { label: 'Newbie', colorClass: 'text-zinc-300', bgClass: 'bg-zinc-500/15 border-zinc-500/35' };
  if (rating < 1400)
    return { label: 'Pupil', colorClass: 'text-emerald-300', bgClass: 'bg-emerald-500/15 border-emerald-500/35' };
  if (rating < 1600)
    return { label: 'Specialist', colorClass: 'text-cyan-300', bgClass: 'bg-cyan-500/15 border-cyan-500/35' };
  if (rating < 1900)
    return { label: 'Expert', colorClass: 'text-sky-300', bgClass: 'bg-sky-500/15 border-sky-500/35' };
  if (rating < 2100)
    return { label: 'Candidate Master', colorClass: 'text-violet-300', bgClass: 'bg-violet-500/15 border-violet-500/35' };
  if (rating < 2400)
    return { label: 'Master', colorClass: 'text-amber-300', bgClass: 'bg-amber-500/15 border-amber-500/35' };
  return { label: 'Grandmaster', colorClass: 'text-red-300', bgClass: 'bg-red-500/15 border-red-500/35' };
}
