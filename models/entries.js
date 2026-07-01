// Everything to do with the "entries" table lives here.
//
// Each entry belongs to one user (user_id). That way a person only ever sees
// and edits their own diary entries, never anyone else's.
//
// Like models/users.js, every function uses parameterised SQL ($1, $2, ...)
// to stay safe from SQL injection.
import { query } from '../config/db';

// Get all entries that belong to one user, newest first.
export const findEntriesByUser = async (userId) => {
  const result = await query(
    'SELECT * FROM entries WHERE user_id = $1 ORDER BY date DESC',
    [userId],
  );
  return result.rows;
};

// Get a single entry by id, but only if it belongs to this user.
// Returns the row, or undefined if it does not exist / is not theirs.
export const findEntryById = async (id, userId) => {
  const result = await query(
    'SELECT * FROM entries WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  return result.rows[0];
};

// Insert a new entry for a user and return the created row.
export const createEntry = async (userId, title, entry) => {
  const result = await query(
    'INSERT INTO entries (user_id, title, entry) VALUES ($1, $2, $3) RETURNING *',
    [userId, title, entry],
  );
  return result.rows[0];
};

// Delete an entry by id, but only if it belongs to this user.
// Returns the deleted row, or undefined if nothing matched.
export const deleteEntryById = async (id, userId) => {
  const result = await query(
    'DELETE FROM entries WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId],
  );
  return result.rows[0];
};