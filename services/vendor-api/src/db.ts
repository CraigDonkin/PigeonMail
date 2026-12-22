import { MongoClient, type Db } from 'mongodb';

const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.MONGO_DB || 'pigeonmail';

let db: Db | null = null;

export async function connect(): Promise<Db> {
  if (db) return db;
  const client = new MongoClient(url);
  let lastErr: unknown;
  for (let i = 0; i < 30; i++) {
    try {
      await client.connect();
      db = client.db(dbName);
      return db;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw lastErr;
}

export function getDb(): Db {
  if (!db) throw new Error('db not connected');
  return db;
}
