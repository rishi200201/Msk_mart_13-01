import multer from "multer";
import path from "path";

// Configure memory storage for file uploads
const storage = multer.memoryStorage();

// File filter to accept only CSV and Excel files
const fileFilter = (req, file, cb) => {
	const allowedExtensions = ['.csv', '.xlsx', '.xls'];
	const ext = path.extname(file.originalname).toLowerCase();
	
	if (allowedExtensions.includes(ext)) {
		cb(null, true);
	} else {
		cb(new Error('Only CSV and Excel files are allowed'), false);
	}
};

// Multer configuration
const upload = multer({
	storage: storage,
	fileFilter: fileFilter,
	limits: {
		fileSize: 5 * 1024 * 1024 // 5MB limit
	}
});

export default upload;
