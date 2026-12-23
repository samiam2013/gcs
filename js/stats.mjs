import { COMPONENTS } from './scales.mjs';

const KEY = 'gcs-stats';
const VERSION = 1;

export function emptyStats() {
  return {
    version: VERSION,
    components: Object.fromEntries(COMPONENTS.map((c) => [c, { asked: 0, right: 0 }])),
    findings: {}, // id -> { seen, missed }
  };
}

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isPart = (part, whole) => isCount(part) && isCount(whole) && part <= whole;

function isValid(stats) {
  return stats?.version === VERSION
    && COMPONENTS.every((c) => isPart(stats.components?.[c]?.right, stats.components?.[c]?.asked))
    && typeof stats.findings === 'object' && stats.findings !== null && !Array.isArray(stats.findings)
    && Object.values(stats.findings).every((f) => isPart(f?.missed, f?.seen));
}

/**
 * Adds one question's results, and returns new stats.
 * results: [{ component, id, right }], where id is the finding's id.
 * A finding that covers several components counts once, and is missed if any of them was wrong.
 */
export function record(stats, results) {
  const updated = structuredClone(stats);
  for (const { component, right } of results) {
    updated.components[component].asked += 1;
    if (right) updated.components[component].right += 1;
  }
  for (const id of new Set(results.map((r) => r.id))) {
    const finding = (updated.findings[id] ??= { seen: 0, missed: 0 });
    finding.seen += 1;
    if (results.some((r) => r.id === id && !r.right)) finding.missed += 1;
  }
  return updated;
}

/** Findings missed at least once: most misses first, then the highest miss rate. */
export function mostMissed(stats) {
  return Object.entries(stats.findings)
    .map(([id, counts]) => ({ id, ...counts }))
    .filter((f) => f.missed > 0)
    .sort((a, b) => b.missed - a.missed || a.seen - b.seen);
}

/**
 * Keeps stats in browser storage, or in memory when storage is blocked or full.
 * getStorage is a function because reading window.localStorage can itself throw.
 */
export function createStore(getStorage) {
  let memory = emptyStats();
  let saved = true;

  function read() {
    if (!saved) return memory;
    try {
      const stats = JSON.parse(getStorage().getItem(KEY));
      return isValid(stats) ? stats : emptyStats();
    } catch {
      return memory;
    }
  }
  function write(stats) {
    memory = stats;
    try {
      getStorage().setItem(KEY, JSON.stringify(stats));
      saved = true;
    } catch {
      saved = false;
    }
  }
  return {
    read,
    // Reads first, so another open tab's results are kept.
    add: (results) => write(record(read(), results)),
    reset: () => write(emptyStats()),
    isSaved: () => saved,
  };
}
