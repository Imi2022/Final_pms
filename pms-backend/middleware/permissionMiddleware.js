module.exports = function authorizePermission(...requiredPermissions) {
  return (req, res, next) => {
    const userPermissions = req.user.permissions || [];

    const allowed = requiredPermissions.every(p =>
      userPermissions.includes(p)
    );

    if (!allowed)
      return res
        .status(403)
        .json({ message: "Access denied: missing permission" });

    next();
  };
};
