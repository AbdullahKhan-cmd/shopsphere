
import Review from "../models/review.js";
import Product from "../models/product.js";
import Order from "../models/order.js";

// Get reviews for a product
export const getProductReviews = async (req, res) => {
  const reviews = await Review.find({
    product: req.params.productId,
  })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
};

// Create a product review
export const createReview = async (req, res) => {
  const { rating, comment } = req.body;
  const { productId } = req.params;

  const product = await Product.findById(productId);

  if (!product || !product.isActive) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  // Only customers who received the product can review it
  const deliveredOrder = await Order.findOne({
    user: req.user._id,
    orderStatus: "Delivered",
    "orderItems.product": productId,
  });

  if (!deliveredOrder) {
    return res.status(403).json({
      success: false,
      message: "You can only review products you have received",
    });
  }

  // Prevent duplicate reviews
  const existingReview = await Review.findOne({
    user: req.user._id,
    product: productId,
  });

  if (existingReview) {
    return res.status(409).json({
      success: false,
      message: "You have already reviewed this product",
    });
  }

  await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    comment,
  });

  // Recalculate product rating
  const reviews = await Review.find({ product: productId });

  const averageRating =
    reviews.reduce((total, review) => total + review.rating, 0) /
    reviews.length;

  product.averageRating = Number(averageRating.toFixed(1));
  product.numReviews = reviews.length;

  await product.save();

  res.status(201).json({
    success: true,
    message: "Review submitted successfully",
  });
};
