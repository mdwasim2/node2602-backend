
const User = require("../models/user.model");
const apiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { hashPassword, comparePassword } = require("../utils/passwordHelper");
const { sendEmail } = require("../config/mail");

const createOtp = () => String(Math.floor(100000 + Math.random() * 900000));

// SIGNUP
exports.signUpController = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return apiResponse(res, 400, "All fields are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const otp = createOtp();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return apiResponse(res, 409, "User already exists");
  }

  const hashedPassword = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    otp,
    otpExpiry: Date.now() + 10 * 60 * 1000,
  });

  try {
    await sendEmail(normalizedEmail, otp, name, "sign-up otp");
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }

  let userInformation = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return apiResponse(
    res,
    201,
    "User registered successfully. Please check your email for the OTP.",
    userInformation

  );
});

exports.verifyOtpController = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return apiResponse(res, 400, "Email and OTP are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.otp) {
    return apiResponse(res, 400, "Invalid or expired OTP");
  }
  if (user.otp !== String(otp) || !user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
    return apiResponse(res, 400, "Invalid or expired OTP");
  }

  user.isVerified = true;
  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  return apiResponse(res, 200, "Email verified successfully");
});

exports.resendOtpController = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return apiResponse(res, 400, "Email is required");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return apiResponse(res, 404, "User not found");
  }

  if (user.isVerified) {
    return apiResponse(res, 400, "Email is already verified");
  }

  // Check existing OTP expiry
  if (user.otpExpiry && user.otpExpiry > new Date()) {
    return apiResponse(
      res,
      400,
      "Your existing OTP has not expired. Please try using your existing OTP."
    );
  }

  // Generate new OTP
  const otp = createOtp();

  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  await user.save();

  await sendEmail(normalizedEmail, otp, user.name, "sign-up otp");

  return apiResponse(res, 200, "A new OTP has been sent successfully");
});
exports.signinController = asyncHandler(async (req, res) => {
  console.log("test")
  const { email, password } = req.body;
  if (!email || !password) {
    return apiResponse(res, 400, "Email and password are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user || !(await comparePassword(password, user.password))) {
    return apiResponse(res, 401, "Invalid email or password");
  }


  req.session.regenerate((error) => {
    if (error) {
      return apiResponse(res, 500, "Could not create session");
    }
    req.session.userId = user._id.toString();
    req.session.save((sessionError) => {
      if (sessionError) {
        return apiResponse(res, 500, "Could not save session");
      }
      return apiResponse(res, 200, "Signed in successfully", {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    });
  });
});

exports.logoutController = asyncHandler(async (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return apiResponse(res, 500, "Could not logout");
    }
    res.clearCookie("ecommerce.sid");
    return apiResponse(res, 200, "Logged out successfully");
  });
});

exports.forgotPasswordController = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return apiResponse(res, 400, "Email is required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    return apiResponse(res, 404, "User not found");
  }

  const otp = createOtp();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();
  await sendEmail(normalizedEmail, otp, user.name, "password reset");

  return apiResponse(res, 200, "Password reset OTP has been sent");
});

exports.resetPasswordController = asyncHandler(async (req, res) => {
  const { email, otp, password } = req.body;
  if (!email || !otp || !password) {
    return apiResponse(res, 400, "Email, OTP, and password are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || user.otp !== String(otp) || !user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
    return apiResponse(res, 400, "Invalid or expired OTP");
  }

  user.password = await hashPassword(password);
  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  return apiResponse(res, 200, "Password reset successfully");
});

exports.getMeController = asyncHandler(async (req, res) => {
  return apiResponse(res, 200, "User profile", {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    isVerified: req.user.isVerified,
  });
});
