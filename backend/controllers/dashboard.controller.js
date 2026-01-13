import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
	try {
		// Get total counts
		const totalProducts = await Product.countDocuments();
		const totalUsers = await User.countDocuments({ role: "user" });
		const totalOrders = await Order.countDocuments();
		const totalRevenue = await Order.aggregate([
			{ $match: { paymentStatus: "completed" } },
			{ $group: { _id: null, total: { $sum: "$totalAmount" } } }
		]);

		// Get products by category
		const productsByCategory = await Product.aggregate([
			{ $group: { _id: "$category", count: { $sum: 1 } } },
			{ $sort: { count: -1 } }
		]);

		// Get low stock products (stock < 10)
		const lowStockProducts = await Product.find({ stock: { $lt: 10 } })
			.select("name stock category price")
			.sort({ stock: 1 })
			.limit(10);

		// Get recent orders
		const recentOrders = await Order.find()
			.populate({
				path: "user",
				select: "name email"
			})
			.populate({
				path: "items.product",
				select: "name price image"
			})
			.sort({ createdAt: -1 })
			.limit(10);

		// Get order status distribution
		const ordersByStatus = await Order.aggregate([
			{ $group: { _id: "$status", count: { $sum: 1 } } },
		]);

		// Get revenue by month (last 6 months)
		const sixMonthsAgo = new Date();
		sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

		const revenueByMonth = await Order.aggregate([
			{
				$match: {
					paymentStatus: "completed",
					createdAt: { $gte: sixMonthsAgo }
				}
			},
			{
				$group: {
					_id: {
						year: { $year: "$createdAt" },
						month: { $month: "$createdAt" }
					},
					revenue: { $sum: "$totalAmount" },
					orders: { $sum: 1 }
				}
			},
			{ $sort: { "_id.year": 1, "_id.month": 1 } }
		]);

		// Get top selling products
		const topSellingProducts = await Order.aggregate([
			{ $match: { paymentStatus: "completed" } },
			{ $unwind: "$items" },
			{
				$group: {
					_id: "$items.product",
					totalQuantity: { $sum: "$items.quantity" },
					totalRevenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } }
				}
			},
			{ $sort: { totalQuantity: -1 } },
			{ $limit: 5 },
			{
				$lookup: {
					from: "products",
					localField: "_id",
					foreignField: "_id",
					as: "productDetails"
				}
			},
			{ $unwind: "$productDetails" }
		]);

		// Get user growth (last 6 months)
		const userGrowth = await User.aggregate([
			{
				$match: {
					createdAt: { $gte: sixMonthsAgo },
					role: "user"
				}
			},
			{
				$group: {
					_id: {
						year: { $year: "$createdAt" },
						month: { $month: "$createdAt" }
					},
					count: { $sum: 1 }
				}
			},
			{ $sort: { "_id.year": 1, "_id.month": 1 } }
		]);

		// Get payment methods distribution
		const paymentMethodsDistribution = await Order.aggregate([
			{ $match: { paymentStatus: "completed" } },
			{ $group: { _id: "$paymentMethod", count: { $sum: 1 } } },
		]);

		res.status(200).json({
			success: true,
			data: {
				overview: {
					totalProducts,
					totalUsers,
					totalOrders,
					totalRevenue: totalRevenue[0]?.total || 0,
				},
				productsByCategory,
				lowStockProducts,
				recentOrders,
				ordersByStatus,
				revenueByMonth,
				topSellingProducts,
				userGrowth,
				paymentMethodsDistribution,
			},
		});
	} catch (error) {
		console.error("Dashboard stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get user activity history (Admin only)
export const getUserActivity = async (req, res) => {
	try {
		const { page = 1, limit = 20 } = req.query;
		const skip = (page - 1) * limit;

		// Get recent user registrations
		const recentUsers = await User.find({ role: "user" })
			.select("name email createdAt isActive")
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit));

		const totalUsers = await User.countDocuments({ role: "user" });

		// Get user order activity
		const userOrderActivity = await Order.aggregate([
			{
				$group: {
					_id: "$user",
					totalOrders: { $sum: 1 },
					totalSpent: { $sum: "$totalAmount" },
					lastOrderDate: { $max: "$createdAt" }
				}
			},
			{ $sort: { totalSpent: -1 } },
			{ $limit: 10 },
			{
				$lookup: {
					from: "users",
					localField: "_id",
					foreignField: "_id",
					as: "userDetails"
				}
			},
			{ $unwind: "$userDetails" }
		]);

		res.status(200).json({
			success: true,
			data: {
				recentUsers,
				userOrderActivity,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total: totalUsers,
					pages: Math.ceil(totalUsers / limit),
				},
			},
		});
	} catch (error) {
		console.error("User activity error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};
