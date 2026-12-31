
const mongoose = require("mongoose");

const Merchant = require("../models/merchant.model");

const apiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// CREATE MERCHANT REQUEST
exports.createMerchantRequestController = asyncHandler(
  async (req, res) => {
    const { brandName, email, phone } = req.body;

    const userId = req.user._id;

    if (!brandName || !brandName.trim()) {
      return apiResponse(
        res,
        400,
        "Brand name is required"
      );
    }

    if (!email || !email.trim()) {
      return apiResponse(
        res,
        400,
        "Email is required"
      );
    }

    if (!phone || !phone.trim()) {
      return apiResponse(
        res,
        400,
        "Phone number is required"
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return apiResponse(
        res,
        400,
        "Invalid email address"
      );
    }

    // Check existing request
    const existingRequest = await Merchant.findOne({
      user: userId,
    });

    if (existingRequest) {
      return apiResponse(
        res,
        409,
        "You have already submitted a merchant request"
      );
    }

    const merchant = await Merchant.create({
      user: userId,
      brandName: brandName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
    });

    return apiResponse(
      res,
      201,
      "Merchant request submitted successfully. Waiting for admin approval.",
      merchant
    );
  }
);

// GET MY MERCHANT REQUEST
exports.getMyMerchantRequestController = asyncHandler(
  async (req, res) => {
    const userId = req.user._id;

    const merchant = await Merchant.findOne({
      user: userId,
    }).populate("user", "name email");

    if (!merchant) {
      return apiResponse(
        res,
        404,
        "Merchant request not found"
      );
    }

    return apiResponse(
      res,
      200,
      "Merchant request fetched successfully",
      merchant
    );
  }
);

// GET ALL MERCHANT REQUESTS (ADMIN)
exports.getAllMerchantRequestsController = asyncHandler(
  async (req, res) => {
    const { status } = req.query;

    const filter = {};

    if (status) {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return apiResponse(
          res,
          400,
          "Invalid merchant status"
        );
      }

      filter.status = status;
    }

    const merchants = await Merchant.find(filter)
      .populate("user", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return apiResponse(
      res,
      200,
      "Merchant requests fetched successfully",
      {
        total: merchants.length,
        merchants,
      }
    );
  }
);

// GET SINGLE MERCHANT REQUEST (ADMIN)
exports.getSingleMerchantRequestController = asyncHandler(
  async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return apiResponse(
        res,
        400,
        "Invalid merchant ID"
      );
    }

    const merchant = await Merchant.findById(id)
      .populate("user", "name email")
      .populate("reviewedBy", "name email");

    if (!merchant) {
      return apiResponse(
        res,
        404,
        "Merchant request not found"
      );
    }

    return apiResponse(
      res,
      200,
      "Merchant request fetched successfully",
      merchant
    );
  }
);

// APPROVE / REJECT MERCHANT REQUEST (ADMIN)
exports.updateMerchantRequestStatusController = asyncHandler(
  async (req, res) => {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return apiResponse(
        res,
        400,
        "Invalid merchant ID"
      );
    }

    if (!["approved", "rejected"].includes(status)) {
      return apiResponse(
        res,
        400,
        "Status must be approved or rejected"
      );
    }

    const merchant = await Merchant.findById(id);

    if (!merchant) {
      return apiResponse(
        res,
        404,
        "Merchant request not found"
      );
    }

    if (merchant.status !== "pending") {
      return apiResponse(
        res,
        400,
        "This merchant request has already been reviewed"
      );
    }

    merchant.status = status;
    merchant.adminNote = adminNote || "";
    merchant.reviewedBy = req.user._id;
    merchant.reviewedAt = new Date();

    await merchant.save();

    // IMPORTANT:
    // If approved, grant merchant role/permission to the user.
    // Update this part according to your existing User model.

    return apiResponse(
      res,
      200,
      `Merchant request ${status} successfully`,
      merchant
    );
  }
);
