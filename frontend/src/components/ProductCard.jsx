import { DeleteIcon, EditIcon } from "@chakra-ui/icons";
import {
	Box,
	Button,
	Heading,
	HStack,
	IconButton,
	Image,
	Input,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Text,
	useDisclosure,
	useToast,
	VStack,
	Badge,
	Flex,
	AspectRatio,
	Tooltip,
	FormControl,
	FormLabel,
	NumberInput,
	NumberInputField,
	NumberInputStepper,
	NumberIncrementStepper,
	NumberDecrementStepper,
} from "@chakra-ui/react";
import { useProductStore } from "../store/product";
import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { FiShoppingCart, FiPlus, FiMinus, FiHeart } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../contexts/WishlistContext";
import { useNavigate } from "react-router-dom";
import RatingStars from "./RatingStars";

const MotionBox = motion(Box);

const ProductCard = ({ product }) => {
	const [updatedProduct, setUpdatedProduct] = useState(product);
	const [isDeleting, setIsDeleting] = useState(false);
	const [isUpdating, setIsUpdating] = useState(false);
	const [imageError, setImageError] = useState(false);
	
	const { user } = useAuth();
	const { addToCart, removeFromCart, getItemQuantity, updateQuantity } = useCart();
	const { toggleWishlist, isInWishlist } = useWishlist();
	const { deleteProduct, updateProduct } = useProductStore();
	const navigate = useNavigate();
	const toast = useToast();
	const { isOpen, onOpen, onClose } = useDisclosure();
	
	const itemQuantity = useMemo(() => getItemQuantity(product._id), [product._id, getItemQuantity]);
	const isAdmin = useMemo(() => user?.role === "admin", [user?.role]);

	// Validate form inputs
	const isFormValid = useMemo(() => {
		return (
			updatedProduct.name?.trim() &&
			updatedProduct.price > 0 &&
			updatedProduct.image?.trim()
		);
	}, [updatedProduct]);

	const handleDeleteProduct = useCallback(async (pid) => {
		if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
			return;
		}

		setIsDeleting(true);
		const { success, message } = await deleteProduct(pid);
		setIsDeleting(false);

		toast({
			title: success ? "Success" : "Error",
			description: message,
			status: success ? "success" : "error",
			duration: 3000,
			isClosable: true,
			position: "top",
		});
	}, [deleteProduct, product.name, toast]);

	const handleUpdateProduct = useCallback(async (pid, updatedProduct) => {
		if (!isFormValid) {
			toast({
				title: "Validation Error",
				description: "Please fill in all fields correctly",
				status: "warning",
				duration: 3000,
				isClosable: true,
				position: "top",
			});
			return;
		}

		setIsUpdating(true);
		const { success, message } = await updateProduct(pid, updatedProduct);
		setIsUpdating(false);

		if (success) {
			onClose();
		}

		toast({
			title: success ? "Success" : "Error",
			description: message || (success ? "Product updated successfully" : "Failed to update product"),
			status: success ? "success" : "error",
			duration: 3000,
			isClosable: true,
			position: "top",
		});
	}, [updateProduct, onClose, toast, isFormValid]);

	const handleAddToCart = useCallback(() => {
		addToCart(product);
		toast({
			title: "Added to Cart",
			description: `${product.name} has been added to your cart`,
			status: "success",
			duration: 2000,
			isClosable: true,
			position: "bottom-right",
		});
	}, [addToCart, product, toast]);

	const handleUpdateQuantity = useCallback((newQuantity) => {
		if (newQuantity === 0) {
			removeFromCart(product._id);
			toast({
				title: "Removed from Cart",
				description: `${product.name} has been removed from your cart`,
				status: "info",
				duration: 2000,
				isClosable: true,
				position: "bottom-right",
			});
		} else {
			updateQuantity(product._id, newQuantity);
		}
	}, [removeFromCart, updateQuantity, product._id, product.name, toast]);

	const handleWishlistToggle = useCallback(async (e) => {
		e.stopPropagation();
		const result = await toggleWishlist(product);
		toast({
			title: result.success ? "Success" : "Error",
			description: result.message,
			status: result.success ? "success" : "error",
			duration: 2000,
			isClosable: true,
			position: "bottom-right",
		});
	}, [toggleWishlist, product, toast]);

	const handleImageError = useCallback(() => {
		setImageError(true);
	}, []);

	const handleModalClose = useCallback(() => {
		setUpdatedProduct(product);
		onClose();
	}, [product, onClose]);

	return (
		<MotionBox
			bg="gray.800"
			borderRadius="2xl"
			overflow="hidden"
			border="1px"
			borderColor="gray.600"
			position="relative"
			whileHover={{ 
				y: -8,
				transition: { duration: 0.2 }
			}}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5 }}
			boxShadow="0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.3)"
			_hover={{
				boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.3)",
				cursor: "pointer",
			}}
			onClick={() => navigate(`/product/${product._id}`)}
		>
			{/* Product Image */}
			<AspectRatio ratio={4/3}>
				<Image 
					src={imageError ? "https://via.placeholder.com/400x300/6B46C1/FFFFFF?text=Image+Not+Found" : product.image}
					alt={product.name} 
					objectFit="cover"
					transition="all 0.3s ease"
					_hover={{ transform: "scale(1.05)" }}
					fallbackSrc="https://via.placeholder.com/400x300/6B46C1/FFFFFF?text=Product+Image"
					loading="lazy"
					onError={handleImageError}
				/>
			</AspectRatio>

			{/* Price Badge */}
			<Badge
				position="absolute"
				top={4}
				right={4}
				bgGradient="linear(135deg, green.400, teal.500)"
				color="white"
				px={3}
				py={1}
				borderRadius="full"
				fontSize="md"
				fontWeight="bold"
				boxShadow="md"
			>
				${Number(product.price).toFixed(2)}
			</Badge>

			{/* Wishlist Button */}
			{user && !isAdmin && (
				<Tooltip label={isInWishlist(product._id) ? "Remove from Wishlist" : "Add to Wishlist"} hasArrow>
					<IconButton
						position="absolute"
						top={4}
						left={4}
						icon={<FiHeart />}
						onClick={handleWishlistToggle}
						size="md"
						borderRadius="full"
						bg={isInWishlist(product._id) ? "red.500" : "gray.600"}
						color={isInWishlist(product._id) ? "white" : "gray.300"}
						_hover={{
							bg: isInWishlist(product._id) ? "red.600" : "red.500",
							color: "white",
							transform: "scale(1.1)",
						}}
						_active={{ transform: "scale(0.95)" }}
						transition="all 0.2s"
						aria-label={isInWishlist(product._id) ? "Remove from Wishlist" : "Add to Wishlist"}
						boxShadow="md"
						backdropFilter="blur(10px)"
					/>
				</Tooltip>
			)}

			{/* Product Content */}
			<Box p={6}>
				<VStack align="start" spacing={4}>
					<Heading 
						as="h3" 
						size="lg" 
						noOfLines={2}
						color="white"
						fontWeight="700"
						lineHeight="1.2"
						minH="2.4em"
					>
						{product.name}
					</Heading>

					<Flex justify="space-between" align="center" w="full" flexWrap="wrap" gap={3}>
						<VStack align="start" spacing={1}>
							{product.ratings?.count > 0 ? (
								<RatingStars
									rating={product.ratings.average}
									count={product.ratings.count}
									size="sm"
								/>
							) : (
								<Text fontSize="xs" color="gray.400">
									No reviews yet
								</Text>
							)}
						</VStack>

						{/* Admin Controls */}
						{isAdmin && (
							<HStack spacing={2} onClick={(e) => e.stopPropagation()}>
								<Tooltip label="Edit product" hasArrow>
									<IconButton
										icon={<EditIcon />}
										onClick={onOpen}
										size="md"
										borderRadius="xl"
										bgGradient="linear(135deg, blue.400, purple.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, blue.500, purple.600)",
											transform: "translateY(-2px)",
										}}
										_active={{ transform: "translateY(0)" }}
										transition="all 0.2s"
										aria-label="Edit product"
										isDisabled={isDeleting}
									/>
								</Tooltip>
								<Tooltip label="Delete product" hasArrow>
									<IconButton
										icon={<DeleteIcon />}
										onClick={() => handleDeleteProduct(product._id)}
										size="md"
										borderRadius="xl"
										bgGradient="linear(135deg, red.400, pink.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, red.500, pink.600)",
											transform: "translateY(-2px)",
										}}
										_active={{ transform: "translateY(0)" }}
										transition="all 0.2s"
										aria-label="Delete product"
										isLoading={isDeleting}
										isDisabled={isDeleting}
									/>
								</Tooltip>
							</HStack>
						)}

						{/* User Cart Controls */}
						{!isAdmin && user && (
							<VStack spacing={2} align="end" onClick={(e) => e.stopPropagation()}>
								{itemQuantity === 0 ? (
									<Button
										leftIcon={<FiShoppingCart />}
										onClick={handleAddToCart}
										size="sm"
										borderRadius="xl"
										bgGradient="linear(135deg, green.400, teal.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, green.500, teal.600)",
											transform: "translateY(-2px)",
										}}
										_active={{ transform: "translateY(0)" }}
										transition="all 0.2s"
										fontWeight="600"
									>
										Add to Cart
									</Button>
								) : (
									<HStack spacing={1}>
										<IconButton
											icon={<FiMinus />}
											onClick={() => handleUpdateQuantity(itemQuantity - 1)}
											size="sm"
											borderRadius="lg"
											bgGradient="linear(135deg, orange.400, red.500)"
											color="white"
											_hover={{
												bgGradient: "linear(135deg, orange.500, red.600)",
											}}
											aria-label="Decrease quantity"
										/>
										<Text
											px={3}
											py={1}
											borderRadius="lg"
											bg="gray.700"
											fontSize="sm"
											fontWeight="600"
											minW="40px"
											textAlign="center"
											color="white"
										>
											{itemQuantity}
										</Text>
										<IconButton
											icon={<FiPlus />}
											onClick={() => handleUpdateQuantity(itemQuantity + 1)}
											size="sm"
											borderRadius="lg"
											bgGradient="linear(135deg, green.400, teal.500)"
											color="white"
											_hover={{
												bgGradient: "linear(135deg, green.500, teal.600)",
											}}
											aria-label="Increase quantity"
										/>
									</HStack>
								)}
							</VStack>
						)}

						{/* Guest User - Login Prompt */}
						{!user && (
							<Text fontSize="sm" color="gray.400" textAlign="center" fontStyle="italic">
								Please login to add to cart
							</Text>
						)}
					</Flex>
				</VStack>
			</Box>

			{/* Update Modal */}
			<Modal isOpen={isOpen} onClose={handleModalClose} size="lg" isCentered>
				<ModalOverlay backdropFilter="blur(10px)" bg="blackAlpha.700" />
				<ModalContent 
					borderRadius="2xl" 
					bg="gray.800"
					border="1px"
					borderColor="gray.600"
					mx={4}
				>
					<ModalHeader 
						borderRadius="2xl 2xl 0 0"
						bgGradient="linear(135deg, blue.400, purple.500)"
						color="white"
						fontSize="xl"
						fontWeight="700"
					>
						Update Product
					</ModalHeader>
					<ModalCloseButton color="white" />
					<ModalBody py={6}>
						<VStack spacing={4}>
							<FormControl isRequired>
								<FormLabel color="gray.200" fontSize="sm">Product Name</FormLabel>
								<Input
									placeholder="Enter product name"
									name="name"
									value={updatedProduct.name}
									onChange={(e) => setUpdatedProduct({ ...updatedProduct, name: e.target.value })}
									borderRadius="xl"
									size="lg"
									focusBorderColor="purple.400"
									_hover={{ borderColor: "purple.300" }}
									bg="gray.700"
									color="white"
								/>
							</FormControl>
							<FormControl isRequired>
								<FormLabel color="gray.200" fontSize="sm">Price ($)</FormLabel>
								<NumberInput
									value={updatedProduct.price}
									onChange={(valueString) => setUpdatedProduct({ ...updatedProduct, price: valueString })}
									min={0.01}
									precision={2}
									step={0.1}
									focusBorderColor="purple.400"
								>
									<NumberInputField
										placeholder="Enter price"
										borderRadius="xl"
										size="lg"
										_hover={{ borderColor: "purple.300" }}
										bg="gray.700"
										color="white"
									/>
									<NumberInputStepper>
										<NumberIncrementStepper color="gray.200" />
										<NumberDecrementStepper color="gray.200" />
									</NumberInputStepper>
								</NumberInput>
							</FormControl>
							<FormControl isRequired>
								<FormLabel color="gray.200" fontSize="sm">Image URL</FormLabel>
								<Input
									placeholder="https://example.com/image.jpg"
									name="image"
									value={updatedProduct.image}
									onChange={(e) => setUpdatedProduct({ ...updatedProduct, image: e.target.value })}
									borderRadius="xl"
									size="lg"
									focusBorderColor="purple.400"
									_hover={{ borderColor: "purple.300" }}
									bg="gray.700"
									color="white"
								/>
							</FormControl>
							{updatedProduct.image && (
								<Box w="full" borderRadius="xl" overflow="hidden" border="1px" borderColor="gray.600">
									<Image
										src={updatedProduct.image}
										alt="Preview"
										w="full"
										maxH="200px"
										objectFit="cover"
										fallbackSrc="https://via.placeholder.com/400x300/6B46C1/FFFFFF?text=Invalid+Image"
									/>
								</Box>
							)}
						</VStack>
					</ModalBody>

					<ModalFooter gap={3}>
						<Button
							bgGradient="linear(135deg, blue.400, purple.500)"
							color="white"
							onClick={() => handleUpdateProduct(product._id, updatedProduct)}
							borderRadius="xl"
							px={8}
							_hover={{
								bgGradient: "linear(135deg, blue.500, purple.600)",
								transform: "translateY(-2px)",
							}}
							_active={{ transform: "translateY(0)" }}
							transition="all 0.2s"
							fontWeight="600"
							isLoading={isUpdating}
							isDisabled={!isFormValid || isUpdating}
						>
							Update Product
						</Button>
						<Button 
							variant="ghost" 
							onClick={handleModalClose}
							borderRadius="xl"
							px={8}
							_hover={{
								bg: "gray.700",
							}}
							isDisabled={isUpdating}
							color="gray.200"
						>
							Cancel
						</Button>
					</ModalFooter>
				</ModalContent>
			</Modal>
		</MotionBox>
	);
};
export default ProductCard;
