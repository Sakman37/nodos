import { parentPort, workerData } from 'node:worker_threads';
import { setTimeout as delay } from 'node:timers/promises';
import { performance } from 'node:perf_hooks';

const nodeId = workerData.nodeId;
parentPort.on('message', async (task) => {
  if (task.type === 'shutdown') { parentPort.close(); return; }
  const started = performance.now();
  // Repeatable fault injection makes retry behavior visible in the demo.
  if (task.id % 9 === 0 && task.attempt === 0) {
    parentPort.postMessage({ type: 'failed', id: task.id, attempt: task.attempt, nodeId, reason: 'simulated transient node error' });
    return;
  }
  await delay(8 + (task.id % 6) * 4);
  let checksum = 0;
  for (let i = 0; i < 50000; i++) checksum = (checksum + i * task.id) % 1000003;
  parentPort.postMessage({ type: 'completed', id: task.id, attempt: task.attempt, nodeId, durationMs: +(performance.now() - started).toFixed(2), checksum });
});
