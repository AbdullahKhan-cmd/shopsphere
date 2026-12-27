
import Product from "../models/product.js";
import mongoose from "mongoose";
import {
  uploadImage,
  deleteImage,
} from "../utils/cloudinaryService.js";

// Get all active products
export const getProducts = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 12)
  );

  const skip = (page - 1) * limit;
  const filter = { isActive: true };

  if (req.query.search) {
    filter.name = {
      $regex: req.query.search,
      $options: "i",
    };
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};

    if (req.query.minPrice) {
      filter.price.$gte = Number(req.query.minPrice);
    }

    if (req.query.maxPrice) {
      filter.price.$lte = Number(req.query.maxPrice);
    }
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    priceLow: { price: 1 },
    priceHigh: { price: -1 },
    rating: { averageRating: -1 },
  };

  const sort = sortOptions[req.query.sort] || sortOptions.newest;

  const [products, totalProducts] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(limit),

    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
      hasNextPage: page * limit < totalProducts,
      hasPrevPage: page > 1,
    },
  });
};

// Get single product
export const getProductById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
  }).populate("category", "name slug");

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  res.status(200).json({
    success: true,
    product,
  });
};

// Create product with images
export const createProduct = async (req, res) => {
  const uploadedImages = [];

  try {
    for (const file of req.files || []) {
      const image = await uploadImage(file.buffer);
      uploadedImages.push(image);
    }

    const product = await Product.create({
      ...req.body,
      images: uploadedImages,
    });

    await product.populate("category", "name slug");

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.publicId))
    );

    throw error;
  }
};

// Update product with optional image replacement
export const updateProduct = async (req, res) => {
  const uploadedImages = [];

  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  const oldImages = [...(product.images || [])];

  try {
    for (const file of req.files || []) {
      const image = await uploadImage(file.buffer);
      uploadedImages.push(image);
    }

    const { images, ...productFields } = req.body;

    Object.assign(product, productFields);

    // Replace old images only when new images are uploaded
    if (uploadedImages.length > 0) {
      product.images = uploadedImages;
    }

    await product.save();
    await product.populate("category", "name slug");

    if (uploadedImages.length > 0) {
      await Promise.allSettled(
        oldImages.map((image) => deleteImage(image.publicId))
      );
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.publicId))
    );

    throw error;
  }
};

// Delete product (Soft Delete)
export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully.",
  });
};
