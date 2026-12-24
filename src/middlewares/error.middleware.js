const ApiError = require("../utils/ApiError");

const errorMiddleware = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal Server Error";

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  }

  if (error instanceof ApiError && error.errors.length) {
    message = error.errors.join(", ");
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

module.exports = errorMiddleware;