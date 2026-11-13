import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { collect } from './sources.mjs';
const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: null });
const endpoint = `${process.env.WEB_INTERNAL_URL || 'http://localhost:3000'}/api/internal/results`;
async function report(payload) {
 const response = await fetch(endpoint, { method:'POST', headers:{'content-type':'application/json', authorization:`Bearer ${process.env.INTERNAL_API_TOKEN || ''}`}, body: JSON.stringify(payload), signal:AbortSignal.timeout(15000) });
 if (!response.ok) throw new Error(`API interna retornou HTTP ${response.status}`);
}
const worker = new Worker('collections', async job => {
 const {id,source} = job.data;
 console.log(JSON.stringify({event:'collection_started',id,source}));
 try {
  const items = await collect(source);
  await report({id,source,status:'completed',items});
  console.log(JSON.stringify({event:'collection_completed',id,source,count:items.length}));
 } catch(error) {
  console.error(JSON.stringify({event:'collection_error',id,source,error:error.message}));
  if (job.attemptsMade + 1 >= (job.opts.attempts || 1)) {
   try { await report({id,source,status:'failed',error:error.message}); } catch (reportError) { console.error(JSON.stringify({event:'report_error',id,error:reportError.message})); }
  }
  throw error;
 }
}, {connection, concurrency:2});
worker.on('error', e => console.error('worker',e.message));
async function shutdown() { await worker.close(); await connection.quit(); }
process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown);
