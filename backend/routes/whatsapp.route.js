import express from "express";
import multer from "multer";
import { sendReceiptToWhatsApp } from "../controllers/whatsapp.controller.js";

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
	storage: storage,
	limits: {
		fileSize: 5 * 1024 * 1024, // 5MB limit
	},
	fileFilter: (req, file, cb) => {
		// Accept images only
		if (file.mimetype.startsWith('image/')) {
			cb(null, true);
		} else {
			cb(new Error('Only image files are allowed!'), false);
		}
	}
});

// POST /api/whatsapp/send-receipt
router.post("/send-receipt", upload.single('receipt'), sendReceiptToWhatsApp);

export default router;
