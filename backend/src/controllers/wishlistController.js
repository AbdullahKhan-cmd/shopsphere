
import Wishlist from "../models/Wishlist.js";
import Product from "../models/product.js";

// Get logged-in user's wishlist
export const getWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({
    user: req.user._id,
  }).populate(
    "products",
    "name slug price discountPrice images stock averageRating numReviews"
  );

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [],
    });
  }

  res.status(200).json({
    success: true,
    wishlist,
  });
};

// Add product to wishlist
export const addToWishlist = async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  let wishlist = await Wishlist.findOne({
    user: req.user._id,
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [productId],
    });
  } else {
    const alreadyAdded = wishlist.products.some(
      (id) => id.toString() === productId
    );

    if (alreadyAdded) {
      return res.status(409).json({
        success: false,
        message: "Product is already in your wishlist",
      });
    }

    wishlist.products.push(productId);
    await wishlist.save();
  }

  res.status(200).json({
    success: true,
    message: "Product added to wishlist",
    wishlist,
  });
};

// Remove product from wishlist
export const removeFromWishlist = async (req, res) => {
  const { productId } = req.params;

  const wishlist = await Wishlist.findOne({
    user: req.user._id,
  });

  if (!wishlist) {
    return res.status(404).json({
      success: false,
      message: "Wishlist not found",
    });
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId
  );

  await wishlist.save();

  res.status(200).json({
    success: true,
    message: "Product removed from wishlist",
  });
};

