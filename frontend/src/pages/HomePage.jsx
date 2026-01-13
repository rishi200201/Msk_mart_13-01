import { 
	Container, 
	SimpleGrid, 
	Text, 
	VStack, 
	Box,
	Heading,
	
	Flex,
	Icon,
	Spinner,
	Button
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useProductStore } from "../store/product";
import ProductCard from "../components/ProductCard";
import LuckyDraw from "../components/LuckyDraw";
import ContactPage from "./ContactPage";
import { FiShoppingBag, FiPlus, FiTrendingUp, FiShield, FiClock } from "react-icons/fi";

const MotionBox = motion(Box);

const HomePage = () => {
	const { fetchProducts, products } = useProductStore();
	const [loading, setLoading] = useState(true);

	const bgColor = "gray.900";
	const heroGradient = (
		"linear(135deg, blue.50, purple.50, pink.50)",
		"linear(135deg, blue.900, purple.900, pink.900)"
	);
	const textColor = "gray.300";
	const headingColor = "gray.200";
	const mainHeadingColor = "white";
	const mutedTextColor = "gray.400";
	const featureBg = ("gray.50", "gray.700");
	const whiteBg = ("white", "gray.800");
	const badgeBg = ("purple.50", "purple.900");

	useEffect(() => {
		const loadProducts = async () => {
			setLoading(true);
			await fetchProducts();
			setLoading(false);
		};
		loadProducts();
	}, [fetchProducts]);

	return (
		<Box minH="100vh" bg={bgColor}>
			{/* Hero Section */}
			<MotionBox
				bgGradient={heroGradient}
				py={{ base: 20, md: 32 }}
				position="relative"
				overflow="hidden"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.8 }}
			>
				{/* Decorative elements */}
				<Box
					position="absolute"
					top="-10%"
					right="-5%"
					w="400px"
					h="400px"
					borderRadius="full"
					bgGradient="radial(purple.400, transparent)"
					opacity={0.1}
					filter="blur(60px)"
				/>
				<Box
					position="absolute"
					bottom="-10%"
					left="-5%"
					w="400px"
					h="400px"
					borderRadius="full"
					bgGradient="radial(blue.400, transparent)"
					opacity={0.1}
					filter="blur(60px)"
				/>

				<Container maxW="container.xl" position="relative" zIndex={1}>
					<VStack spacing={8} textAlign="center">
						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ duration: 0.6, delay: 0.2 }}
						>
							<Heading
								fontSize={{ base: "4xl", md: "6xl", lg: "7xl" }}
								fontWeight="900"
								bgGradient="linear(135deg, blue.400, purple.500, pink.400)"
								bgClip="text"
								lineHeight="1.1"
								letterSpacing="-0.02em"
								mb={2}
							>
								Premium Products
							</Heading>
							<Heading
								fontSize={{ base: "4xl", md: "6xl", lg: "7xl" }}
								fontWeight="900"
								color={("gray.700", "gray.200")}
								lineHeight="1.1"
								letterSpacing="-0.02em"
							>
								Collection
							</Heading>
						</MotionBox>

						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ duration: 0.6, delay: 0.4 }}
						>
							<Text
								fontSize={{ base: "lg", md: "xl" }}
								color={textColor}
								maxW="2xl"
								lineHeight="1.6"
								fontWeight="500"
							>
								Discover our curated selection of premium products, carefully chosen for quality and style. 
								Create, manage, and showcase your products with our professional platform.
							</Text>
						</MotionBox>

						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ duration: 0.6, delay: 0.6 }}
						>
							<Flex 
								direction={{ base: "column", sm: "row" }} 
								gap={6} 
								align="center"
								justify="center"
							>
								<Flex align="center" gap={3}>
									<Box
										p={3}
										borderRadius="xl"
										bgGradient="linear(135deg, purple.500, pink.500)"
										color="white"
										shadow="lg"
									>
										<Icon as={FiShoppingBag} boxSize={6} />
									</Box>
									<VStack align="start" spacing={0}>
										<Text fontSize="2xl" fontWeight="900" color={mainHeadingColor}>
											{products.length}+
										</Text>
										<Text fontSize="sm" color={textColor} fontWeight="600">
											Premium Products
										</Text>
									</VStack>
								</Flex>
								
								<Flex align="center" gap={3}>
									<Box
										p={3}
										borderRadius="xl"
										bgGradient="linear(135deg, blue.500, cyan.500)"
										color="white"
										shadow="lg"
									>
										<Icon as={FiTrendingUp} boxSize={6} />
									</Box>
									<VStack align="start" spacing={0}>
										<Text fontSize="2xl" fontWeight="900" color={mainHeadingColor}>
											100%
										</Text>
										<Text fontSize="sm" color={textColor} fontWeight="600">
											Quality Assured
										</Text>
									</VStack>
								</Flex>

								<Flex align="center" gap={3}>
									<Box
										p={3}
										borderRadius="xl"
										bgGradient="linear(135deg, green.500, emerald.500)"
										color="white"
										shadow="lg"
									>
										<Icon as={FiShield} boxSize={6} />
									</Box>
									<VStack align="start" spacing={0}>
										<Text fontSize="2xl" fontWeight="900" color={mainHeadingColor}>
											24/7
										</Text>
										<Text fontSize="sm" color={textColor} fontWeight="600">
											Support Available
										</Text>
									</VStack>
								</Flex>
							</Flex>
						</MotionBox>
					</VStack>
				</Container>
			</MotionBox>

			{/* Products Section */}
			<Container maxW="container.xl" py={20}>
				<VStack spacing={12}>
					{loading ? (
						<MotionBox
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							py={20}
						>
							<VStack spacing={4}>
								<Spinner 
									size="xl" 
									color="purple.500" 
									thickness="4px"
									speed="0.8s"
								/>
								<Text 
									color={textColor}
									fontSize="lg"
									fontWeight="500"
								>
									Loading amazing products...
								</Text>
							</VStack>
						</MotionBox>
					) : products.length > 0 ? (
						<>
							<MotionBox
								initial={{ y: 30, opacity: 0 }}
								whileInView={{ y: 0, opacity: 1 }}
								viewport={{ once: true }}
								transition={{ duration: 0.6 }}
								textAlign="center"
								w="full"
							>
								<Box
									display="inline-block"
									px={4}
									py={2}
									bg={badgeBg}
									color="purple.500"
									borderRadius="full"
									fontSize="sm"
									fontWeight="700"
									textTransform="uppercase"
									letterSpacing="wider"
									mb={4}
								>
									Featured Collection
								</Box>
								<Heading
									fontSize={{ base: "3xl", md: "5xl" }}
									fontWeight="900"
									color={mainHeadingColor}
									mb={4}
									letterSpacing="-0.02em"
								>
									Our Premium Products
								</Heading>
								<Text
									fontSize="lg"
									color={textColor}
									maxW="2xl"
									mx="auto"
									lineHeight="1.7"
								>
									Explore our handpicked collection of premium products, each one selected for its exceptional quality and value
								</Text>
							</MotionBox>

							<SimpleGrid
								columns={{ base: 1, md: 2, lg: 3, xl: 4 }}
								spacing={8}
								w="full"
							>
								{products.map((product, index) => (
									<MotionBox
										key={product._id}
										initial={{ opacity: 0, y: 30 }}
										whileInView={{ opacity: 1, y: 0 }}
										viewport={{ once: true }}
										transition={{ 
											duration: 0.5, 
											delay: index * 0.1 
										}}
									>
										<ProductCard product={product} />
									</MotionBox>
								))}
							</SimpleGrid>
						</>
					) : (
						<MotionBox
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.5 }}
							textAlign="center"
							py={20}
						>
							<VStack spacing={8}>
								<Box
									p={8}
									borderRadius="full"
									bgGradient="linear(135deg, blue.100, purple.100)"
									color="purple.500"
								>
									<Icon as={FiShoppingBag} boxSize={16} />
								</Box>
								
								<VStack spacing={4}>
									<Heading
										fontSize="2xl"
										color={headingColor}
										fontWeight="700"
									>
										No Products Yet
									</Heading>
									<Text
										fontSize="lg"
										color={mutedTextColor}
										maxW="md"
										lineHeight="1.6"
									>
										Start building your product collection by adding your first item. 
										It&apos;s quick and easy!
									</Text>
								</VStack>

								<Link to="/create">
									<Button
										leftIcon={<FiPlus />}
										bgGradient="linear(135deg, blue.400, purple.500)"
										color="white"
										size="lg"
										borderRadius="xl"
										px={8}
										py={6}
										fontSize="lg"
										fontWeight="600"
										_hover={{
											bgGradient: "linear(135deg, blue.500, purple.600)",
											transform: "translateY(-2px)",
											shadow: "xl"
										}}
										_active={{
											transform: "translateY(0)"
										}}
										transition="all 0.2s"
									>
										Create Your First Product
									</Button>
								</Link>
							</VStack>
						</MotionBox>
					)}
				</VStack>
			</Container>

			{/* Features Section */}
			<Box py={16} bg={whiteBg}>
				<Container maxW="container.xl">
					<SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5 }}
						>
							<VStack
								p={8}
								borderRadius="2xl"
								bg={featureBg}
								align="start"
								spacing={4}
								h="full"
								transition="all 0.3s"
								_hover={{
									transform: "translateY(-8px)",
									shadow: "2xl"
								}}
							>
								<Box
									p={4}
									borderRadius="xl"
									bgGradient="linear(135deg, blue.400, purple.500)"
									color="white"
								>
									<Icon as={FiShoppingBag} boxSize={8} />
								</Box>
								<Heading size="md" color={headingColor}>
									Wide Selection
								</Heading>
								<Text color={textColor} lineHeight="1.7">
									Browse through our extensive collection of premium products, carefully curated to meet your needs and exceed your expectations.
								</Text>
							</VStack>
						</MotionBox>

						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: 0.2 }}
						>
							<VStack
								p={8}
								borderRadius="2xl"
								bg={featureBg}
								align="start"
								spacing={4}
								h="full"
								transition="all 0.3s"
								_hover={{
									transform: "translateY(-8px)",
									shadow: "2xl"
								}}
							>
								<Box
									p={4}
									borderRadius="xl"
									bgGradient="linear(135deg, green.400, emerald.500)"
									color="white"
								>
									<Icon as={FiShield} boxSize={8} />
								</Box>
								<Heading size="md" color={headingColor}>
									Quality Guaranteed
								</Heading>
								<Text color={textColor} lineHeight="1.7">
									Every product is thoroughly vetted for quality and authenticity. We stand behind everything we offer with our satisfaction guarantee.
								</Text>
							</VStack>
						</MotionBox>

						<MotionBox
							initial={{ y: 30, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: 0.4 }}
						>
							<VStack
								p={8}
								borderRadius="2xl"
								bg={featureBg}
								align="start"
								spacing={4}
								h="full"
								transition="all 0.3s"
								_hover={{
									transform: "translateY(-8px)",
									shadow: "2xl"
								}}
							>
								<Box
									p={4}
									borderRadius="xl"
									bgGradient="linear(135deg, orange.400, red.500)"
									color="white"
								>
									<Icon as={FiClock} boxSize={8} />
								</Box>
								<Heading size="md" color={headingColor}>
									Fast Delivery
								</Heading>
								<Text color={textColor} lineHeight="1.7">
									Get your products delivered quickly and safely. Track your order in real-time and enjoy hassle-free shopping experience.
								</Text>
							</VStack>
						</MotionBox>
					</SimpleGrid>
				</Container>
			</Box>

			{/* Lucky Draw Section */}
			<LuckyDraw />

			{/* Contact Section */}
			<ContactPage />
		</Box>
	);
};
export default HomePage;
