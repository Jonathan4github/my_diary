import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import { findUserByUsername, createUser } from '../models/users';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/jwt';

/*
 * HOW JWT LOGIN WORKS (the full flow)
 *
 * 1. REGISTER: The user sends a username and password. We scramble (hash) the
 *    password and save the user. We never keep the real password.
 *
 * 2. LOGIN: The user sends the username and password again. We find the user
 *    and check the password against the saved hash. If it matches, we create a
 *    token (JWT) that is signed with our secret key, and we send it back.
 *
 * 3. USE THE TOKEN: For protected routes, the user sends the token in the
 *    header. Our middleware checks that the token is real and not expired, then
 *    lets the request through. (See middleware/auth.js.)
 *
 * A token is just a signed note that says "this is user X". Because it is
 * signed with our secret, nobody can change it or fake it without the secret.
 */

// Make a signed token for a user. We only put safe, non-secret info inside it.
const createToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username }, // the data stored in the token
    JWT_SECRET, // the secret used to sign it
    { expiresIn: JWT_EXPIRES_IN }, // when it stops being valid
  );
};

// POST /api/v1/auth/register
const register = async (req, res) => {
  const { username, password } = req.body;

  // Make sure both fields were sent and are not empty.
  if (typeof username !== 'string' || username.trim() === '') {
    return res.status(422).json({
      message: 'username is required and must not be empty',
    });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(422).json({
      message: 'password is required and must be at least 6 characters',
    });
  }

  // Stop two people from taking the same username.
  const existing = await findUserByUsername(username.trim());
  if (existing) {
    return res.status(409).json({
      message: 'username is already taken',
    });
  }

  // Scramble the password before saving. The "10" is how much work the
  // scrambling does — higher is safer but slower.
  const hashedPassword = await bcrypt.hash(password, 10);

  // Save the user in the database. The database gives back the new id.
  const user = await createUser(username.trim(), hashedPassword);

  // Give the new user a token right away so they don't have to log in again.
  const token = createToken(user);

  return res.status(201).json({
    message: 'user registered successfully',
    token,
  });
};

// POST /api/v1/auth/login
const login = async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(422).json({
      message: 'username and password are required',
    });
  }

  // Find the user by username.
  const user = await findUserByUsername(username.trim());

  // Check the password against the saved hash.
  // We use the same "wrong details" message for a missing user and a wrong
  // password so an attacker can't tell which one was wrong.
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !passwordMatches) {
    return res.status(401).json({
      message: 'invalid username or password',
    });
  }

  // Details are correct, so hand out a fresh token.
  const token = createToken(user);

  return res.status(200).json({
    message: 'login successful',
    token,
  });
};

export { register, login };