import {
	Container,
	Heading,
	VStack,
	SimpleGrid,
	Text,
	Box,
	Button,
	HStack,
	Icon,
	useToast,
	Spinner,
	Center,
	AlertDialog,
	AlertDialogBody,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogContent,
	AlertDialogOverlay,
	useDisclosure,
	Image,
	AspectRatio,
	Badge,
	IconButton,
	Tooltip,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FiHeart, FiShoppingCart, FiTrash2, FiPackage } from "react-icons/fi";
import { useWishlist } from "../contexts/WishlistContext";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import RatingStars from "../components/RatingStars";

const MotionBox = motion(Box);

const WishlistPage = () => {
	const { wishlistItems, wishlistCount, loading, removeFromWishlist, clearWishlist, moveToCart } = useWishlist();
	const { addToCart } = useCart();
	const { user } = useAuth();
	const navigate = useNavigate();
	const toast = useToast();
	const { isOpen, onOpen, onClose } = useDisclosure();
	const cancelRef = useRef();
	const [clearing, setClearing] = useState(false);

	// Redirect if not authenticated
	if (!user) {
		navigate("/login");
		return null;
	}

	const handleRemoveFromWishlist = async (productId, productName) => {
		const result = await removeFromWishlist(productId);
		toast({
			title: result.success ? "Success" : "Error",
			description: result.message,
			status: result.success ? "success" : "error",
			duration: 3000,
			isClosable: true,
			position: "top",
		});
	};

	const handleMoveToCart = async (productId, productName) => {
		const result = await moveToCart(productId, addToCart);
		toast({
			title: result.success ? "Success" : "Error",
			description: result.message,
			status: result.success ? "success" : "error",
			duration: 3000,
			isClosable: true,
			position: "top",
		});
	};

	const handleClearWishlist = async () => {
		setClearing(true);
		const result = await clearWishlist();
		setClearing(false);
		onClose();
		
		toast({
			title: result.success ? "Success" : "Error",
			description: result.message,
			status: result.success ? "success" : "error",
			duration: 3000,
			isClosable: true,
			position: "top",
		});
	};

	if (loading) {
		return (
			<Box minH="100vh" bg="gray.900" py={20}>
				<Container maxW="container.xl">
					<Center>
						<VStack spacing={4}>
							<Spinner size="xl" color="purple.400" thickness="4px" />
							<Text color="gray.300">Loading your wishlist...</Text>
						</VStack>
					</Center>
				</Container>
			</Box>
		);
	}

	return (
		<Box minH="100vh" bg="gray.900" py={20}>
			<Container maxW="container.xl">
				<MotionBox
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					{/* Header */}
					<VStack spacing={8} mb={12} textAlign="center">
						<HStack spacing={3}>
							<Icon as={FiHeart} boxSize={8} color="red.400" />
							<Heading
								fontSize={{ base: "3xl", md: "4xl", lg: "5xl" }}
								fontWeight="900"
								bgGradient="linear(135deg, red.400, pink.400, purple.500)"
								bgClip="text"
							>
								My Wishlist
							</Heading>
						</HStack>
						
						{wishlistCount > 0 && (
							<HStack spacing={4}>
								<Badge
									colorScheme="purple"
									fontSize="md"
									px={3}
									py={1}
									borderRadius="full"
									variant="solid"
								>
									{wishlistCount} {wishlistCount === 1 ? "item" : "items"}
								</Badge>
								<Button
									leftIcon={<FiTrash2 />}
									onClick={onOpen}
									size="sm"
									variant="ghost"
									colorScheme="red"
									_hover={{
										bg: "red.900",
										transform: "translateY(-1px)",
									}}
								>
									Clear All
								</Button>
							</HStack>
						)}
					</VStack>

					{/* Wishlist Items */}
					{wishlistCount === 0 ? (
						<MotionBox
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.5, delay: 0.2 }}
						>
							<VStack spacing={6} py={20} textAlign="center">
								<Icon as={FiHeart} boxSize={20} color="gray.600" />
								<Heading size="lg" color="gray.400">
									Your wishlist is empty
								</Heading>
								<Text color="gray.500" maxW="md">
									Start browsing and add your favorite products to your wishlist to keep track of them!
								</Text>
								<Button
									leftIcon={<FiPackage />}
									onClick={() => navigate("/products")}
									bgGradient="linear(135deg, purple.500, pink.500)"
									color="white"
									size="lg"
									borderRadius="xl"
									px={8}
									_hover={{
										bgGradient: "linear(135deg, purple.600, pink.600)",
										transform: "translateY(-2px)",
									}}
									_active={{ transform: "translateY(0)" }}
									transition="all 0.2s"
								>
									Browse Products
								</Button>
							</VStack>
						</MotionBox>
					) : (
						<SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={8}>
							{wishlistItems.map((item, index) => (
								<MotionBox
									key={item._id}
									initial={{ opacity: 0, y: 30 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.5, delay: index * 0.1 }}
								>
									<Box
										bg="gray.800"
										borderRadius="2xl"
										overflow="hidden"
										border="1px"
										borderColor="gray.600"
										position="relative"
										_hover={{
											transform: "translateY(-8px)",
											boxShadow: "xl",
										}}
										transition="all 0.3s ease"
										cursor="pointer"
										onClick={() => navigate(`/product/${item.product._id}`)}
									>
										{/* Product Image */}
										<AspectRatio ratio={4/3}>
											<Image
												src={item.product.image}
												alt={item.product.name}
												objectFit="cover"
												fallbackSrc="https://via.placeholder.com/400x300/6B46C1/FFFFFF?text=Product+Image"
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
											${Number(item.product.price).toFixed(2)}
										</Badge>

										{/* Remove Button */}
										<Tooltip label="Remove from Wishlist" hasArrow>
											<IconButton
												position="absolute"
												top={4}
												left={4}
												icon={<FiHeart />}
												onClick={(e) => {
													e.stopPropagation();
													handleRemoveFromWishlist(item.product._id, item.product.name);
												}}
												size="md"
												borderRadius="full"
												bg="red.500"
												color="white"
												_hover={{
													bg: "red.600",
													transform: "scale(1.1)",
												}}
												_active={{ transform: "scale(0.95)" }}
												transition="all 0.2s"
												aria-label="Remove from Wishlist"
												boxShadow="md"
											/>
										</Tooltip>

										{/* Product Content */}
										<VStack align="start" spacing={4} p={6}>
											<Heading
												as="h3"
												size="md"
												noOfLines={2}
												color="white"
												fontWeight="700"
												minH="2.4em"
											>
												{item.product.name}
											</Heading>

											{/* Ratings */}
											{item.product.ratings?.count > 0 ? (
												<RatingStars
													rating={item.product.ratings.average}
													count={item.product.ratings.count}
													size="sm"
												/>
											) : (
												<Text fontSize="xs" color="gray.400">
													No reviews yet
												</Text>
											)}

											{/* Stock Status */}
											<Badge
												colorScheme={item.product.stock > 0 ? "green" : "red"}
												variant="subtle"
												fontSize="xs"
											>
												{item.product.stock > 0 ? `${item.product.stock} in stock` : "Out of stock"}
											</Badge>

											{/* Action Buttons */}
											<HStack spacing={2} w="full" onClick={(e) => e.stopPropagation()}>
												<Button
													leftIcon={<FiShoppingCart />}
													onClick={() => handleMoveToCart(item.product._id, item.product.name)}
													size="sm"
													flex={1}
													bgGradient="linear(135deg, green.400, teal.500)"
													color="white"
													_hover={{
														bgGradient: "linear(135deg, green.500, teal.600)",
													}}
													borderRadius="xl"
													isDisabled={item.product.stock === 0}
												>
													Add to Cart
												</Button>
											</HStack>

											{/* Added Date */}
											<Text fontSize="xs" color="gray.500">
												Added {new Date(item.addedAt).toLocaleDateString()}
											</Text>
										</VStack>
									</Box>
								</MotionBox>
							))}
						</SimpleGrid>
					)}
				</MotionBox>

				{/* Clear Wishlist Confirmation Dialog */}
				<AlertDialog
					isOpen={isOpen}
					leastDestructiveRef={cancelRef}
					onClose={onClose}
					isCentered
				>
					<AlertDialogOverlay backdropFilter="blur(10px)" bg="blackAlpha.700">
						<AlertDialogContent
							bg="gray.800"
							borderColor="gray.600"
							borderRadius="2xl"
						>
							<AlertDialogHeader fontSize="lg" fontWeight="bold" color="white">
								Clear Wishlist
							</AlertDialogHeader>

							<AlertDialogBody color="gray.300">
								Are you sure you want to remove all {wishlistCount} items from your wishlist? This action cannot be undone.
							</AlertDialogBody>

							<AlertDialogFooter>
								<Button ref={cancelRef} onClick={onClose} variant="ghost">
									Cancel
								</Button>
								<Button
									colorScheme="red"
									onClick={handleClearWishlist}
									ml={3}
									isLoading={clearing}
									loadingText="Clearing..."
								>
									Clear All
								</Button>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialogOverlay>
				</AlertDialog>
			</Container>
		</Box>
	);
};

export default WishlistPage;