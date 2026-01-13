import Product from "../models/product.model.js";
import XLSX from "xlsx";
import csvParser from "csv-parser";
import { Readable } from "stream";

/**
 * Bulk upload products from CSV/Excel file
 */
export const bulkUploadProducts = async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ 
				success: false, 
				message: "No file uploaded. Please upload a CSV or Excel file." 
			});
		}

		const fileExtension = req.file.originalname.split('.').pop().toLowerCase();
		let products = [];

		// Parse CSV file
		if (fileExtension === 'csv') {
			products = await parseCSV(req.file.buffer);
		} 
		// Parse Excel file (xlsx, xls)
		else if (['xlsx', 'xls'].includes(fileExtension)) {
			products = parseExcel(req.file.buffer);
		} 
		else {
			return res.status(400).json({ 
				success: false, 
				message: "Invalid file format. Please upload a CSV or Excel (.xlsx, .xls) file." 
			});
		}

		if (!products || products.length === 0) {
			return res.status(400).json({ 
				success: false, 
				message: "No valid products found in the file." 
			});
		}

		// Validate and prepare products
		const validProducts = [];
		const errors = [];

		products.forEach((product, index) => {
			const validation = validateProductData(product, index + 2); // +2 because row 1 is header
			
			if (validation.isValid) {
				validProducts.push({
					name: product.name.trim(),
					description: product.description.trim(),
					price: parseFloat(product.price),
					image: product.image.trim(),
					category: product.category.toLowerCase().trim(),
					stock: product.stock ? parseInt(product.stock) : 0,
					isActive: true
				});
			} else {
				errors.push(validation.errors);
			}
		});

		if (validProducts.length === 0) {
			return res.status(400).json({ 
				success: false, 
				message: "No valid products to upload.",
				errors: errors.flat()
			});
		}

		// Insert products into database
		const insertedProducts = await Product.insertMany(validProducts, { ordered: false });

		res.status(201).json({ 
			success: true, 
			message: `Successfully uploaded ${insertedProducts.length} products.`,
			data: {
				total: products.length,
				successful: insertedProducts.length,
				failed: products.length - insertedProducts.length,
				errors: errors.flat()
			}
		});

	} catch (error) {
		console.error("Error in bulk upload:", error.message);
		res.status(500).json({ 
			success: false, 
			message: "Server error during bulk upload.",
			error: error.message 
		});
	}
};

/**
 * Parse CSV file
 */
const parseCSV = (buffer) => {
	return new Promise((resolve, reject) => {
		const products = [];
		const stream = Readable.from(buffer.toString());

		stream
			.pipe(csvParser())
			.on('data', (row) => {
				products.push(row);
			})
			.on('end', () => {
				resolve(products);
			})
			.on('error', (error) => {
				reject(error);
			});
	});
};

/**
 * Parse Excel file
 */
const parseExcel = (buffer) => {
	try {
		const workbook = XLSX.read(buffer, { type: 'buffer' });
		const sheetName = workbook.SheetNames[0];
		const worksheet = workbook.Sheets[sheetName];
		const jsonData = XLSX.utils.sheet_to_json(worksheet);
		
		return jsonData;
	} catch (error) {
		throw new Error(`Failed to parse Excel file: ${error.message}`);
	}
};

/**
 * Validate product data
 */
const validateProductData = (product, rowNumber) => {
	const errors = [];
	const validCategories = ["electronics", "clothing", "books", "home", "sports", "beauty", "toys", "food", "other"];

	// Check required fields
	if (!product.name || product.name.trim() === '') {
		errors.push(`Row ${rowNumber}: Product name is required`);
	}

	if (!product.description || product.description.trim().length < 10) {
		errors.push(`Row ${rowNumber}: Description is required (minimum 10 characters)`);
	}

	if (!product.price || isNaN(parseFloat(product.price)) || parseFloat(product.price) < 0) {
		errors.push(`Row ${rowNumber}: Valid price is required (must be a positive number)`);
	}

	if (!product.image || product.image.trim() === '') {
		errors.push(`Row ${rowNumber}: Image URL is required`);
	}

	if (!product.category || !validCategories.includes(product.category.toLowerCase().trim())) {
		errors.push(`Row ${rowNumber}: Valid category is required. Must be one of: ${validCategories.join(', ')}`);
	}

	if (product.stock && (isNaN(parseInt(product.stock)) || parseInt(product.stock) < 0)) {
		errors.push(`Row ${rowNumber}: Stock must be a non-negative number`);
	}

	return {
		isValid: errors.length === 0,
		errors
	};
};

/**
 * Download sample template
 */
export const downloadTemplate = async (req, res) => {
	try {
		const { format = 'csv' } = req.query;

		const sampleData = [
			{
				name: "Sample Product 1",
				description: "This is a sample product description with minimum 10 characters",
				price: 29.99,
				image: "https://example.com/image1.jpg",
				category: "electronics",
				stock: 100
			},
			{
				name: "Sample Product 2",
				description: "Another sample product with detailed description",
				price: 49.99,
				image: "https://example.com/image2.jpg",
				category: "clothing",
				stock: 50
			}
		];

		if (format === 'csv') {
			// Generate CSV
			const csv = [
				'name,description,price,image,category,stock',
				...sampleData.map(p => 
					`"${p.name}","${p.description}",${p.price},"${p.image}","${p.category}",${p.stock}`
				)
			].join('\n');

			res.setHeader('Content-Type', 'text/csv');
			res.setHeader('Content-Disposition', 'attachment; filename=product_template.csv');
			res.send(csv);
		} else {
			// Generate Excel
			const worksheet = XLSX.utils.json_to_sheet(sampleData);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
			
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

			res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
			res.setHeader('Content-Disposition', 'attachment; filename=product_template.xlsx');
			res.send(buffer);
		}

	} catch (error) {
		console.error("Error generating template:", error.message);
		res.status(500).json({ 
			success: false, 
			message: "Failed to generate template" 
		});
	}
};

/**
 * Get bulk upload history/statistics
 */
export const getBulkUploadStats = async (req, res) => {
	try {
		const stats = {
			totalProducts: await Product.countDocuments(),
			activeProducts: await Product.countDocuments({ isActive: true }),
			categories: await Product.aggregate([
				{ $group: { _id: "$category", count: { $sum: 1 } } },
				{ $sort: { count: -1 } }
			]),
			recentUploads: await Product.find()
				.sort({ createdAt: -1 })
				.limit(10)
				.select('name category price createdAt')
		};

		res.status(200).json({ 
			success: true, 
			data: stats 
		});
	} catch (error) {
		console.error("Error fetching stats:", error.message);
		res.status(500).json({ 
			success: false, 
			message: "Failed to fetch statistics" 
		});
	}
};
