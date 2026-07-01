import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import dotenv from 'dotenv';

// Load DATABASE_URL (and anything else) from the .env file into process.env.
dotenv.config();

// We use Neon's serverless driver instead of the plain "pg" driver. It talks to
// Postgres over an HTTPS/WebSocket connection on port 443 instead of the usual
// Postgres port 5432. This matters because many networks (some ISPs, offices,
// and cloud sandboxes) block outgoing port 5432, which would make a normal
// connection hang. Port 443 (the same port websites use) is almost never
// blocked, so this "just works" everywhere — locally and once deployed.
//
// The API is the same as "pg": pool.query(text, params) returns { rows }.
// In Node we must tell the driver which WebSocket library to use.
neonConfig.webSocketConstructor = ws;

/*
 * The database connection "pool".
 *
 * A pool keeps a few connections ready and hands one out for each query, then
 * takes it back — faster than opening a brand new connection every time.
 *
 * DATABASE_URL is the single connection string Neon gives you. It looks like:
 *   postgresql://user:password@host/dbname?sslmode=require
 *
 * Because the code only depends on this one string, you can point it at any
 * Neon database by changing .env — no code edits.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/*
 * Create the tables the app needs, if they are not there yet.
 *
 * "IF NOT EXISTS" means it is safe to run every time the app starts — it only
 * creates a table the first time and does nothing on later starts.
 *
 *   SERIAL       -> an auto-counting id (1, 2, 3, ...)
 *   PRIMARY KEY  -> the unique id for each row
 *   NOT NULL     -> the column must always have a value
 *   UNIQUE       -> no two rows can share the same value (used for usernames)
 *   REFERENCES   -> links an entry to the user who owns it (a "foreign key")
 */
export const initDb = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS entries (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      entry TEXT NOT NULL,
      date TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  console.log('Database is ready.');
};

// A small helper so the rest of the app can run SQL without importing the pool
// directly. Example:  const rows = await query('SELECT * FROM users');
export const query = (text, params) => pool.query(text, params);

export default pool;