
import Category from "../models/category.js";

// Get all active categories
export const getCategories = async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    categories,
  });
};

// Get single category by slug
export const getCategoryBySlug = async (req, res) => {
  const category = await Category.findOne({
    slug: req.params.slug,
    isActive: true,
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  res.status(200).json({
    success: true,
    category,
  });
};

// Create category (Admin only)
export const createCategory = async (req, res) => {
  const category = await Category.create(req.body);

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    category,
  });
};
