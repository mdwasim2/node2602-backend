const slugify = require("slugify");
const Category = require("../models/category.model");
const Subcategory = require("../models/subcategory.model");

const apiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// CREATE CATEGORY
exports.createCategoryController = asyncHandler(async (req, res) => {
  const { name, image, isActive } = req.body;
  if (!name) {
    return apiResponse(res, 400, "Category name is required");
  }

  const existingCategory = await Category.findOne({
    name: name.trim(),
  });

  let slug = slugify(name, {
    replacement: "-",
    lower: true,
    trim: true,
  });

  if (existingCategory) {
    return apiResponse(res, 409, "Category already exists");
  }

  const category = await Category.create({
    name: name.trim(),
    image: image || "",
    isActive: isActive ?? true,
    slug,
  });

  return apiResponse(res, 201, "Category created successfully", category);
});

// GET ALL CATEGORIES
exports.getAllCategoriesController = asyncHandler(async (req, res) => {
  let categories = await Category.find({}).select("name slug image").populate({
    path: "subcategories",
    select: "name slug",
  });
  let categorydata = [];

  categories.forEach((category) => {
    categorydata.push({
      id: category._id, 
      name: category.name,
      slug: category.slug,
      image: category.image,
      subcategories: category.subcategories.map((subcategory) => ({
        id: subcategory._id,
        name: subcategory.name,
        slug: subcategory.slug,
      })),
    });
  });

  return apiResponse(res, 200, "Categories fetched successfully", {
    categories : categorydata,
  });
});

// GET SINGLE CATEGORY
exports.getSingleCategoryController = asyncHandler(async (req, res) => {
  const { slug } = req.params;



  const category = await Category.findOne({ slug });


  let categorydata = {
    id: category._id,
    name: category.name,  
    image : category.image,
    slug : category.slug,
  };

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  return apiResponse(res, 200, "Category fetched successfully", categorydata);
});

// UPDATE CATEGORY
exports.updateCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, image, isActive } = req.body;

  if (!require("mongoose").isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  if (name !== undefined) {
    const normalizedName = name.trim();

    if (!normalizedName) {
      return apiResponse(res, 400, "Category name cannot be empty");
    }
    let slug = slugify(name, {
      replacement: "-",
      lower: true,
      trim: true,
    });

    const existingCategory = await Category.findOne({
      name: normalizedName,
      _id: { $ne: id },
    });

    if (existingCategory) {
      return apiResponse(res, 409, "Category name already exists");
    }
    category.slug = slug;
    category.name = normalizedName;
  }

  if (image !== undefined) {
    category.image = image;
  }

  if (isActive !== undefined) {
    category.isActive = isActive;
  }

  await category.save();

  return apiResponse(res, 200, "Category updated successfully", category);
});

// DELETE CATEGORY
exports.deleteCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!require("mongoose").isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  const subcategoryCount = await Subcategory.countDocuments({
    category: id,
  });

  if (subcategoryCount > 0) {
    return apiResponse(
      res,
      400,
      "Cannot delete category. Please delete its subcategories first.",
    );
  }

  await Category.findByIdAndDelete(id);

  return apiResponse(res, 200, "Category deleted successfully");
});

// TOGGLE CATEGORY STATUS
exports.toggleCategoryStatusController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!require("mongoose").isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  category.isActive = !category.isActive;

  await category.save();

  return apiResponse(
    res,
    200,
    `Category ${category.isActive ? "activated" : "deactivated"} successfully`,
    {
      id: category._id,
      name: category.name,
      image: category.image,
      isActive: category.isActive,
    },
  );
});
