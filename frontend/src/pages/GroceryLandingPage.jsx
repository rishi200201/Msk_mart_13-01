import { 
  Container, 
  VStack, 
  Box,
  Heading,
  Text,
  Button,
  SimpleGrid,
  
  Icon,
  Flex
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { FaShoppingBasket, FaLeaf, FaAppleAlt, FaTruck, FaRupeeSign, FaStar, FaClock, FaShieldAlt } from "react-icons/fa";

const MotionBox = motion(Box);

// Counter Hook
const useCounter = (end, duration = 2000, shouldStart = false) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    let startTime;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      setCount(Math.floor(end * percentage));

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, shouldStart]);

  return count;
};

const GroceryLandingPage = () => {
  const [statsVisible, setStatsVisible] = useState(false);
  
  const bgColor = "gray.900";
  const heroGradient = (
    "linear(135deg, green.50, blue.50, purple.50)",
    "linear(135deg, green.900, blue.900, purple.900)"
  );
  const headingColor = "white";
  const cardBg = "gray.800";
  const borderColor = "gray.700";
  const strongBlack = "white";
  const darkGray = "gray.200";
  const mediumGray = "gray.300";
  const greenAccent = "green.400";

  const customerCount = useCounter(500, 2000, statsVisible);
  const yearsCount = useCounter(15, 2000, statsVisible);
  const deliveryCount = useCounter(3, 2000, statsVisible);

  const features = [
    {
      icon: FaLeaf,
      title: "Fresh Produce",
      description: "Daily fresh vegetables and fruits",
      color: "green.500",
      bgGradient: "linear(135deg, green.400, emerald.500)"
    },
    {
      icon: FaShoppingBasket,
      title: "Daily Essentials",
      description: "All your household needs",
      color: "orange.500",
      bgGradient: "linear(135deg, orange.400, yellow.500)"
    },
    {
      icon: FaTruck,
      title: "Fast Delivery",
      description: "Same day delivery available",
      color: "blue.500",
      bgGradient: "linear(135deg, blue.400, cyan.500)"
    },
    {
      icon: FaRupeeSign,
      title: "Best Prices",
      description: "Competitive and fair pricing",
      color: "purple.500",
      bgGradient: "linear(135deg, purple.400, pink.500)"
    },
    {
      icon: FaClock,
      title: "Open Daily",
      description: "6AM - 10PM, 7 days a week",
      color: "teal.500",
      bgGradient: "linear(135deg, teal.400, cyan.500)"
    },
    {
      icon: FaShieldAlt,
      title: "Quality Assured",
      description: "100% satisfaction guarantee",
      color: "red.500",
      bgGradient: "linear(135deg, red.400, orange.500)"
    }
  ];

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
        {/* Enhanced Background Elements with animations */}
        <Box 
          position="absolute" 
          top="10%" 
          left="5%" 
          opacity={0.15}
          animation="float 6s ease-in-out infinite"
        >
          <Icon as={FaAppleAlt} boxSize={20} color="green.500" />
        </Box>
        <Box 
          position="absolute" 
          top="20%" 
          right="10%" 
          opacity={0.15}
          animation="float 8s ease-in-out infinite"
        >
          <Icon as={FaShoppingBasket} boxSize={16} color="orange.500" />
        </Box>
        <Box 
          position="absolute" 
          bottom="20%" 
          left="15%" 
          opacity={0.15}
          animation="float 7s ease-in-out infinite"
        >
          <Icon as={FaLeaf} boxSize={24} color="emerald.500" />
        </Box>
        {/* Decorative gradient blurs */}
        <Box
          position="absolute"
          top="-10%"
          right="-5%"
          w="500px"
          h="500px"
          borderRadius="full"
          bgGradient="radial(green.400, transparent)"
          opacity={0.15}
          filter="blur(80px)"
        />
        <Box
          position="absolute"
          bottom="-10%"
          left="-5%"
          w="500px"
          h="500px"
          borderRadius="full"
          bgGradient="radial(emerald.400, transparent)"
          opacity={0.15}
          filter="blur(80px)"
        />

        <Container maxW="container.xl" position="relative" zIndex={1}>
          <VStack spacing={8} textAlign="center">
            {/* Enhanced Main Heading */}
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              maxW="5xl"
              px={4}
            >
              <Heading
                fontSize={{ base: "5xl", md: "7xl", lg: "8xl" }}
                fontWeight="900"
                lineHeight="1.15"
                letterSpacing="-0.04em"
                mb={8}
                color={headingColor}
              >
                <MotionBox
                  as="span"
                  display="inline-block"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                >
                  <Text 
                    as="span" 
                    color={strongBlack}
                    fontWeight="900"
                  >
                    Fresh
                  </Text>
                </MotionBox>
                {" "}
                <MotionBox
                  as="span"
                  display="inline-block"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                >
                  <Text 
                    as="span" 
                    color={greenAccent}
                    fontWeight="900"
                  >
                    Groceries
                  </Text>
                </MotionBox>
                <br />
                <MotionBox
                  as="span"
                  display="inline-block"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                >
                  <Text 
                    as="span" 
                    color={strongBlack}
                    fontWeight="900"
                  >
                    Delivered to Your
                  </Text>
                </MotionBox>
                {" "}
                <MotionBox
                  as="span"
                  display="inline-block"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.9 }}
                >
                  <Text 
                    as="span" 
                    color={strongBlack}
                    fontWeight="900"
                  >
                    Doorstep
                  </Text>
                </MotionBox>
              </Heading>

              <MotionBox
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 1.0 }}
              >
                <Text
                  fontSize={{ base: "lg", md: "xl", lg: "2xl" }}
                  color={darkGray}
                  maxW="3xl"
                  mx="auto"
                  lineHeight="1.8"
                  fontWeight="600"
                  textAlign="center"
                >
                  At{" "}
                  <Box 
                    as="span" 
                    fontWeight="900" 
                    color={greenAccent}
                  >
                    MSK MART
                  </Box>
                  , we bring you the freshest produce, pantry staples, and household essentials with convenient home delivery service.
                </Text>
              </MotionBox>
            </MotionBox>

            {/* Enhanced Features Grid */}
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              w="full"
              maxW="6xl"
              px={4}
            >
              <VStack spacing={6} mb={6}>
                <Heading 
                  size="lg" 
                  color={strongBlack} 
                  textAlign="center"
                  fontWeight="900"
                >
                  Why Choose Us?
                </Heading>
                <Text 
                  color={darkGray} 
                  textAlign="center" 
                  maxW="2xl"
                  fontSize="lg"
                  fontWeight="600"
                >
                  Experience the best grocery shopping with our premium services
                </Text>
              </VStack>
              <SimpleGrid columns={{ base: 2, md: 3, lg: 6 }} spacing={4}>
                {features.map((feature, index) => (
                  <MotionBox
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                    whileHover={{ scale: 1.08, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Box
                      bg={cardBg}
                      p={5}
                      borderRadius="2xl"
                      border="1px"
                      borderColor={borderColor}
                      textAlign="center"
                      shadow="lg"
                      h="full"
                      position="relative"
                      overflow="hidden"
                      _hover={{
                        shadow: "2xl",
                        borderColor: feature.color
                      }}
                      transition="all 0.3s"
                      _before={{
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "3px",
                        bgGradient: feature.bgGradient,
                        opacity: 0,
                        transition: "opacity 0.3s"
                      }}
                      _after={{
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        bgGradient: feature.bgGradient,
                        opacity: 0,
                        transition: "opacity 0.3s",
                        zIndex: -1
                      }}
                      sx={{
                        '&:hover::before': {
                          opacity: 1
                        },
                        '&:hover::after': {
                          opacity: 0.05
                        }
                      }}
                    >
                      <Box
                        p={3}
                        borderRadius="xl"
                        bgGradient={feature.bgGradient}
                        color="white"
                        display="inline-block"
                        mb={3}
                        shadow="md"
                      >
                        <Icon as={feature.icon} boxSize={6} />
                      </Box>
                      <Text 
                        fontWeight="800" 
                        fontSize="sm" 
                        color={strongBlack} 
                        mb={1}
                      >
                        {feature.title}
                      </Text>
                      <Text 
                        fontSize="xs" 
                        color={mediumGray} 
                        lineHeight="1.4"
                        fontWeight="600"
                      >
                        {feature.description}
                      </Text>
                    </Box>
                  </MotionBox>
                ))}
              </SimpleGrid>
            </MotionBox>

            {/* Enhanced CTA Buttons */}
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.2 }}
            >
              <Flex gap={4} justify="center" flexWrap="wrap" direction={{ base: "column", sm: "row" }}>
                <Button
                  as="a"
                  href="#LuckyDraw"
                  leftIcon={<FaStar />}
                  bgGradient="linear(135deg, purple.500, pink.500)"
                  color="white"
                  size="lg"
                  borderRadius="xl"
                  px={10}
                  py={7}
                  fontSize="lg"
                  fontWeight="700"
                  shadow="xl"
                  _hover={{
                    bgGradient: "linear(135deg, purple.600, pink.600)",
                    transform: "translateY(-4px)",
                    shadow: "2xl"
                  }}
                  _active={{
                    transform: "translateY(-2px)"
                  }}
                  transition="all 0.3s"
                  position="relative"
                  overflow="hidden"
                  _before={{
                    content: '""',
                    position: "absolute",
                    top: "-50%",
                    left: "-50%",
                    width: "200%",
                    height: "200%",
                    background: "radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)",
                    opacity: 0,
                    transition: "opacity 0.3s"
                  }}
                  sx={{
                    '&:hover::before': {
                      opacity: 1
                    }
                  }}
                >
                 Lucky Draw Contest
                </Button>

                <Button
                  as="a"
                  href="#contact"
                  leftIcon={<FaTruck />}
                  bg={cardBg}
                  borderWidth="2px"
                  borderColor="green.500"
                  color="green.600"
                  size="lg"
                  borderRadius="xl"
                  px={10}
                  py={7}
                  fontSize="lg"
                  fontWeight="700"
                  shadow="lg"
                  _hover={{
                    bg: "green.500",
                    color: "white",
                    transform: "translateY(-4px)",
                    shadow: "2xl",
                    borderColor: "green.600"
                  }}
                  _active={{
                    transform: "translateY(-2px)"
                  }}
                  transition="all 0.3s"
                >
                   Order Delivery
                </Button>
              </Flex>
            </MotionBox>

            {/* Enhanced Stats */}
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              onViewportEnter={() => setStatsVisible(true)}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              w="full"
              maxW="5xl"
            >
              <Box
                bg={cardBg}
                borderRadius="2xl"
                border="2px"
                borderColor={borderColor}
                p={{ base: 6, md: 10 }}
                shadow="2xl"
                position="relative"
                overflow="hidden"
                _before={{
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "4px",
                  bgGradient: "linear(to-r, green.400, emerald.500, blue.400, purple.500)",
                  opacity: 1
                }}
              >
                <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={{ base: 6, md: 10 }}>
                  <VStack spacing={2}>
                    <Icon as={FaStar} boxSize={6} color="yellow.500" mb={2} />
                    <Text 
                      fontSize={{ base: "3xl", md: "5xl" }} 
                      fontWeight="900" 
                      color={strongBlack}
                    >
                      {customerCount}+
                    </Text>
                    <Text 
                      fontSize="sm" 
                      color={mediumGray} 
                      fontWeight="700" 
                      textTransform="uppercase" 
                      letterSpacing="wide"
                    >
                      Happy Customers
                    </Text>
                  </VStack>
                  <VStack spacing={2}>
                    <Icon as={FaShieldAlt} boxSize={6} color="blue.500" mb={2} />
                    <Text 
                      fontSize={{ base: "3xl", md: "5xl" }} 
                      fontWeight="900" 
                      color={strongBlack}
                    >
                      {yearsCount}+
                    </Text>
                    <Text 
                      fontSize="sm" 
                      color={mediumGray} 
                      fontWeight="700" 
                      textTransform="uppercase" 
                      letterSpacing="wide"
                    >
                      Years Experience
                    </Text>
                  </VStack>
                  <VStack spacing={2}>
                    <Icon as={FaTruck} boxSize={6} color="purple.500" mb={2} />
                    <Text 
                      fontSize={{ base: "3xl", md: "5xl" }} 
                      fontWeight="900" 
                      color={strongBlack}
                    >
                      {deliveryCount}km
                    </Text>
                    <Text 
                      fontSize="sm" 
                      color={mediumGray} 
                      fontWeight="700" 
                      textTransform="uppercase" 
                      letterSpacing="wide"
                    >
                      Free Delivery
                    </Text>
                  </VStack>
                </SimpleGrid>
              </Box>
            </MotionBox>
          </VStack>
        </Container>
      </MotionBox>

      {/* Add floating animation keyframes */}
      <style>
        {`
          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-20px);
            }
          }
        `}
      </style>
    </Box>
  );
};

export default GroceryLandingPage;
