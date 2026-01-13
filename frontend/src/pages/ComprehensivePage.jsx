import { 
  Container, 
  SimpleGrid, 
  Text, 
  VStack, 
  Box,
  Heading,
  
  Icon,
  Spinner,
  Button,
  Divider
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useProductStore } from "../store/product";
import ProductCard from "../components/ProductCard";
import LuckyDraw from "../components/LuckyDraw";
import GroceryLandingPage from "./GroceryLandingPage";
import ContactPage from "./ContactPage";
import Footer from "../components/Footer";
import { FiShoppingBag, FiPlus } from "react-icons/fi";
import { FaShoppingBasket, FaGift, FaWhatsapp } from "react-icons/fa";
import "../styles/animations.css";

const MotionBox = motion(Box);

const ComprehensivePage = () => {
  const { fetchProducts, products } = useProductStore();
  const [loading, setLoading] = useState(true);

  const bgColor = "gray.900";
  const textColor = "gray.300";
  const headingColor = "gray.200";
  const mainHeadingColor = "white";
  const mutedTextColor = "gray.400";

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
      {/* Grocery Landing Section */}
      <GroceryLandingPage />

      {/* Lucky Draw Section */}
      <LuckyDraw />

      {/* Products Section */}
      <Box py={16} bg={bgColor}>
        <Container maxW="container.xl">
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
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  textAlign="center"
                >
                  <Heading
                    fontSize={{ base: "3xl", md: "4xl" }}
                    fontWeight="800"
                    color={mainHeadingColor}
                    mb={4}
                  >
                    Featured Products
                  </Heading>
                  <Text
                    fontSize="lg"
                    color={textColor}
                    maxW="2xl"
                    mx="auto"
                  >
                    Explore our handpicked collection of premium products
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
                      animate={{ opacity: 1, y: 0 }}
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
      </Box>

      {/* Services Section */}
      <Box py={16} bg={("gray.100", "gray.800")}>
        <Container maxW="container.xl">
          <VStack spacing={12}>
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              textAlign="center"
            >
              <Heading
                fontSize={{ base: "3xl", md: "4xl" }}
                fontWeight="800"
                color={mainHeadingColor}
                mb={4}
              >
                Our Services
              </Heading>
              <Text
                fontSize="lg"
                color={textColor}
                maxW="2xl"
                mx="auto"
              >
                Everything you need for your daily essentials
              </Text>
            </MotionBox>

            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8} w="full">
              <MotionBox
                whileHover={{ scale: 1.05 }}
                p={8}
                bg={("white", "gray.700")}
                borderRadius="xl"
                shadow="lg"
                textAlign="center"
                border="1px"
                borderColor={("gray.200", "gray.600")}
              >
                <Box mb={4}>
                  <FaShoppingBasket size={48} color="#22C55E" />
                </Box>
                <Heading size="md" mb={4} color={headingColor}>
                  Fresh Groceries
                </Heading>
                <Text color={textColor}>
                  Daily fresh vegetables, fruits, and essential grocery items delivered to your doorstep.
                </Text>
              </MotionBox>

              <MotionBox
                whileHover={{ scale: 1.05 }}
                p={8}
                bg={("white", "gray.700")}
                borderRadius="xl"
                shadow="lg"
                textAlign="center"
                border="1px"
                borderColor={("gray.200", "gray.600")}
              >
                <Box mb={4}>
                  <FaGift size={48} color="#8B5CF6" />
                </Box>
                <Heading size="md" mb={4} color={headingColor}>
                  Lucky Draw
                </Heading>
                <Text color={textColor}>
                  Participate in our exciting lucky draws and win amazing prizes with every purchase.
                </Text>
              </MotionBox>

              <MotionBox
                whileHover={{ scale: 1.05 }}
                p={8}
                bg={("white", "gray.700")}
                borderRadius="xl"
                shadow="lg"
                textAlign="center"
                border="1px"
                borderColor={("gray.200", "gray.600")}
              >
                <Box mb={4}>
                  <FaWhatsapp size={48} color="#25D366" />
                </Box>
                <Heading size="md" mb={4} color={headingColor}>
                  WhatsApp Ordering
                </Heading>
                <Text color={textColor}>
                  Easy ordering through WhatsApp. Just send us your list and we&apos;ll deliver!
                </Text>
              </MotionBox>
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

      {/* Divider */}
      <Divider />

      {/* Contact Section */}
      <ContactPage />

      {/* Footer */}
      <Footer />
    </Box>
  );
};

export default ComprehensivePage;
