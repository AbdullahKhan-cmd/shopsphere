import Order from "../models/order.js";
import Product from "../models/product.js";
import User from "../models/User.js";

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      lowStockProducts,
      orderValueResult,
      paidRevenueResult,
      recentOrders,
      processingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 }, isActive: true }),

      Order.aggregate([
        { $match: { orderStatus: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),

      Order.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
            orderStatus: { $ne: "Cancelled" },
          },
        },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),

      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(8)
        .select("user totalPrice paymentMethod paymentStatus orderStatus createdAt"),

      Order.countDocuments({ orderStatus: "Processing" }),
      Order.countDocuments({ orderStatus: "Confirmed" }),
      Order.countDocuments({ orderStatus: "Shipped" }),
      Order.countDocuments({ orderStatus: "Delivered" }),
      Order.countDocuments({ orderStatus: "Cancelled" }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        lowStockProducts,
        orderValue: orderValueResult[0]?.total || 0,
        paidRevenue: paidRevenueResult[0]?.total || 0,
      },
      orderStatuses: {
        Processing: processingOrders,
        Confirmed: confirmedOrders,
        Shipped: shippedOrders,
        Delivered: deliveredOrders,
        Cancelled: cancelledOrders,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};