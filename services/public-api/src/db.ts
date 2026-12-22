import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function q(text: string, params: any[] = []) {
  return pool.query(text, params);
}
