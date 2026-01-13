import express from "express";
import {
	createReview,
	getProductReviews,
	getUserReviewForProduct,
	canUserReview,
	updateReview,
	deleteReview,
	markReviewHelpful,
	getAllReviews,
	moderateReview,
	addAdminResponse,
	getUserReviews,
} from "../controllers/review.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import {
	validateReview,
	validateReviewUpdate,
	validateMongoId,
	validateProductId,
	validatePagination,
} from "../middleware/validation.js";

const router = express.Router();

// Public routes
router.get("/product/:productId", validateProductId, validatePagination, getProductReviews);

// Authenticated user routes
router.post("/", authenticate, validateReview, createReview);
router.get("/my-reviews", authenticate, validatePagination, getUserReviews);
router.get("/product/:productId/my-review", authenticate, validateProductId, getUserReviewForProduct);
router.get("/product/:productId/can-review", authenticate, validateProductId, canUserReview);
router.put("/:id", authenticate, validateMongoId, validateReviewUpdate, updateReview);
router.delete("/:id", authenticate, validateMongoId, deleteReview);
router.post("/:id/helpful", authenticate, validateMongoId, markReviewHelpful);

// Admin routes
router.get("/admin/all", authenticate, authorize("admin"), validatePagination, getAllReviews);
router.put("/:id/moderate", authenticate, authorize("admin"), validateMongoId, moderateReview);
router.post("/:id/admin-response", authenticate, authorize("admin"), validateMongoId, addAdminResponse);

export default router;
