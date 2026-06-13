const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { UnauthorizedError } = require("../utils/errors");

function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new UnauthorizedError("No token provided"));
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = { id: decoded.userId, username: decoded.username, role: decoded.role };
    next();
  } catch (error) {
    return next(new UnauthorizedError("Invalid or expired token"));
  }
}

module.exports = auth;
