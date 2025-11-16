module.exports = function authorizeRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const userRoles = req.user.roles || [];

      const hasRole = userRoles.some(r => allowedRoles.includes(r));

      if (!hasRole)
        return res.status(403).json({ message: "Access denied: role required" });

      next();
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  };
};
