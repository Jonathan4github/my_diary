// Everything to do with the "users" table lives here.
//
// Before, this file was just an array kept in memory (it was wiped every time
// the app restarted). Now each function runs a real SQL query against Postgres,
// so users are saved permanently.
//
// We use "parameterised" queries ($1, $2, ...) instead of gluing values into
// the SQL text. This is important: it stops "SQL injection", where a crafted
// username/password could otherwise run its own commands on your database.
import { query } from '../config/db';

// Find one user by their username. Returns the user row, or undefined if none.
export const findUserByUsername = async (username) => {
  const result = await query('SELECT * FROM users WHERE username = $1', [
    username,
  ]);
  return result.rows[0];
};

// Insert a new user and return the created row (id + username, no password).
export const createUser = async (username, hashedPassword) => {
  const result = await query(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username',
    [username, hashedPassword],
  );
  return result.rows[0];
};