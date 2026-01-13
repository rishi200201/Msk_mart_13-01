import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import { createNotification } from "./notification.controller.js";
import { 
	sendOrderConfirmationEmail, 
	sendPaymentVerifiedEmail, 
	sendOrderStatusUpdateEmail,
	sendInvoiceEmail 
} from "../utils/emailService.js";
import { generateInvoicePDF } from "../utils/pdfGenerator.js";
import { POINTS_PER_500_SPENT } from "./loyalty.controller.js";

export const createOrder = async (req, res) => {
	try {
		const {
			items,
			shippingAddress,
			contactInfo,
			orderNotes,
			paymentMethod = "google_pay",
			paymentData,
			paymentStatus = "pending",
			status = "pending",
			deliveryType = "self",
			pickupTimeSlot,
			deliveryDistance = 0,
			deliveryCharge = 0,
		} = req.body;

		// Validate and calculate totals
		let subtotal = 0;
		const orderItems = [];

		for (const item of items) {
			// Verify product exists
			const product = await Product.findById(item.product || item._id);
			if (!product) {
				return res.status(400).json({
					success: false,
					message: `Product not found: ${item.product || item._id}`,
				});
			}

			// Check stock availability
			if (product.stock < item.quantity) {
				return res.status(400).json({
					success: false,
					message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
				});
			}

			const itemTotal = product.price * item.quantity;
			subtotal += itemTotal;

			orderItems.push({
				product: product._id,
				quantity: item.quantity,
				price: product.price,
			});

			// Only update stock if payment is completed (receipt uploaded)
			if (paymentStatus === "completed") {
				await Product.findByIdAndUpdate(
					product._id,
					{ $inc: { stock: -item.quantity } }
				);
			}
		}

		// Calculate tax (8%)
		const tax = subtotal * 0.08;
		const shipping = deliveryCharge; // Use deliveryCharge as shipping
		const totalAmount = subtotal + tax + shipping;

		// Create the order
		const newOrder = new Order({
			user: req.user._id,
			items: orderItems,
			subtotal,
			tax,
			shipping,
			totalAmount,
			shippingAddress,
			contactInfo,
			orderNotes,
			deliveryType,
			pickupTimeSlot,
			deliveryDistance,
			deliveryCharge,
			paymentMethod,
			paymentData: {
				upiId: paymentData?.upiId || "rishi20020107-1@okhdfcbank",
				transactionId: paymentData?.transactionId || `TXN${Date.now()}`,
				paymentTimestamp: new Date(),
				verificationStatus: paymentStatus === "completed" ? "verified" : "pending",
				verificationAttempts: 0,
			},
			paymentStatus: paymentStatus,
			status: status,
		});

		await newOrder.save();

		// Populate the order with product details
		const populatedOrder = await Order.findById(newOrder._id)
			.populate({
				path: "items.product",
				select: "name image price category",
			})
			.populate({
				path: "user",
				select: "name email phone",
			});

		// Create notification for order placed
		try {
			const io = req.app.get('io');
			await createNotification({
				recipient: populatedOrder.user._id,
				type: "order_placed",
				title: "Order Placed Successfully! 🎉",
				message: `Your order #${populatedOrder._id.toString().substring(0, 8)} has been placed and is being processed.`,
				icon: "order",
				priority: "medium",
				actionUrl: `/orders/${populatedOrder._id}`,
				actionText: "View Order",
				metadata: {
					orderId: populatedOrder._id,
				},
			}, io);
		} catch (notificationError) {
			console.error("Failed to create order notification:", notificationError);
		}

		// Generate PDF invoice
		try {
			const invoiceData = {
				orderId: populatedOrder._id.toString(),
				orderDate: populatedOrder.createdAt,
				userName: populatedOrder.user.name,
				email: populatedOrder.contactInfo.email,
				phone: populatedOrder.contactInfo.phone,
				shippingAddress: populatedOrder.shippingAddress,
				deliveryType: populatedOrder.deliveryType,
				pickupTimeSlot: populatedOrder.pickupTimeSlot,
				deliveryDistance: populatedOrder.deliveryDistance,
				deliveryCharge: populatedOrder.deliveryCharge,
				items: populatedOrder.items.map(item => ({
					name: item.product.name,
					quantity: item.quantity,
					price: item.price,
				})),
				subtotal: populatedOrder.subtotal,
				tax: populatedOrder.tax,
				shipping: populatedOrder.shipping,
				totalAmount: populatedOrder.totalAmount,
				paymentMethod: populatedOrder.paymentMethod,
				paymentStatus: populatedOrder.paymentStatus,
				transactionId: populatedOrder.paymentData?.transactionId,
				status: populatedOrder.status,
			};

			const pdfBuffer = await generateInvoicePDF(invoiceData);

			// Admin email address from environment or default
			const adminEmail = process.env.ADMIN_EMAIL || "rishi20020107@gmail.com";

			// Send invoice to customer
			sendInvoiceEmail(populatedOrder.contactInfo.email, invoiceData, pdfBuffer).catch(err => {
				console.error("Failed to send invoice to customer:", err);
			});

			// Send invoice copy to admin
			sendInvoiceEmail(adminEmail, invoiceData, pdfBuffer).catch(err => {
				console.error("Failed to send invoice to admin:", err);
			});

			// Prepare WhatsApp data (can be sent via external service)
			const whatsappNumber = populatedOrder.contactInfo.phone;
			const whatsappMessage = `
🧾 *Invoice - Order #${populatedOrder._id.toString().substring(0, 8)}*

Hi ${populatedOrder.user.name},

Thank you for your order! Your invoice is attached.

*Order Summary:*
📦 Items: ${populatedOrder.items.length}
💰 Total: ₹${populatedOrder.totalAmount.toFixed(2)}
🚚 Delivery: ${populatedOrder.deliveryType === "self" ? `Self Pickup at ${populatedOrder.pickupTimeSlot}` : `Home Delivery (${populatedOrder.deliveryDistance}km)`}

Payment Status: ${populatedOrder.paymentStatus.toUpperCase()}

View your order details in the app.

MSK MART - Premium E-Commerce
			`.trim();

			console.log(`📱 WhatsApp message prepared for ${whatsappNumber}:`, whatsappMessage);
			// TODO: Integrate with WhatsApp Business API to send PDF
			// You can use Twilio, WhatsApp Business Cloud API, or other services

		} catch (pdfError) {
			console.error("Failed to generate or send invoice PDF:", pdfError);
			// Continue even if PDF generation fails
		}

		// Send order confirmation email (non-blocking)
		const emailData = {
			orderId: populatedOrder._id.toString(),
			userName: populatedOrder.user.name,
			orderDate: populatedOrder.createdAt,
			items: populatedOrder.items.map(item => ({
				name: item.product.name,
				quantity: item.quantity,
				price: item.price,
			})),
			subtotal: populatedOrder.subtotal,
			tax: populatedOrder.tax,
			shipping: populatedOrder.shipping,
			totalAmount: populatedOrder.totalAmount,
			paymentMethod: populatedOrder.paymentMethod,
			paymentStatus: populatedOrder.paymentStatus,
			shippingAddress: populatedOrder.shippingAddress,
		};
		
		sendOrderConfirmationEmail(populatedOrder.user.email, emailData).catch(err => {
			console.error("Failed to send order confirmation email:", err);
		});

		res.status(201).json({
			success: true,
			message: paymentStatus === "completed" 
				? "Order created and payment confirmed successfully!" 
				: "Order created successfully. Please verify your payment.",
			data: populatedOrder,
		});
	} catch (error) {
		console.error("Create order error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Verify payment for an order
export const verifyPayment = async (req, res) => {
	try {
		const { orderId } = req.params;
		const { transactionId, upiRefNumber } = req.body;

		if (!mongoose.Types.ObjectId.isValid(orderId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order ID",
			});
		}

		const order = await Order.findById(orderId);

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		// Check if user owns the order
		if (order.user.toString() !== req.user._id.toString()) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		// Check if already verified
		if (order.paymentStatus === "completed") {
			return res.status(400).json({
				success: false,
				message: "Payment already verified",
			});
		}

		// Simulate payment verification (In production, integrate with payment gateway API)
		// For now, we'll mark as verified after user confirmation
		const verificationSuccess = true; // In production, verify with UPI gateway

		if (verificationSuccess) {
			order.paymentStatus = "completed";
			order.status = "processing";
			order.paymentVerifiedAt = new Date();
			order.paymentData = {
				...order.paymentData,
				verificationStatus: "verified",
				transactionId: transactionId || order.paymentData?.transactionId,
				upiRefNumber: upiRefNumber || `UPI${Date.now()}`,
				verificationAttempts: (order.paymentData?.verificationAttempts || 0) + 1,
				lastVerificationAttempt: new Date(),
			};

			await order.save();

			// Note: Points are NOT awarded here automatically
			// User must manually claim points via claimPoints endpoint
			// This prevents duplicate point awards and gives user control

			const populatedOrder = await Order.findById(order._id)
				.populate({
					path: "items.product",
					select: "name image price category",
				})
				.populate({
					path: "user",
					select: "name email",
				});

			// Send payment verification email (non-blocking)
			const emailData = {
				orderId: populatedOrder._id.toString(),
				userName: populatedOrder.user.name,
				totalAmount: populatedOrder.totalAmount,
				transactionId: populatedOrder.paymentData.transactionId,
				paymentMethod: populatedOrder.paymentMethod,
			};
			
			sendPaymentVerifiedEmail(populatedOrder.user.email, emailData).catch(err => {
				console.error("Failed to send payment verification email:", err);
			});

			// Create notification for successful payment
			try {
				const io = req.app.get('io');
				await createNotification({
					recipient: populatedOrder.user._id,
					type: "payment_success",
					title: "Payment Successful! 💳✅",
					message: `Payment of ₹${populatedOrder.totalAmount} for order #${populatedOrder._id.toString().substring(0, 8)} has been verified.`,
					icon: "payment",
					priority: "high",
					actionUrl: `/orders/${populatedOrder._id}`,
					actionText: "View Order",
					metadata: {
						orderId: populatedOrder._id,
					},
				}, io);
			} catch (notificationError) {
				console.error("Failed to create payment notification:", notificationError);
			}

			res.status(200).json({
				success: true,
				message: "Payment verified successfully. You can now claim your loyalty points!",
				data: populatedOrder,
			});
		} else {
			// Update verification attempts
			order.paymentData = {
				...order.paymentData,
				verificationAttempts: (order.paymentData?.verificationAttempts || 0) + 1,
				lastVerificationAttempt: new Date(),
			};
			await order.save();

			res.status(400).json({
				success: false,
				message: "Payment verification failed. Please try again or contact support.",
			});
		}
	} catch (error) {
		console.error("Verify payment error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Cancel order if payment not verified within time
export const cancelUnverifiedOrder = async (req, res) => {
	try {
		const { orderId } = req.params;

		if (!mongoose.Types.ObjectId.isValid(orderId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order ID",
			});
		}

		const order = await Order.findById(orderId);

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		// Check if user owns the order
		if (order.user.toString() !== req.user._id.toString()) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		// Only cancel if payment is pending
		if (order.paymentStatus !== "pending") {
			return res.status(400).json({
				success: false,
				message: "Cannot cancel this order",
			});
		}

		// Restore stock
		for (const item of order.items) {
			await Product.findByIdAndUpdate(
				item.product,
				{ $inc: { stock: item.quantity } }
			);
		}

		order.status = "cancelled";
		order.paymentStatus = "failed";
		await order.save();

		res.status(200).json({
			success: true,
			message: "Order cancelled and stock restored",
			data: order,
		});
	} catch (error) {
		console.error("Cancel order error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get all orders (Admin only)
export const getOrders = async (req, res) => {
	try {
		const { page = 1, limit = 10, status } = req.query;
		const skip = (page - 1) * limit;

		const filter = {};
		if (status) {
			filter.status = status;
		}

		const orders = await Order.find(filter)
			.populate({
				path: "items.product",
				select: "name image price category",
			})
			.populate({
				path: "user",
				select: "name email",
			})
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Order.countDocuments(filter);

		res.status(200).json({
			success: true,
			data: {
				orders,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Get orders error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get user's orders
export const getUserOrders = async (req, res) => {
	try {
		const { page = 1, limit = 10 } = req.query;
		const skip = (page - 1) * limit;

		const orders = await Order.find({ user: req.user._id })
			.populate({
				path: "items.product",
				select: "name image price category",
			})
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Order.countDocuments({ user: req.user._id });

		res.status(200).json({
			success: true,
			data: {
				orders,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Get user orders error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get order by ID
export const getOrderById = async (req, res) => {
	try {
		const { id } = req.params;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order ID",
			});
		}

		const order = await Order.findById(id)
			.populate({
				path: "items.product",
				select: "name image price category",
			})
			.populate({
				path: "user",
				select: "name email",
			});

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		// Check if user owns the order or is admin
		if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		res.status(200).json({
			success: true,
			data: order,
		});
	} catch (error) {
		console.error("Get order by ID error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Update order status (Admin only)
export const updateOrderStatus = async (req, res) => {
	try {
		const { id } = req.params;
		const { status } = req.body;

		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order ID",
			});
		}

		const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
		if (!validStatuses.includes(status)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order status",
			});
		}

		const order = await Order.findById(id);
		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		order.status = status;
		if (status === "delivered") {
			order.deliveryDate = new Date();
		}

		await order.save();

		const updatedOrder = await Order.findById(id)
			.populate({
				path: "items.product",
				select: "name image price category",
			})
			.populate({
				path: "user",
				select: "name email",
			});

		// Send order status update email (non-blocking)
		const emailData = {
			orderId: updatedOrder._id.toString(),
			userName: updatedOrder.user.name,
			status: updatedOrder.status,
		};
		
		sendOrderStatusUpdateEmail(updatedOrder.user.email, emailData).catch(err => {
			console.error("Failed to send order status update email:", err);
		});

		// Create notification for status update
		try {
			const io = req.app.get('io');
			const statusMessages = {
				pending: "Your order is being reviewed.",
				processing: "Your order is being prepared for shipment.",
				shipped: "Your order has been shipped and is on its way!",
				delivered: "Your order has been delivered successfully!",
				cancelled: "Your order has been cancelled."
			};

			const statusEmojis = {
				pending: "⏳",
				processing: "📦",
				shipped: "🚚",
				delivered: "✅",
				cancelled: "❌"
			};

			const priority = status === "delivered" || status === "cancelled" ? "high" : "medium";

			await createNotification({
				recipient: updatedOrder.user._id,
				type: `order_${status}`,
				title: `${statusEmojis[status]} Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
				message: `Order #${updatedOrder._id.toString().substring(0, 8)} - ${statusMessages[status]}`,
				icon: "order",
				priority: priority,
				actionUrl: `/orders/${updatedOrder._id}`,
				actionText: "View Order",
				metadata: {
					orderId: updatedOrder._id,
				},
			}, io);
		} catch (notificationError) {
			console.error("Failed to create status update notification:", notificationError);
		}

		res.status(200).json({
			success: true,
			message: "Order status updated successfully",
			data: updatedOrder,
		});
	} catch (error) {
		console.error("Update order status error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Claim loyalty points for an order
export const claimPoints = async (req, res) => {
	try {
		const orderId = req.params.id; // Route param is :id not :orderId

		if (!mongoose.Types.ObjectId.isValid(orderId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid order ID",
			});
		}

		const order = await Order.findById(orderId);

		if (!order) {
			return res.status(404).json({
				success: false,
				message: "Order not found",
			});
		}

		// Check if user owns the order
		if (order.user.toString() !== req.user._id.toString()) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		// Check if points already claimed
		if (order.pointsClaimed) {
			return res.status(400).json({
				success: false,
				message: "Points already claimed for this order",
				alreadyClaimed: true,
			});
		}

		// Calculate and award loyalty points
		const pointsEarned = Math.floor((order.totalAmount / 500) * POINTS_PER_500_SPENT);
		
		if (pointsEarned > 0) {
			const user = await User.findById(order.user);
			if (user) {
				user.loyaltyPoints += pointsEarned;
				user.totalSpent += order.totalAmount;
				user.purchaseHistory.push({
					orderId: order._id,
					amount: order.totalAmount,
					pointsEarned: pointsEarned,
					purchaseDate: new Date(),
				});
				await user.save();

				// Mark points as claimed in order
				order.pointsClaimed = true;
				order.pointsClaimedAt = new Date();
				await order.save();

				// Create notification for points earned
				await createNotification({
					userId: user._id,
					type: 'loyalty',
					title: '🎉 Points Earned!',
					message: `You've earned ${pointsEarned} loyalty points from your order! New balance: ${user.loyaltyPoints} points`,
					priority: 'medium',
					metadata: {
						pointsEarned,
						orderId: order._id,
						newTotal: user.loyaltyPoints
					}
				});

				res.status(200).json({
					success: true,
					message: `Successfully claimed ${pointsEarned} loyalty points!`,
					data: {
						pointsEarned,
						newTotalPoints: user.loyaltyPoints,
						totalSpent: user.totalSpent,
					},
				});
			} else {
				res.status(404).json({
					success: false,
					message: "User not found",
				});
			}
		} else {
			res.status(400).json({
				success: false,
				message: "Order amount too low to earn points (minimum ₹500)",
			});
		}
	} catch (error) {
		console.error("Claim points error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};
