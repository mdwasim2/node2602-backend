const apiResponse = require("../utils/ApiResponse");

const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return apiResponse(res, 403, "Access denied. Admin only");
  }

  next();
};

module.exports = isAdmin;