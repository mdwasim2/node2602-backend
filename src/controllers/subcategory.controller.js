
const mongoose = require("mongoose");
const slugify = require("slugify");

const Category = require("../models/category.model");
const Subcategory = require("../models/subcategory.model");

const apiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// CREATE SUBCATEGORY
exports.createSubcategoryController = asyncHandler(
  async (req, res) => {
    const { name, category, isActive } = req.body;

    if (!name || !name.trim()) {
      return apiResponse(
        res,
        400,
        "Subcategory name is required"
      );
    }

    if (!category) {
      return apiResponse(
        res,
        400,
        "Category ID is required"
      );
    }

    if (!mongoose.isValidObjectId(category)) {
      return apiResponse(
        res,
        400,
        "Invalid category ID"
      );
    }

    const parentCategory = await Category.findById(category);

    if (!parentCategory) {
      return apiResponse(
        res,
        404,
        "Category not found"
      );
    }

    const normalizedName = name.trim();

    const slug = slugify(normalizedName, {
      replacement: "-",
      lower: true,
      trim: true,
    });

    const existingSubcategory = await Subcategory.findOne({
      category,
      slug,
    });

    if (existingSubcategory) {
      return apiResponse(
        res,
        409,
        "Subcategory already exists in this category"
      );
    }

    // Create subcategory
    const subcategory = await Subcategory.create({
      name: normalizedName,
      slug,
    
      isActive: isActive ?? true,
      category,
    });

    // Push subcategory ID into parent category
    await Category.findByIdAndUpdate(
      category,
      {
        $addToSet: {
          subcategories: subcategory._id,
        },
      }
    );

    return apiResponse(
      res,
      201,
      "Subcategory created successfully",
      subcategory
    );
  }
);

// GET ALL SUBCATEGORIES
exports.getAllSubcategoriesController = asyncHandler(
  async (req, res) => {
    const subcategories = await Subcategory.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return apiResponse(
      res,
      200,
      "Subcategories fetched successfully",
      {
        subcategories,
      }
    );
  }
);

// GET SUBCATEGORIES BY CATEGORY
exports.getSubcategoriesByCategoryController = asyncHandler(
  async (req, res) => {
    const { categoryId } = req.params;

    if (!mongoose.isValidObjectId(categoryId)) {
      return apiResponse(
        res,
        400,
        "Invalid category ID"
      );
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      return apiResponse(
        res,
        404,
        "Category not found"
      );
    }

    const subcategories = await Subcategory.find({
      category: categoryId,
    }).populate("category", "name slug");

    return apiResponse(
      res,
      200,
      "Subcategories fetched successfully",
      {
        category: {
          id: category._id,
          name: category.name,
          slug: category.slug,
        },
        subcategories,
      }
    );
  }
);

// GET SINGLE SUBCATEGORY
exports.getSingleSubcategoryController = asyncHandler(
  async (req, res) => {
    const { slug } = req.params;

    const subcategory = await Subcategory.findOne({ slug })
      .populate("category", "name slug");

    if (!subcategory) {
      return apiResponse(
        res,
        404,
        "Subcategory not found"
      );
    }

    return apiResponse(
      res,
      200,
      "Subcategory fetched successfully",
      subcategory
    );
  }
);

// UPDATE SUBCATEGORY
exports.updateSubcategoryController = asyncHandler(
  async (req, res) => {
    const { id } = req.params;
    const { name, image, isActive, category } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return apiResponse(
        res,
        400,
        "Invalid subcategory ID"
      );
    }

    const subcategory = await Subcategory.findById(id);

    if (!subcategory) {
      return apiResponse(
        res,
        404,
        "Subcategory not found"
      );
    }

    // Change parent category if category ID is provided
    let newCategoryId = subcategory.category;

    if (category !== undefined) {
      if (!mongoose.isValidObjectId(category)) {
        return apiResponse(
          res,
          400,
          "Invalid category ID"
        );
      }

      const parentCategory = await Category.findById(category);

      if (!parentCategory) {
        return apiResponse(
          res,
          404,
          "Category not found"
        );
      }

      newCategoryId = category;
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return apiResponse(
          res,
          400,
          "Subcategory name cannot be empty"
        );
      }

      const normalizedName = name.trim();

      const slug = slugify(normalizedName, {
        replacement: "-",
        lower: true,
        trim: true,
      });

      const existingSubcategory = await Subcategory.findOne({
        category: newCategoryId,
        slug,
        _id: { $ne: id },
      });

      if (existingSubcategory) {
        return apiResponse(
          res,
          409,
          "Subcategory already exists in this category"
        );
      }

      subcategory.name = normalizedName;
      subcategory.slug = slug;
    }

    if (image !== undefined) {
      subcategory.image = image;
    }

    if (isActive !== undefined) {
      subcategory.isActive = isActive;
    }

    // Update category references when parent changes
    if (
      category !== undefined &&
      String(subcategory.category) !== String(newCategoryId)
    ) {
      await Category.findByIdAndUpdate(
        subcategory.category,
        {
          $pull: {
            subcategories: subcategory._id,
          },
        }
      );

      await Category.findByIdAndUpdate(
        newCategoryId,
        {
          $addToSet: {
            subcategories: subcategory._id,
          },
        }
      );

      subcategory.category = newCategoryId;
    }

    await subcategory.save();

    return apiResponse(
      res,
      200,
      "Subcategory updated successfully",
      subcategory
    );
  }
);

// DELETE SUBCATEGORY
exports.deleteSubcategoryController = asyncHandler(
  async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return apiResponse(
        res,
        400,
        "Invalid subcategory ID"
      );
    }

    const subcategory = await Subcategory.findById(id);

    if (!subcategory) {
      return apiResponse(
        res,
        404,
        "Subcategory not found"
      );
    }

    // Remove reference from parent category
    await Category.findByIdAndUpdate(
      subcategory.category,
      {
        $pull: {
          subcategories: subcategory._id,
        },
      }
    );

    await Subcategory.findByIdAndDelete(id);

    return apiResponse(
      res,
      200,
      "Subcategory deleted successfully"
    );
  }
);

// TOGGLE SUBCATEGORY STATUS
exports.toggleSubcategoryStatusController = asyncHandler(
  async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return apiResponse(
        res,
        400,
        "Invalid subcategory ID"
      );
    }

    const subcategory = await Subcategory.findById(id);

    if (!subcategory) {
      return apiResponse(
        res,
        404,
        "Subcategory not found"
      );
    }

    subcategory.isActive = !subcategory.isActive;

    await subcategory.save();

    return apiResponse(
      res,
      200,
      `Subcategory ${
        subcategory.isActive
          ? "activated"
          : "deactivated"
      } successfully`,
      subcategory
    );
  }
);
