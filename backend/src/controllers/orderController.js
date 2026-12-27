import mongoose from "mongoose";
import Order from "../models/order.js";
import Cart from "../models/cart.js";
import Product from "../models/product.js";

// Create new order
export const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod = "COD" } = req.body;

  // Validate payment method
  if (!["COD", "Card"].includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment method",
    });
  }

  // Card payment is not available without a payment gateway
  if (paymentMethod === "Card") {
    return res.status(400).json({
      success: false,
      message: "Card payments are not available yet",
    });
  }

  // Validate shipping address
  const requiredFields = [
    "fullName",
    "phone",
    "address",
    "city",
    "postalCode",
  ];

  if (
    !shippingAddress ||
    requiredFields.some(
      (field) =>
        typeof shippingAddress[field] !== "string" ||
        !shippingAddress[field].trim()
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a complete shipping address",
    });
  }

  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty");
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let itemsPrice = 0;

      for (const item of cart.items) {
        const product = await Product.findOne({
          _id: item.product,
          isActive: true,
        }).session(session);

        if (!product) {
          const error = new Error(
            "One or more products are unavailable"
          );
          error.statusCode = 400;
          throw error;
        }

        if (product.stock < item.quantity) {
          const error = new Error(
            `Insufficient stock for ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        // Use discounted price when available
        const price =
          product.discountPrice !== null &&
          product.discountPrice !== undefined
            ? product.discountPrice
            : product.price;

        if (price < 0 || price > product.price) {
          const error = new Error(
            `Invalid price for ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        // Atomically decrease stock
        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          { session }
        );

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error(
            `Insufficient stock for ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0]?.url || "",
          quantity: item.quantity,
          price,
        });

        itemsPrice += price * item.quantity;
      }

      const shippingPrice = 0;
      const taxPrice = 0;
      const totalPrice = itemsPrice + shippingPrice + taxPrice;

      const orders = await Order.create(
        [
          {
            user: req.user._id,
            orderItems,
            shippingAddress: {
              fullName: shippingAddress.fullName.trim(),
              phone: shippingAddress.phone.trim(),
              address: shippingAddress.address.trim(),
              city: shippingAddress.city.trim(),
              postalCode: shippingAddress.postalCode.trim(),
              country: shippingAddress.country?.trim() || "Pakistan",
            },
            paymentMethod,
            itemsPrice,
            shippingPrice,
            taxPrice,
            totalPrice,
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      // Clear cart after successful order creation
      cart.items = [];
      await cart.save({ session });
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to place order",
    });
  } finally {
    await session.endSession();
  }
};

// Get logged-in user's orders
export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("orderItems.product", "name slug")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
};

// Get single order
export const getOrderById = async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate("orderItems.product", "name slug");

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  res.status(200).json({
    success: true,
    order,
  });
};

// Admin: Get all orders
export const getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    orders,
  });
};

// Admin: Update order status
export const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body

  const allowedStatuses = [
    "Processing",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled",
  ]

  if (!allowedStatuses.includes(orderStatus)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status.",
    })
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { orderStatus },
    { new: true, runValidators: true }
  ).populate("user", "name email")

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found.",
    })
  }

  res.status(200).json({
    success: true,
    message: "Order status updated successfully.",
    order,
  })
}
