import jwt from 'jsonwebtoken';

import { JWT_SECRET } from '../config/jwt';

/*
 * The "guard" for protected routes.
 *
 * This runs BEFORE the real controller. Its job is simple:
 *   1. Read the token the user sent in the "Authorization" header.
 *   2. Check the token is real and not expired (using our secret).
 *   3. If it is good, save the user info on the request and let it continue.
 *   4. If it is missing or bad, stop the request with a 401 error.
 *
 * The header should look like:   Authorization: Bearer <token>
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // No header, or it is not in the "Bearer <token>" shape.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'no token provided, please log in',
    });
  }

  // Cut off the word "Bearer " and keep just the token part.
  const token = authHeader.split(' ')[1];

  try {
    // Check the token. If the secret matches and it is not expired, this gives
    // back the data we put inside when we signed it (id and username).
    // If anything is wrong, it throws an error and we go to catch below.
    const decoded = jwt.verify(token, JWT_SECRET);

    // Save the user on the request so the next handlers can use it.
    req.user = decoded;

    // Token is good, move on to the real route.
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'invalid or expired token, please log in again',
    });
  }
};

export default authenticate;