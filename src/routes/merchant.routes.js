
const express = require("express");
const router = express.Router();

const {
  createMerchantRequestController,
  getMyMerchantRequestController,
  getAllMerchantRequestsController,
  getSingleMerchantRequestController,
  updateMerchantRequestStatusController,
} = require("../controllers/merchant.controller");

const isAuthenticated = require("../middlewares/isAuthenticated");
const isAdmin = require("../middlewares/admin.middleware");

// User routes
router.post(
  "/request",
  isAuthenticated,
  createMerchantRequestController
);

router.get(
  "/my-request",
  isAuthenticated,
  getMyMerchantRequestController
);

// Admin routes
router.get(
  "/",
  isAuthenticated,
  isAdmin,
  getAllMerchantRequestsController
);

router.get(
  "/:id",
  isAuthenticated,
  isAdmin,
  getSingleMerchantRequestController
);

router.patch(
  "/:id/status",
  isAuthenticated,
  isAdmin,
  updateMerchantRequestStatusController
);

module.exports = router;
