/**
 * middleware/auth.js — protect routes that require a logged-in user.
 *
 * HOW IT WORKS:
 *   1. Read the `Authorization: Bearer <token>` header.
 *   2. Verify the JWT with our secret.
 *   3. Attach the user's id to `req.userId` for the controller to use.
 *   4. If any step fails, throw 401 Unauthorized.
 *
 * USAGE:
 *   router.get('/', requireAuth, controller.list);
 *
 * Controllers behind this middleware can trust `req.userId` is present.
 */

const { verifyToken } = require('../utils/jwt');
const { UnauthorizedError } = require('../utils/errors');

function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or malformed Authorization header'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) return next(new UnauthorizedError('Missing token'));

  try {
    const payload = verifyToken(token);
    if (!payload?.sub) return next(new UnauthorizedError('Invalid token payload'));
    req.userId = payload.sub;
    next();
  } catch (err) {
    // The error handler already knows how to turn JWT errors into 401s,
    // but this makes the intent explicit here.
    next(new UnauthorizedError('Invalid or expired token'));
  }
}

module.exports = { requireAuth };
