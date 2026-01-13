import { create } from "zustand";
import { api } from "../services/api";

export const useProductStore = create((set) => ({
	products: [],
	isLoading: false,
	error: null,
	pagination: null,
	
	setProducts: (products) => set({ products }),
	setLoading: (isLoading) => set({ isLoading }),
	setError: (error) => set({ error }),
	
	createProduct: async (newProduct) => {
		if (!newProduct.name || !newProduct.image || !newProduct.price) {
			return { success: false, message: "Please fill in all required fields." };
		}
		
		// Validate image URL
		try {
			new URL(newProduct.image);
		} catch (e) {
			return { success: false, message: "Please provide a valid image URL (e.g., https://example.com/image.jpg)" };
		}
		
		if (!newProduct.description || newProduct.description.length < 10) {
			return { success: false, message: "Description must be at least 10 characters." };
		}
		
		if (!newProduct.category) {
			return { success: false, message: "Please select a category." };
		}
		
		set({ isLoading: true, error: null });
		
		try {
			const response = await api.products.create(newProduct);
			const data = response.data;
			
			if (data.success) {
				set((state) => ({ 
					products: [...state.products, data.data],
					isLoading: false 
				}));
				return { success: true, message: data.message || "Product created successfully" };
			} else {
				set({ isLoading: false, error: data.message });
				return { success: false, message: data.message || "Failed to create product" };
			}
		} catch (error) {
			const message = error.response?.data?.message || error.response?.data?.errors?.[0]?.message || "Network error. Please try again.";
			set({ isLoading: false, error: message });
			return { success: false, message };
		}
	},
	
	fetchProducts: async (params = {}) => {
		set({ isLoading: true, error: null });
		
		try {
			const response = await api.products.getAll(params);
			const data = response.data;
			
			if (data.success) {
				set({ 
					products: data.data, 
					pagination: data.pagination,
					isLoading: false 
				});
			} else {
				set({ products: [], isLoading: false, error: data.message });
			}
		} catch (error) {
			const message = error.response?.data?.message || "Error fetching products";
			console.error("Error fetching products:", error);
			set({ products: [], isLoading: false, error: message });
		}
	},
	
	deleteProduct: async (pid) => {
		set({ isLoading: true, error: null });
		
		try {
			const response = await api.products.delete(pid);
			const data = response.data;
			
			if (data.success) {
				// update the ui immediately, without needing a refresh
				set((state) => ({ 
					products: state.products.filter((product) => product._id !== pid),
					isLoading: false 
				}));
				return { success: true, message: data.message };
			} else {
				set({ isLoading: false, error: data.message });
				return { success: false, message: data.message };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Network error. Please try again.";
			set({ isLoading: false, error: message });
			return { success: false, message };
		}
	},
	
	updateProduct: async (pid, updatedProduct) => {
		set({ isLoading: true, error: null });
		
		try {
			const response = await api.products.update(pid, updatedProduct);
			const data = response.data;
			
			if (data.success) {
				// update the ui immediately, without needing a refresh
				set((state) => ({
					products: state.products.map((product) => 
						product._id === pid ? data.data : product
					),
					isLoading: false
				}));
				return { success: true, message: data.message || "Product updated successfully" };
			} else {
				set({ isLoading: false, error: data.message });
				return { success: false, message: data.message };
			}
		} catch (error) {
			const message = error.response?.data?.message || "Network error. Please try again.";
			set({ isLoading: false, error: message });
			return { success: false, message };
		}
	},
}));
