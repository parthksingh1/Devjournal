/**
 * utils/jwt.js — sign and verify JSON Web Tokens.
 *
 * A JWT is: base64(header).base64(payload).signature
 * The signature is computed with our JWT_SECRET, so a client can't tamper with
 * the payload — if they change anything, the signature won't match.
 *
 * We put the user's id in the payload. On subsequent requests, we verify the
 * token and read the id to know who's calling.
 */

const jwt = require('jsonwebtoken');
const env = require('../config/env');

function signToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

module.exports = { signToken, verifyToken };
