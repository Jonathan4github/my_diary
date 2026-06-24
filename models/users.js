// A simple list of users kept in memory.
// This works the same way as models/entries.js.
// In a real app this would be a database, and the password would always be
// saved as a hash (a scrambled version), never as plain text.
//
// Each user looks like:
//   { id: number, username: string, password: string (hashed) }
const users = [];

export default users;