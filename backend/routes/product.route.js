import express from "express";

import { createProduct, deleteProduct, getProducts, getProductById, updateProduct } from "../controllers/product.controller.js";
import { bulkUploadProducts, downloadTemplate, getBulkUploadStats } from "../controllers/bulkUpload.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateProduct, validateProductUpdate, validateMongoId, validatePagination } from "../middleware/validation.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", validatePagination, getProducts);
router.get("/:id", validateMongoId, getProductById);
router.post("/", authenticate, authorize("admin"), validateProduct, createProduct);
router.put("/:id", authenticate, authorize("admin"), validateMongoId, validateProductUpdate, updateProduct);
router.delete("/:id", authenticate, authorize("admin"), validateMongoId, deleteProduct);

// Bulk upload routes
router.post("/bulk-upload", authenticate, authorize("admin"), upload.single('file'), bulkUploadProducts);
router.get("/bulk-upload/template", authenticate, authorize("admin"), downloadTemplate);
router.get("/bulk-upload/stats", authenticate, authorize("admin"), getBulkUploadStats);

export default router;
