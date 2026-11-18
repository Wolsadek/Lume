import pg from 'pg';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
const pool = globalThis.lumePool || new pg.Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== 'production') globalThis.lumePool = pool;
const redis = globalThis.lumeRedis || new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: 1, enableOfflineQueue: false });
redis.on('error', () => {});
const queue = globalThis.lumeQueue || new Queue('collections', { connection: redis });
if (process.env.NODE_ENV !== 'production') { globalThis.lumeRedis = redis; globalThis.lumeQueue = queue; }
export { pool, queue, redis };
