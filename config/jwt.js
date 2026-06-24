import dotenv from 'dotenv';

// Read values from a .env file and put them into process.env (if the file exists).
dotenv.config();

// The secret key. We use it to sign every token we create and to check every
// token we get back. Keep it private. Anyone who knows it can fake a token.
// Set JWT_SECRET in your environment for real use. The text below is only a
// fallback so the app still runs while you test on your computer.
export const JWT_SECRET =
  process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me';

// How long a token stays good before the user must log in again.
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';