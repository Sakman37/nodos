import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const workerFile = fileURLToPath(new URL('./node-worker.mjs', import.meta.url));
const jobs = Math.max(1, Number(process.argv[2] ?? 60));
const nodeCount = Math.max(1, Number(process.argv[3] ?? 3));
const workers = Array.from({ length: nodeCount }, (_, nodeId) => {
  const worker = new Worker(workerFile, { workerData: { nodeId } });
  return { nodeId, worker, busy: false };
});

const queue = Array.from({ length: jobs }, (_, i) => ({ id: i + 1, type: 'rescue-offer', attempt: 0 }));
const latencies = [];
const nodeCounts = Array(nodeCount).fill(0);
const events = [];
let retries = 0;
let completed = 0;
let cursor = 0;
let maxConcurrency = 0;
let resolveAll;
const allDone = new Promise(resolve => { resolveAll = resolve; });
const started = performance.now();
const assignedAt = new Map();

function publish(event) {
  // Observer: metrics and audit log subscribe to node completion/failure events.
  events.push({ at: +((performance.now() - started).toFixed(2)), ...event });
}

function dispatch() {
  for (let step = 0; step < workers.length; step++) {
    const index = (cursor + step) % workers.length;
    const node = workers[index];
    if (node.busy || queue.length === 0) continue;
    const task = queue.shift();
    node.busy = true;
    assignedAt.set(`${task.id}:${task.attempt}`, performance.now());
    node.worker.postMessage(task);
    nodeCounts[index]++;
    cursor = (index + 1) % workers.length;
    maxConcurrency = Math.max(maxConcurrency, workers.filter(n => n.busy).length);
  }
  if (completed === jobs && workers.every(n => !n.busy)) resolveAll();
}

for (const node of workers) {
  node.worker.on('message', result => {
    node.busy = false;
    if (result.type === 'failed') {
      publish({ kind: 'retry', jobId: result.id, nodeId: result.nodeId, reason: result.reason });
      retries++;
      queue.push({ id: result.id, type: 'rescue-offer', attempt: result.attempt + 1 });
    } else {
      const first = assignedAt.get(`${result.id}:0`);
      latencies.push(+(performance.now() - first).toFixed(2));
      completed++;
      publish({ kind: 'completed', jobId: result.id, nodeId: result.nodeId, attempt: result.attempt + 1 });
    }
    dispatch();
  });
  node.worker.on('error', err => {
    publish({ kind: 'worker-error', nodeId: node.nodeId, message: err.message });
  });
}

dispatch();
await allDone;
const elapsedMs = +(performance.now() - started).toFixed(2);
await Promise.all(workers.map(({ worker }) => worker.terminate()));
const sorted = [...latencies].sort((a, b) => a - b);
const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0;
const summary = {
  simulated: true,
  note: 'Worker threads model independent nodes; this is a local simulation, not a network/cloud deployment.',
  jobsRequested: jobs,
  jobsCompleted: completed,
  logicalNodes: nodeCount,
  maxConcurrentWorkers: maxConcurrency,
  retries,
  lostJobs: jobs - completed,
  elapsedMs,
  throughputJobsPerSecond: +(completed / (elapsedMs / 1000)).toFixed(2),
  averageEndToEndMs: +(latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length)).toFixed(2),
  p95EndToEndMs: p95,
  jobsByNode: nodeCounts,
  observerEvents: events.length,
  events
};
process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
