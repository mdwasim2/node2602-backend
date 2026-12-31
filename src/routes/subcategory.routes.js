
const express = require("express");
const router = express.Router();

const {
  createSubcategoryController,
  getAllSubcategoriesController,
  getSubcategoriesByCategoryController,
  getSingleSubcategoryController,
  updateSubcategoryController,
  deleteSubcategoryController,
  toggleSubcategoryStatusController,
} = require("../controllers/subcategory.controller");

const isAuthenticated = require("../middlewares/isAuthenticated");
const isAdmin = require("../middlewares/admin.middleware");

// Public routes
router.get("/", getAllSubcategoriesController);

router.get(
  "/category/:categoryId",
  getSubcategoriesByCategoryController
);

router.get("/:slug", getSingleSubcategoryController);

// Admin protected routes
router.post(
  "/",
  isAuthenticated,
  isAdmin,
  createSubcategoryController
);

router.put(
  "/:id",
  isAuthenticated,
  isAdmin,
  updateSubcategoryController
);

router.delete(
  "/:id",
  isAuthenticated,
  isAdmin,
  deleteSubcategoryController
);

router.patch(
  "/:id/status",
  isAuthenticated,
  isAdmin,
  toggleSubcategoryStatusController
);

module.exports = router;
