
const express = require("express");
const router = express.Router();

const {
  createCategoryController,
  getAllCategoriesController,
  getSingleCategoryController,
  updateCategoryController,
  deleteCategoryController,
  toggleCategoryStatusController,
} = require("../controllers/category.controller");

const isAuthenticated = require("../middlewares/isAuthenticated");
const isAdmin = require("../middlewares/admin.middleware");

// Public routes
router.get("/", getAllCategoriesController);
router.get("/:id", getSingleCategoryController);

// Admin protected routes
router.post(
  "/create-category",
  isAuthenticated,
  isAdmin,
  createCategoryController
);

router.put(
  "/:id",
  isAuthenticated,
  isAdmin,
  updateCategoryController
);

router.delete(
  "/:id",
  isAuthenticated,
  isAdmin,
  deleteCategoryController
);

router.patch(
  "/:id/status",
  isAuthenticated,
  isAdmin,
  toggleCategoryStatusController
);

module.exports = router;
