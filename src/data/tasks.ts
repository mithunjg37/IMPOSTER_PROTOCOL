import type { CodingTask, ProgrammingLanguage } from '../types/game';

function buildStarter(
  py: string,
  js: string,
  cpp: string,
  java: string
): Record<ProgrammingLanguage, string> {
  return {
    python: py,
    javascript: js,
    cpp,
    java,
  };
}

export const CODING_TASKS: CodingTask[] = [
  // ROUND 1
  {
    id: 'R1-T1',
    round: 1,
    stationSlot: 0,
    title: 'Telemetry Packet Parity Check',
    sectorTag: 'SECTOR ALPHA // UPLINK',
    difficulty: 'CALIBRATION',
    points: 200,
    description: 'Validate incoming orbital telemetry frames by counting set bits and verifying even parity.',
    problemStatement:
      'Given an array of integer telemetry readings, return the count of readings whose binary representation has an EVEN number of 1-bits (popcount % 2 == 0).',
    sampleInput: '[5, 7, 12, 3, 9]',
    expectedOutput: '4',
    validationKeywords: ['%', '2', 'count', 'return'],
    simulatedRuntimeMs: 42,
    starterCode: buildStarter(
      `def verify_parity(packets):\n    count = 0\n    for p in packets:\n        if bin(p).count("1") % 2 == 0:\n            count += 1\n    return count\n\nprint(verify_parity([5, 7, 12, 3, 9]))`,
      `function verifyParity(packets) {\n  let count = 0;\n  for (const p of packets) {\n    const bits = p.toString(2).split('1').length - 1;\n    if (bits % 2 === 0) count++;\n  }\n  return count;\n}\n\nconsole.log(verifyParity([5, 7, 12, 3, 9]));`,
      `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint verifyParity(const vector<int>& packets) {\n  int count = 0;\n  for (int p : packets) {\n    if (__builtin_popcount(p) % 2 == 0) count++;\n  }\n  return count;\n}\n\nint main() {\n  cout << verifyParity({5, 7, 12, 3, 9}) << endl;\n}`,
      `public class Solution {\n  public static int verifyParity(int[] packets) {\n    int count = 0;\n    for (int p : packets) {\n      if (Integer.bitCount(p) % 2 == 0) count++;\n    }\n    return count;\n  }\n}`
    ),
  },
  {
    id: 'R1-T2',
    round: 1,
    stationSlot: 1,
    title: 'Thruster Fuel Window Balance',
    sectorTag: 'SECTOR BETA // PROPULSION',
    difficulty: 'DIAGNOSTIC',
    points: 250,
    description: 'Find the maximum stabilized burn window across consecutive thruster telemetry intervals.',
    problemStatement:
      'Given an integer array of burn deltas and window size k = 3, compute the maximum sum of any contiguous subarray of length k.',
    sampleInput: 'deltas = [12, -4, 18, 9, -2, 15], k = 3',
    expectedOutput: '26',
    validationKeywords: ['for', 'max', 'return'],
    simulatedRuntimeMs: 56,
    starterCode: buildStarter(
      `def max_burn_window(deltas, k=3):\n    curr = sum(deltas[:k])\n    best = curr\n    for i in range(k, len(deltas)):\n        curr += deltas[i] - deltas[i - k]\n        best = max(best, curr)\n    return best\n\nprint(max_burn_window([12, -4, 18, 9, -2, 15], 3))`,
      `function maxBurnWindow(deltas, k = 3) {\n  let curr = deltas.slice(0, k).reduce((a, b) => a + b, 0);\n  let best = curr;\n  for (let i = k; i < deltas.length; i++) {\n    curr += deltas[i] - deltas[i - k];\n    best = Math.max(best, curr);\n  }\n  return best;\n}\n\nconsole.log(maxBurnWindow([12, -4, 18, 9, -2, 15], 3));`,
      `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint maxBurnWindow(const vector<int>& d, int k) {\n  int curr = 0;\n  for (int i = 0; i < k; ++i) curr += d[i];\n  int best = curr;\n  for (int i = k; i < (int)d.size(); ++i) {\n    curr += d[i] - d[i - k];\n    best = max(best, curr);\n  }\n  return best;\n}`,
      `public class Solution {\n  public static int maxBurnWindow(int[] d, int k) {\n    int curr = 0;\n    for (int i = 0; i < k; i++) curr += d[i];\n    int best = curr;\n    for (int i = k; i < d.length; i++) {\n      curr += d[i] - d[i - k];\n      best = Math.max(best, curr);\n    }\n    return best;\n  }\n}`
    ),
  },
  {
    id: 'R1-T3',
    round: 1,
    stationSlot: 2,
    title: 'Airlock Beacon Frequency Filter',
    sectorTag: 'SECTOR GAMMA // SECURITY',
    difficulty: 'CRITICAL',
    points: 300,
    description: 'Isolate anomalous duplicate distress pings emitted within the same relay cycle.',
    problemStatement:
      'Given a sorted list of relay signal IDs, return the first duplicate ID that indicates a spoofed transceiver, or -1 if all signals are unique.',
    sampleInput: '[104, 118, 129, 129, 144, 160]',
    expectedOutput: '129',
    validationKeywords: ['return', '129', 'for'],
    simulatedRuntimeMs: 38,
    starterCode: buildStarter(
      `def find_spoofed_beacon(ids):\n    for i in range(1, len(ids)):\n        if ids[i] == ids[i - 1]:\n            return ids[i]\n    return -1\n\nprint(find_spoofed_beacon([104, 118, 129, 129, 144, 160]))`,
      `function findSpoofedBeacon(ids) {\n  for (let i = 1; i < ids.length; i++) {\n    if (ids[i] === ids[i - 1]) return ids[i];\n  }\n  return -1;\n}\n\nconsole.log(findSpoofedBeacon([104, 118, 129, 129, 144, 160]));`,
      `#include <vector>\nusing namespace std;\nint findSpoofedBeacon(const vector<int>& ids) {\n  for (size_t i = 1; i < ids.size(); ++i) {\n    if (ids[i] == ids[i - 1]) return ids[i];\n  }\n  return -1;\n}`,
      `public class Solution {\n  public static int findSpoofedBeacon(int[] ids) {\n    for (int i = 1; i < ids.length; i++) {\n      if (ids[i] == ids[i - 1]) return ids[i];\n    }\n    return -1;\n  }\n}`
    ),
  },

  // ROUND 2
  {
    id: 'R2-T1',
    round: 2,
    stationSlot: 0,
    title: 'Cryo Valve Pressure Merge',
    sectorTag: 'SECTOR ALPHA // CRYO',
    difficulty: 'CALIBRATION',
    points: 220,
    description: 'Merge overlapping pressure alert intervals from twin manifold sensors.',
    problemStatement:
      'Given intervals [[1,4],[2,6],[8,10],[9,12]], merge all overlapping intervals and return the number of consolidated alert windows.',
    sampleInput: '[[1,4],[2,6],[8,10],[9,12]]',
    expectedOutput: '2',
    validationKeywords: ['sort', 'return', 'merged'],
    simulatedRuntimeMs: 61,
    starterCode: buildStarter(
      `def count_merged_alerts(intervals):\n    intervals.sort()\n    merged = [intervals[0]]\n    for start, end in intervals[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return len(merged)`,
      `function countMergedAlerts(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const merged = [intervals[0]];\n  for (let i = 1; i < intervals.length; i++) {\n    const [s, e] = intervals[i];\n    if (s <= merged[merged.length - 1][1]) {\n      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);\n    } else {\n      merged.push([s, e]);\n    }\n  }\n  return merged.length;\n}`,
      `// Merge overlapping intervals and return consolidated count\nint countMergedAlerts(vector<pair<int,int>>& iv) {\n  sort(iv.begin(), iv.end());\n  vector<pair<int,int>> merged{iv[0]};\n  for (size_t i = 1; i < iv.size(); ++i) {\n    if (iv[i].first <= merged.back().second)\n      merged.back().second = max(merged.back().second, iv[i].second);\n    else merged.push_back(iv[i]);\n  }\n  return merged.size();\n}`,
      `// Sort by start and merge overlapping intervals\n// Return merged.size()`
    ),
  },
  {
    id: 'R2-T2',
    round: 2,
    stationSlot: 1,
    title: 'Subspace Cipher Key Rotation',
    sectorTag: 'SECTOR BETA // CRYPTO',
    difficulty: 'DIAGNOSTIC',
    points: 280,
    description: 'Verify whether an intercepted access token is a valid cyclic rotation of the master key.',
    problemStatement:
      'Given key = "ORBITAL7" and token = "TAL7ORBI", return true if token is a cyclic rotation of key.',
    sampleInput: 'key = "ORBITAL7", token = "TAL7ORBI"',
    expectedOutput: 'true',
    validationKeywords: ['return', 'length', 'key'],
    simulatedRuntimeMs: 34,
    starterCode: buildStarter(
      `def is_valid_rotation(key, token):\n    return len(key) == len(token) and token in (key + key)\n\nprint(is_valid_rotation("ORBITAL7", "TAL7ORBI"))`,
      `function isValidRotation(key, token) {\n  return key.length === token.length && (key + key).includes(token);\n}`,
      `bool isValidRotation(string key, string token) {\n  return key.size() == token.size() && (key + key).find(token) != string::npos;\n}`,
      `public static boolean isValidRotation(String key, String token) {\n  return key.length() == token.length() && (key + key).contains(token);\n}`
    ),
  },
  {
    id: 'R2-T3',
    round: 2,
    stationSlot: 2,
    title: 'Reactor Coolant Grid Pathing',
    sectorTag: 'SECTOR GAMMA // CORE',
    difficulty: 'CRITICAL',
    points: 340,
    description: 'Calculate minimum thermal resistance along coolant pipes from top-left to bottom-right.',
    problemStatement:
      'Given grid [[1,3,1],[1,5,1],[4,2,1]], compute minimum path sum moving only right or down.',
    sampleInput: '[[1,3,1],[1,5,1],[4,2,1]]',
    expectedOutput: '7',
    validationKeywords: ['dp', 'min', 'return'],
    simulatedRuntimeMs: 74,
    starterCode: buildStarter(
      `def min_coolant_cost(grid):\n    r, c = len(grid), len(grid[0])\n    dp = [0] * c\n    for i in range(r):\n        for j in range(c):\n            if i == 0 and j == 0: dp[j] = grid[0][0]\n            elif i == 0: dp[j] = dp[j-1] + grid[i][j]\n            elif j == 0: dp[j] = dp[j] + grid[i][j]\n            else: dp[j] = min(dp[j], dp[j-1]) + grid[i][j]\n    return dp[-1]`,
      `function minCoolantCost(grid) {\n  const r = grid.length, c = grid[0].length;\n  const dp = Array(c).fill(0);\n  for (let i = 0; i < r; i++) {\n    for (let j = 0; j < c; j++) {\n      if (i === 0 && j === 0) dp[j] = grid[0][0];\n      else if (i === 0) dp[j] = dp[j - 1] + grid[i][j];\n      else if (j === 0) dp[j] = dp[j] + grid[i][j];\n      else dp[j] = Math.min(dp[j], dp[j - 1]) + grid[i][j];\n    }\n  }\n  return dp[c - 1];\n}`,
      `int minCoolantCost(vector<vector<int>>& grid) {\n  int r = grid.size(), c = grid[0].size();\n  vector<int> dp(c, 0);\n  for (int i = 0; i < r; ++i)\n    for (int j = 0; j < c; ++j)\n      dp[j] = (i==0&&j==0) ? grid[0][0] : (i==0 ? dp[j-1] : (j==0 ? dp[j] : min(dp[j], dp[j-1]))) + grid[i][j];\n  return dp[c - 1];\n}`,
      `// Dynamic programming minimum path sum\n// Expected return: 7`
    ),
  },

  // ROUND 3
  {
    id: 'R3-T1',
    round: 3,
    stationSlot: 0,
    title: 'Hull Breach Bracket Validator',
    sectorTag: 'SECTOR ALPHA // INTEGRITY',
    difficulty: 'CALIBRATION',
    points: 250,
    description: 'Validate nested bulkhead lock sequences before depressurization seals engage.',
    problemStatement:
      'Given sequence "{[()()]}", verify all bulkhead seals open and close in strict LIFO order.',
    sampleInput: '"{[()()]}"',
    expectedOutput: 'VALID',
    validationKeywords: ['stack', 'return', 'for'],
    simulatedRuntimeMs: 49,
    starterCode: buildStarter(
      `def validate_seals(seq):\n    stack = []\n    pairs = {')': '(', ']': '[', '}': '{'}\n    for ch in seq:\n        if ch in '([{': stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]: return 'BREACH'\n    return 'VALID' if not stack else 'BREACH'`,
      `function validateSeals(seq) {\n  const stack = [];\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  for (const ch of seq) {\n    if ('([{'.includes(ch)) stack.push(ch);\n    else if (stack.pop() !== pairs[ch]) return 'BREACH';\n  }\n  return stack.length === 0 ? 'VALID' : 'BREACH';\n}`,
      `// Stack-based seal delimiter validation`,
      `// Stack-based seal delimiter validation`
    ),
  },
  {
    id: 'R3-T2',
    round: 3,
    stationSlot: 1,
    title: 'Drone Relay Shortest Hop',
    sectorTag: 'SECTOR BETA // COMMS',
    difficulty: 'DIAGNOSTIC',
    points: 310,
    description: 'Compute shortest hop count between station node 0 and beacon node 4 across damaged relays.',
    problemStatement:
      'Using BFS on adjacency list {0:[1,2], 1:[3], 2:[3,4], 3:[4], 4:[]}, find minimum hops from 0 to 4.',
    sampleInput: 'nodes = 5, start = 0, target = 4',
    expectedOutput: '2',
    validationKeywords: ['queue', 'visited', 'return'],
    simulatedRuntimeMs: 65,
    starterCode: buildStarter(
      `from collections import deque\ndef min_hops(graph, start, target):\n    queue = deque([(start, 0)])\n    visited = {start}\n    while queue:\n        node, dist = queue.popleft()\n        if node == target: return dist\n        for nxt in graph[node]:\n            if nxt not in visited:\n                visited.add(nxt)\n                queue.append((nxt, dist + 1))\n    return -1`,
      `function minHops(graph, start, target) {\n  const queue = [[start, 0]];\n  const visited = new Set([start]);\n  while (queue.length) {\n    const [node, dist] = queue.shift();\n    if (node === target) return dist;\n    for (const nxt of graph[node]) {\n      if (!visited.has(nxt)) { visited.add(nxt); queue.push([nxt, dist + 1]); }\n    }\n  }\n  return -1;\n}`,
      `// BFS shortest path over relay graph`,
      `// BFS shortest path over relay graph`
    ),
  },
  {
    id: 'R3-T3',
    round: 3,
    stationSlot: 2,
    title: 'Anomaly Spike Peak Finder',
    sectorTag: 'SECTOR GAMMA // SENSORS',
    difficulty: 'CRITICAL',
    points: 360,
    description: 'Locate the dominant radiation spike peak in O(log n) sensor sweep time.',
    problemStatement:
      'Given array [2, 5, 11, 19, 14, 8, 3], find index of the peak element using binary search.',
    sampleInput: '[2, 5, 11, 19, 14, 8, 3]',
    expectedOutput: '3',
    validationKeywords: ['mid', 'while', 'return'],
    simulatedRuntimeMs: 31,
    starterCode: buildStarter(
      `def find_peak_index(arr):\n    lo, hi = 0, len(arr) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if arr[mid] < arr[mid + 1]: lo = mid + 1\n        else: hi = mid\n    return lo`,
      `function findPeakIndex(arr) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] < arr[mid + 1]) lo = mid + 1;\n    else hi = mid;\n  }\n  return lo;\n}`,
      `// Binary search peak element index`,
      `// Binary search peak element index`
    ),
  },

  // ROUND 4
  {
    id: 'R4-T1',
    round: 4,
    stationSlot: 0,
    title: 'Solar Array Load Scheduler',
    sectorTag: 'SECTOR ALPHA // POWER',
    difficulty: 'CALIBRATION',
    points: 280,
    description: 'Partition power cells into balanced capacitor banks with minimal peak difference.',
    problemStatement:
      'Given tasks [4, 8, 2, 6, 5] and 2 buses, assign tasks greedily from largest to smallest and return max bus load.',
    sampleInput: '[4, 8, 2, 6, 5]',
    expectedOutput: '13',
    validationKeywords: ['sort', 'return', 'for'],
    simulatedRuntimeMs: 53,
    starterCode: buildStarter(
      `def balance_power(loads):\n    loads.sort(reverse=True)\n    b1 = b2 = 0\n    for x in loads:\n        if b1 <= b2: b1 += x\n        else: b2 += x\n    return max(b1, b2)`,
      `function balancePower(loads) {\n  loads.sort((a, b) => b - a);\n  let b1 = 0, b2 = 0;\n  for (const x of loads) { if (b1 <= b2) b1 += x; else b2 += x; }\n  return Math.max(b1, b2);\n}`,
      `// Greedy two-bus power balancer`,
      `// Greedy two-bus power balancer`
    ),
  },
  {
    id: 'R4-T2',
    round: 4,
    stationSlot: 1,
    title: 'Quarantine Cluster Counter',
    sectorTag: 'SECTOR BETA // BIO-LAB',
    difficulty: 'DIAGNOSTIC',
    points: 350,
    description: 'Count isolated contaminated grid clusters in the 2D telemetry matrix.',
    problemStatement:
      'Count connected 4-directional components of 1s in [[1,1,0,0],[1,0,0,1],[0,0,1,1]].',
    sampleInput: '3x4 matrix with 2 islands',
    expectedOutput: '2',
    validationKeywords: ['dfs', 'return', 'for'],
    simulatedRuntimeMs: 68,
    starterCode: buildStarter(
      `def count_clusters(grid):\n    def dfs(r, c):\n        if r<0 or c<0 or r>=len(grid) or c>=len(grid[0]) or grid[r][c]==0: return\n        grid[r][c] = 0\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)): dfs(r+dr, c+dc)\n    ans = 0\n    for i in range(len(grid)):\n        for j in range(len(grid[0])):\n            if grid[i][j] == 1:\n                dfs(i, j); ans += 1\n    return ans`,
      `function countClusters(grid) {\n  const dfs = (r, c) => {\n    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] === 0) return;\n    grid[r][c] = 0;\n    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);\n  };\n  let ans = 0;\n  for (let i = 0; i < grid.length; i++) for (let j = 0; j < grid[0].length; j++) if (grid[i][j] === 1) { dfs(i, j); ans++; }\n  return ans;\n}`,
      `// DFS connected component counter`,
      `// DFS connected component counter`
    ),
  },
  {
    id: 'R4-T3',
    round: 4,
    stationSlot: 2,
    title: 'Navigational Waypoint Cycle Check',
    sectorTag: 'SECTOR GAMMA // NAV',
    difficulty: 'CRITICAL',
    points: 400,
    description: 'Detect circular autopilot routing dependencies before warp burn.',
    problemStatement:
      'Given 4 waypoints and directed edges [[0,1],[1,2],[2,0],[2,3]], return CYCLE_DETECTED if a cycle exists.',
    sampleInput: 'n=4, edges=[[0,1],[1,2],[2,0],[2,3]]',
    expectedOutput: 'CYCLE_DETECTED',
    validationKeywords: ['state', 'return', 'for'],
    simulatedRuntimeMs: 79,
    starterCode: buildStarter(
      `def detect_nav_cycle(n, edges):\n    adj = [[] for _ in range(n)]\n    for u, v in edges: adj[u].append(v)\n    state = [0]*n\n    def dfs(u):\n        state[u] = 1\n        for v in adj[u]:\n            if state[v] == 1 or (state[v] == 0 and dfs(v)): return True\n        state[u] = 2\n        return False\n    for i in range(n):\n        if state[i] == 0 and dfs(i): return "CYCLE_DETECTED"\n    return "CLEAR"`,
      `function detectNavCycle(n, edges) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) adj[u].push(v);\n  const state = Array(n).fill(0);\n  const dfs = (u) => {\n    state[u] = 1;\n    for (const v of adj[u]) if (state[v] === 1 || (state[v] === 0 && dfs(v))) return true;\n    state[u] = 2;\n    return false;\n  };\n  for (let i = 0; i < n; i++) if (state[i] === 0 && dfs(i)) return 'CYCLE_DETECTED';\n  return 'CLEAR';\n}`,
      `// 3-color DFS cycle detection`,
      `// 3-color DFS cycle detection`
    ),
  },

  // ROUND 5
  {
    id: 'R5-T1',
    round: 5,
    stationSlot: 0,
    title: 'Blackbox Log Reconstruction',
    sectorTag: 'SECTOR ALPHA // ARCHIVE',
    difficulty: 'CALIBRATION',
    points: 320,
    description: 'Reconstruct longest valid monotonic timestamp sequence from fragmented logs.',
    problemStatement:
      'Given timestamps [10, 9, 2, 5, 3, 7, 101, 18], compute length of Longest Increasing Subsequence.',
    sampleInput: '[10, 9, 2, 5, 3, 7, 101, 18]',
    expectedOutput: '4',
    validationKeywords: ['dp', 'return', 'for'],
    simulatedRuntimeMs: 84,
    starterCode: buildStarter(
      `def reconstruct_lis(nums):\n    dp = [1] * len(nums)\n    for i in range(len(nums)):\n        for j in range(i):\n            if nums[j] < nums[i]: dp[i] = max(dp[i], dp[j] + 1)\n    return max(dp)`,
      `function reconstructLIS(nums) {\n  const dp = Array(nums.length).fill(1);\n  for (let i = 0; i < nums.length; i++) for (let j = 0; j < i; j++) if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);\n  return Math.max(...dp);\n}`,
      `// O(n^2) DP longest increasing subsequence`,
      `// O(n^2) DP longest increasing subsequence`
    ),
  },
  {
    id: 'R5-T2',
    round: 5,
    stationSlot: 1,
    title: 'Escape Pod Capacity Optimization',
    sectorTag: 'SECTOR BETA // EVACUATION',
    difficulty: 'DIAGNOSTIC',
    points: 380,
    description: 'Determine minimum number of pods needed to evacuate crew weights within mass limit.',
    problemStatement:
      'Given crew weights [45, 55, 70, 80] and pod limit 100 (max 2 per pod), return minimum pods required.',
    sampleInput: 'weights=[45, 55, 70, 80], limit=100',
    expectedOutput: '3',
    validationKeywords: ['sort', 'while', 'return'],
    simulatedRuntimeMs: 47,
    starterCode: buildStarter(
      `def min_escape_pods(weights, limit=100):\n    weights.sort()\n    l, r, pods = 0, len(weights) - 1, 0\n    while l <= r:\n        if weights[l] + weights[r] <= limit: l += 1\n        r -= 1\n        pods += 1\n    return pods`,
      `function minEscapePods(weights, limit = 100) {\n  weights.sort((a, b) => a - b);\n  let l = 0, r = weights.length - 1, pods = 0;\n  while (l <= r) { if (weights[l] + weights[r] <= limit) l++; r--; pods++; }\n  return pods;\n}`,
      `// Two-pointer greedy pod packing`,
      `// Two-pointer greedy pod packing`
    ),
  },
  {
    id: 'R5-T3',
    round: 5,
    stationSlot: 2,
    title: 'Final Reactor Override Hash',
    sectorTag: 'SECTOR GAMMA // OMEGA',
    difficulty: 'CRITICAL',
    points: 450,
    description: 'Compute final override checksum by finding two diagnostic codes summing to target 2026.',
    problemStatement:
      'Given codes [612, 884, 1142, 1390, 510], return sorted pair indices whose values sum to 2026.',
    sampleInput: 'codes=[612, 884, 1142, 1390, 510], target=2026',
    expectedOutput: '[1, 2]',
    validationKeywords: ['seen', 'return', 'for'],
    simulatedRuntimeMs: 29,
    starterCode: buildStarter(
      `def override_pair(codes, target=2026):\n    seen = {}\n    for i, val in enumerate(codes):\n        need = target - val\n        if need in seen: return [seen[need], i]\n        seen[val] = i\n    return []`,
      `function overridePair(codes, target = 2026) {\n  const seen = new Map();\n  for (let i = 0; i < codes.length; i++) {\n    const need = target - codes[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(codes[i], i);\n  }\n  return [];\n}`,
      `// Hash map complement lookup`,
      `// Hash map complement lookup`
    ),
  },
];
