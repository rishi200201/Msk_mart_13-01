import express from "express";
import {
	createOrder,
	getOrders,
	getOrderById,
	updateOrderStatus,
	getUserOrders,
	verifyPayment,
	cancelUnverifiedOrder,
	claimPoints,
} from "../controllers/order.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateOrder, validateOrderStatus, validateMongoId, validatePagination } from "../middleware/validation.js";

const router = express.Router();

// Create new order (authenticated users only)
router.post("/", authenticate, validateOrder, createOrder);

// Verify payment for an order (authenticated users only)
router.post("/:id/verify-payment", authenticate, validateMongoId, verifyPayment);

// Claim loyalty points for an order (authenticated users only)
router.post("/:id/claim-points", authenticate, validateMongoId, claimPoints);

// Cancel unverified order (authenticated users only)
router.post("/:id/cancel", authenticate, validateMongoId, cancelUnverifiedOrder);

// Get user's orders (authenticated users only)
router.get("/my-orders", authenticate, validatePagination, getUserOrders);

// Admin routes - Must be before /:id route
router.get("/admin/all", authenticate, authorize("admin"), validatePagination, getOrders);

// Get order by ID (authenticated users only)
router.get("/:id", authenticate, validateMongoId, getOrderById);

// Update order status (admin only)
router.put("/:id/status", authenticate, authorize("admin"), validateMongoId, validateOrderStatus, updateOrderStatus);

export default router;
