const User = require("../models/user.model");
const apiResponse = require("../utils/ApiResponse");

const isAuthenticated = async (req, res, next) => {


  try {
    if (!req.session || !req.session.userId) {
      return apiResponse(res, 401, "Unauthorized. Please login first");
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      req.session.destroy(() => {});
      return apiResponse(res, 401, "User not found");
    }

    if (!user.isActive) {
      req.session.destroy(() => {});
      return apiResponse(res, 403, "Your account is inactive");
    }

    if (!user.isVerified) {
      return apiResponse(res, 403, "Please verify your email first");
    }

    req.user = user;
    next();
  } catch (error) {
    return apiResponse(res, 500, error.message);
  }
};

module.exports = isAuthenticated;