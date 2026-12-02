// Allow requests only from signed-in users with an approved role.
const roleMiddleware = (...allowedRoles) => {
  // Accept roles passed individually or in an array.
  const roles = allowedRoles.flat();
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Sign in is required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Your account does not have permission to do that.",
      });
    }

    next();
  };
};

module.exports = roleMiddleware;