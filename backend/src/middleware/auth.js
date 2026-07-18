const jwt = require('jsonwebtoken');

function authRequired(req, res, next) {
  const token = extractBearerToken(req.headers.authorization) || req.cookies?.authToken;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function extractBearerToken(headerValue) {
  if (!headerValue || !headerValue.startsWith('Bearer ')) {
    return null;
  }

  return headerValue.slice(7);
}

module.exports = {
  authRequired,
};
