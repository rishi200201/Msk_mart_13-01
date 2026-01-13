import { 
	Box, 
	Button, 
	Container, 
	Heading, 
	Input, 
	
	useToast, 
	VStack,
	Text,
	Icon,
	Flex,
	InputGroup,
	InputLeftElement,
	FormControl,
	FormLabel,
	Textarea,
	Grid,
	Select
} from "@chakra-ui/react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useProductStore } from "../store/product";
import { FiPackage, FiDollarSign, FiImage, FiPlus, FiArrowLeft, FiUploadCloud } from "react-icons/fi";
import { Link } from "react-router-dom";

const MotionBox = motion(Box);

const CreatePage = () => {
	const [newProduct, setNewProduct] = useState({
		name: "",
		price: "",
		image: "",
		description: "",
		category: "",
		stock: "",
	});
	const [isLoading, setIsLoading] = useState(false);
	const toast = useToast();

	const { createProduct } = useProductStore();

	const bgColor = "gray.900";
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";
	
	// Image preview colors
	const previewHeaderBg = ("gray.100", "gray.700");
	const previewBodyBg = ("gray.50", "gray.800");
	const previewErrorBg = ("red.50", "red.900");
	const previewErrorColor = ("red.600", "red.200");

	const handleAddProduct = async () => {
		setIsLoading(true);
		const { success, message } = await createProduct(newProduct);
		
		if (!success) {
			toast({
				title: "Error",
				description: message,
				status: "error",
				duration: 4000,
				isClosable: true,
				position: "top"
			});
		} else {
			toast({
				title: "Success",
				description: message,
				status: "success",
				duration: 4000,
				isClosable: true,
				position: "top"
			});
			setNewProduct({ 
				name: "", 
				price: "", 
				image: "", 
				description: "", 
				category: "", 
				stock: "" 
			});
		}
		setIsLoading(false);
	};

	return (
		<Box minH="100vh" bg={bgColor} py={{ base: 8, md: 16 }}>
			<Container maxW="container.md">
				<MotionBox
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					{/* Header Section */}
					<VStack spacing={8} mb={12}>
						<Flex align="center" justify="space-between" w="full" flexWrap="wrap" gap={4}>
							<Link to="/">
								<Button
									leftIcon={<FiArrowLeft />}
									variant="ghost"
									color={textColor}
									_hover={{
										bg: ("gray.100", "gray.700"),
										transform: "translateX(-2px)"
									}}
									transition="all 0.2s"
								>
									Back to Products
								</Button>
							</Link>
						</Flex>

						<VStack spacing={4} textAlign="center">
							<Box
								p={6}
								borderRadius="full"
								bgGradient="linear(135deg, blue.400, purple.500)"
								color="white"
							>
								<Icon as={FiPlus} boxSize={10} />
							</Box>
							
							<Heading
								fontSize={{ base: "3xl", md: "4xl", lg: "5xl" }}
								fontWeight="900"
								color={headingColor}
								lineHeight="1.1"
								letterSpacing="-0.02em"
							>
								Create New Product
							</Heading>
							
							<Text
								fontSize={{ base: "lg", md: "xl" }}
								color={textColor}
								maxW="2xl"
								lineHeight="1.6"
								fontWeight="500"
							>
								Add a new product to your collection with detailed information and attractive imagery
							</Text>

							{/* Bulk Upload Call-to-Action */}
							<MotionBox
								initial={{ scale: 0.95, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								transition={{ duration: 0.5, delay: 0.3 }}
								mt={4}
							>
								<Link to="/bulk-upload">
									<Button
										leftIcon={<FiUploadCloud />}
										rightIcon={<Box as="span" ml={2}>→</Box>}
										bgGradient="linear(135deg, green.400, teal.500)"
										color="white"
										size="lg"
										px={8}
										py={7}
										borderRadius="xl"
										fontWeight="700"
										fontSize="lg"
										_hover={{
											bgGradient: "linear(135deg, green.500, teal.600)",
											transform: "translateY(-3px)",
											shadow: "2xl"
										}}
										_active={{
											transform: "translateY(0px)"
										}}
										transition="all 0.3s"
										boxShadow="lg"
									>
										Need to add multiple products? Try Bulk Upload
									</Button>
								</Link>
							</MotionBox>
						</VStack>
					</VStack>

					{/* Form Section */}
					<MotionBox
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6, delay: 0.2 }}
					>
						<Box
							bg={cardBg}
							borderRadius="3xl"
							border="1px"
							borderColor={borderColor}
							p={{ base: 8, md: 12 }}
							boxShadow="xl"
							position="relative"
							overflow="hidden"
						>
							{/* Background Gradient */}
							<Box
								position="absolute"
								top={0}
								left={0}
								right={0}
								h="6px"
								bgGradient="linear(135deg, blue.400, purple.500, pink.400)"
							/>

							<VStack spacing={8}>
								<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={6} w="full">
									{/* Product Name */}
									<FormControl isRequired>
										<FormLabel 
											color={headingColor} 
											fontSize="lg" 
											fontWeight="600"
											mb={3}
										>
											Product Name
											<Text as="span" color="red.500" ml={1}>*</Text>
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement pointerEvents="none">
												<Icon as={FiPackage} color={textColor} />
											</InputLeftElement>
											<Input
												placeholder="Enter product name"
												name="name"
												value={newProduct.name}
												onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
												borderRadius="xl"
												border="2px"
												borderColor={borderColor}
												focusBorderColor="purple.400"
												_hover={{ borderColor: "purple.300" }}
												pl={12}
												fontSize="lg"
												bg={("gray.50", "gray.700")}
											/>
										</InputGroup>
									</FormControl>

									{/* Price */}
									<FormControl isRequired>
										<FormLabel 
											color={headingColor} 
											fontSize="lg" 
											fontWeight="600"
											mb={3}
										>
											Price
											<Text as="span" color="red.500" ml={1}>*</Text>
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement pointerEvents="none">
												<Icon as={FiDollarSign} color={textColor} />
											</InputLeftElement>
											<Input
												placeholder="0.00"
												name="price"
												type="number"
												value={newProduct.price}
												onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
												borderRadius="xl"
												border="2px"
												borderColor={borderColor}
												focusBorderColor="purple.400"
												_hover={{ borderColor: "purple.300" }}
												pl={12}
												fontSize="lg"
												bg={("gray.50", "gray.700")}
											/>
										</InputGroup>
									</FormControl>
								</Grid>

								{/* Description */}
								<FormControl isRequired>
									<FormLabel 
										color={headingColor} 
										fontSize="lg" 
										fontWeight="600"
										mb={3}
									>
										Description
										<Text as="span" color="red.500" ml={1}>*</Text>
										<Text fontSize="xs" color={textColor} fontWeight="normal" mt={1}>
											(minimum 10 characters)
										</Text>
									</FormLabel>
									<Textarea
										placeholder="Enter product description (minimum 10 characters)"
										name="description"
										value={newProduct.description || ""}
										onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
										borderRadius="xl"
										border="2px"
										borderColor={borderColor}
										focusBorderColor="purple.400"
										_hover={{ borderColor: "purple.300" }}
										fontSize="lg"
										bg={("gray.50", "gray.700")}
										rows={4}
									/>
								</FormControl>

								<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={6} w="full">
									{/* Category */}
									<FormControl isRequired>
										<FormLabel 
											color={headingColor} 
											fontSize="lg" 
											fontWeight="600"
											mb={3}
										>
											Category
											<Text as="span" color="red.500" ml={1}>*</Text>
										</FormLabel>
										<Select
											placeholder="Select category"
											name="category"
											value={newProduct.category || ""}
											onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
											borderRadius="xl"
											border="2px"
											borderColor={borderColor}
											focusBorderColor="purple.400"
											_hover={{ borderColor: "purple.300" }}
											fontSize="lg"
											bg={("gray.50", "gray.700")}
											size="lg"
										>
											<option value="electronics">Electronics</option>
											<option value="clothing">Clothing</option>
											<option value="books">Books</option>
											<option value="home">Home & Garden</option>
											<option value="sports">Sports</option>
											<option value="beauty">Beauty</option>
											<option value="toys">Toys</option>
											<option value="food">Food</option>
											<option value="other">Other</option>
										</Select>
									</FormControl>

									{/* Stock */}
									<FormControl>
										<FormLabel 
											color={headingColor} 
											fontSize="lg" 
											fontWeight="600"
											mb={3}
										>
											Stock Quantity
											<Text fontSize="xs" color={textColor} fontWeight="normal" mt={1}>
												(optional, default is 0)
											</Text>
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement pointerEvents="none">
												<Icon as={FiPackage} color={textColor} />
											</InputLeftElement>
											<Input
												placeholder="0"
												name="stock"
												type="number"
												value={newProduct.stock || ""}
												onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
												borderRadius="xl"
												border="2px"
												borderColor={borderColor}
												focusBorderColor="purple.400"
												_hover={{ borderColor: "purple.300" }}
												pl={12}
												fontSize="lg"
												bg={("gray.50", "gray.700")}
											/>
										</InputGroup>
									</FormControl>
								</Grid>

								{/* Image URL */}
								<FormControl isRequired>
									<FormLabel 
										color={headingColor} 
										fontSize="lg" 
										fontWeight="600"
										mb={3}
									>
										Product Image
										<Text as="span" color="red.500" ml={1}>*</Text>
									</FormLabel>
									<InputGroup size="lg">
										<InputLeftElement pointerEvents="none">
											<Icon as={FiImage} color={textColor} />
										</InputLeftElement>
										<Input
											placeholder="Enter image URL"
											name="image"
											value={newProduct.image}
											onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
											borderRadius="xl"
											border="2px"
											borderColor={borderColor}
											focusBorderColor="purple.400"
											_hover={{ borderColor: "purple.300" }}
											pl={12}
											fontSize="lg"
											bg={("gray.50", "gray.700")}
										/>
									</InputGroup>
									
									{/* Image Preview */}
									{newProduct.image && (
										<Box mt={4} borderRadius="xl" overflow="hidden" border="2px" borderColor={borderColor}>
											<Text fontSize="sm" color={textColor} fontWeight="600" px={3} py={2} bg={previewHeaderBg}>
												Image Preview:
											</Text>
											<Box p={3} bg={previewBodyBg}>
												<Box
													as="img"
													src={newProduct.image}
													alt="Product preview"
													maxH="200px"
													w="full"
													objectFit="contain"
													borderRadius="lg"
													onError={(e) => {
														e.target.style.display = "none";
														e.target.nextSibling.style.display = "flex";
													}}
													onLoad={(e) => {
														e.target.style.display = "block";
														e.target.nextSibling.style.display = "none";
													}}
												/>
												<Flex
													display="none"
													alignItems="center"
													justifyContent="center"
													bg={previewErrorBg}
													color={previewErrorColor}
													borderRadius="lg"
													p={4}
													minH="150px"
												>
													<VStack spacing={2}>
														<Icon as={FiImage} boxSize={8} />
														<Text fontSize="sm" fontWeight="600">
															Invalid or inaccessible image URL
														</Text>
													</VStack>
												</Flex>
											</Box>
										</Box>
									)}
								</FormControl>

								{/* Submit Button */}
								<Button
									onClick={handleAddProduct}
									isLoading={isLoading}
									loadingText="Creating Product..."
									bgGradient="linear(135deg, blue.400, purple.500)"
									color="white"
									size="lg"
									borderRadius="xl"
									px={12}
									py={8}
									fontSize="lg"
									fontWeight="700"
									w="full"
									mt={8}
									_hover={{
										bgGradient: "linear(135deg, blue.500, purple.600)",
										transform: "translateY(-2px)",
										shadow: "2xl"
									}}
									_active={{
										transform: "translateY(0)"
									}}
									transition="all 0.2s"
									leftIcon={<FiPlus />}
								>
									Create Product
								</Button>
							</VStack>
						</Box>
					</MotionBox>
				</MotionBox>
			</Container>
		</Box>
	);
};
export default CreatePage;
