import mongoose from "mongoose";
import Product from "../models/product.model.js";

export const getProducts = async (req, res) => {
	try {
		const { page = 1, limit = 20, category, search, sortBy = "createdAt", order = "desc" } = req.query;
		const skip = (page - 1) * limit;

		// Build filter object
		const filter = { isActive: true };
		
		if (category && category !== "all") {
			filter.category = category;
		}
		
		if (search) {
			filter.$or = [
				{ name: { $regex: search, $options: "i" } },
				{ description: { $regex: search, $options: "i" } }
			];
		}

		// Build sort object
		const sortOrder = order === "asc" ? 1 : -1;
		const sort = { [sortBy]: sortOrder };

		const products = await Product.find(filter)
			.sort(sort)
			.skip(skip)
			.limit(parseInt(limit));

		const total = await Product.countDocuments(filter);

		res.status(200).json({ 
			success: true, 
			data: products,
			pagination: {
				page: parseInt(page),
				limit: parseInt(limit),
				total,
				pages: Math.ceil(total / limit)
			}
		});
	} catch (error) {
		console.log("error in fetching products:", error.message);
		res.status(500).json({ success: false, message: "Server Error" });
	}
};

export const getProductById = async (req, res) => {
	const { id } = req.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return res.status(404).json({ success: false, message: "Invalid Product Id" });
	}

	try {
		const product = await Product.findById(id);
		
		if (!product) {
			return res.status(404).json({ success: false, message: "Product not found" });
		}
		
		res.status(200).json({ success: true, data: product });
	} catch (error) {
		console.log("error in fetching product:", error.message);
		res.status(500).json({ success: false, message: "Server Error" });
	}
};

export const createProduct = async (req, res) => {
	const product = req.body;

	const newProduct = new Product({
		...product,
		stock: product.stock || 0,
	});

	try {
		await newProduct.save();
		res.status(201).json({ success: true, data: newProduct, message: "Product created successfully" });
	} catch (error) {
		console.error("Error in Create product:", error.message);
		res.status(500).json({ success: false, message: "Server Error" });
	}
};

export const updateProduct = async (req, res) => {
	const { id } = req.params;
	const product = req.body;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return res.status(404).json({ success: false, message: "Invalid Product Id" });
	}

	try {
		const updatedProduct = await Product.findByIdAndUpdate(id, product, { 
			new: true, 
			runValidators: true 
		});
		
		if (!updatedProduct) {
			return res.status(404).json({ success: false, message: "Product not found" });
		}
		
		res.status(200).json({ success: true, data: updatedProduct, message: "Product updated successfully" });
	} catch (error) {
		console.error("Error in Update product:", error.message);
		res.status(500).json({ success: false, message: "Server Error" });
	}
};

export const deleteProduct = async (req, res) => {
	const { id } = req.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return res.status(404).json({ success: false, message: "Invalid Product Id" });
	}

	try {
		const deletedProduct = await Product.findByIdAndDelete(id);
		
		if (!deletedProduct) {
			return res.status(404).json({ success: false, message: "Product not found" });
		}
		
		res.status(200).json({ success: true, message: "Product deleted successfully" });
	} catch (error) {
		console.log("error in deleting product:", error.message);
		res.status(500).json({ success: false, message: "Server Error" });
	}
};
