// Load environment variables from the .env file before reading them.
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

// Fail early so database queries do not run without a connection URL.
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in .env');
}

// Create one reusable PostgreSQL connection pool for the application.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Run SQL through the shared pool, keeping values in params separate from the query.
export function query (text, params = []) {
  return pool.query(text, params);
}




// What to use to test to parameterize it
/* 
node --input-type=module -e "import { query, pool } from [input the dbfile path]; const res = await query('SELECT `$1::int AS ok', [1]); console.log(res.rows); await pool.end();"
*/