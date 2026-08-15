// middleware/adminMiddleware.js
// Runs AFTER authMiddleware. Checks that req.user.role is "admin".
// If not, blocks the request with a 403 Forbidden response.

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
}

module.exports = adminMiddleware;
