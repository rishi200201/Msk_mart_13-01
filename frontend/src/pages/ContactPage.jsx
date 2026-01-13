import { 
  Container, 
  VStack, 
  Box,
  Heading,
  Text,
  Button,
  SimpleGrid,
  
  Icon,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  HStack,
  Link as ChakraLink,
  useToast
} from "@chakra-ui/react";
import { useState } from "react";
import { motion } from "framer-motion";
import { FaWhatsapp, FaPhoneAlt, FaMapMarkerAlt, FaShoppingBasket, FaMap, FaClock, FaTruck, FaRupeeSign } from "react-icons/fa";
import { FiMail } from "react-icons/fi";

const MotionBox = motion(Box);

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    order: "",
  });

  const toast = useToast();
  const bgColor = "gray.900";
  const cardBg = "gray.800";
  const borderColor = "gray.700";
  const textColor = "gray.300";
  const headingColor = "white";
  const mutedColor = ("gray.500", "gray.400");

  const handleWhatsApp = () => {
    if (!formData.name || !formData.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and phone number",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const message = `Name: ${formData.name}\nPhone: ${formData.phone}\nOrder Details: ${formData.order}`;
    const url = `https://wa.me/917358755490?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    
    toast({
      title: "Redirecting to WhatsApp",
      description: "Your order will be sent via WhatsApp",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  const openMap = () => {
    window.open("https://maps.app.goo.gl/zTSUpx7zkcWqH3RN8", "_blank");
  };

  const contactInfo = [
    {
      icon: FaPhoneAlt,
      title: "Phone",
      content: "+91 93606 81036",
      link: "tel:9360681036",
      color: "blue.500"
    },
    {
      icon: FiMail,
      title: "Email",
      content: "saravanastores.ch113@gmail.com",
      link: "mailto:saravanastores.ch113@gmail.com",
      color: "green.500"
    },
    {
      icon: FaMapMarkerAlt,
      title: "Address",
      content: "40, Thiruveethi Amman Kovil Street, Kazhikundram, Tharamani, Chennai, Tamil Nadu 600113",
      color: "purple.500"
    }
  ];

  const deliveryInfo = [
    {
      icon: FaClock,
      title: "Delivery Hours",
      content: "8AM - 9PM daily"
    },
    {
      icon: FaRupeeSign,
      title: "Minimum Order",
      content: "₹200"
    },
    {
      icon: FaTruck,
      title: "Free Delivery",
      content: "Within 3km radius"
    }
  ];

  return (
    <Box id="contact" bg={bgColor} py={{ base: 16, md: 24 }}>
      <Container maxW="container.xl">
        <VStack spacing={12}>
          {/* Header Section */}
          <MotionBox
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            textAlign="center"
          >
            <VStack spacing={4}>
              <Box
                p={4}
                borderRadius="full"
                bgGradient="linear(135deg, green.400, emerald.500)"
                color="white"
                shadow="lg"
              >
                <Icon as={FaShoppingBasket} boxSize={8} />
              </Box>
              
              <Heading
                fontSize={{ base: "3xl", md: "4xl", lg: "5xl" }}
                fontWeight="900"
                color={headingColor}
                lineHeight="1.1"
              >
                Order Your Groceries
              </Heading>
              
              <Text
                fontSize={{ base: "lg", md: "xl" }}
                color={textColor}
                maxW="2xl"
                lineHeight="1.6"
              >
                Place your order for fresh groceries and household essentials. 
                We deliver to your doorstep with same-day delivery available!
              </Text>
            </VStack>
          </MotionBox>

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={12} w="full">
            {/* Order Form */}
            <MotionBox
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Box
                bg={cardBg}
                borderRadius="2xl"
                border="1px"
                borderColor={borderColor}
                p={{ base: 6, md: 8 }}
                shadow="xl"
              >
                <VStack spacing={6} align="stretch">
                  <Heading size="lg" color={headingColor}>
                    Place Your Order
                  </Heading>
                  
                  <VStack spacing={4} align="stretch">
                    <FormControl isRequired>
                      <FormLabel color={textColor} fontWeight="600">
                        Your Name
                      </FormLabel>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter your full name"
                        size="lg"
                        borderRadius="xl"
                        focusBorderColor="green.500"
                        _focus={{ ring: 2, ringColor: "green.200" }}
                      />
                    </FormControl>

                    <FormControl isRequired>
                      <FormLabel color={textColor} fontWeight="600">
                        Phone Number
                      </FormLabel>
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Enter your phone number"
                        size="lg"
                        borderRadius="xl"
                        focusBorderColor="green.500"
                        _focus={{ ring: 2, ringColor: "green.200" }}
                      />
                    </FormControl>

                    <FormControl isRequired>
                      <FormLabel color={textColor} fontWeight="600">
                        Order Details
                      </FormLabel>
                      <Textarea
                        value={formData.order}
                        onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                        placeholder="List the items you want to order (e.g., 1kg Rice, 2L Milk, 5 Eggs)..."
                        rows={4}
                        borderRadius="xl"
                        focusBorderColor="green.500"
                        _focus={{ ring: 2, ringColor: "green.200" }}
                      />
                    </FormControl>

                    <Button
                      leftIcon={<FaWhatsapp />}
                      bgGradient="linear(135deg, green.500, emerald.500)"
                      color="white"
                      size="lg"
                      borderRadius="xl"
                      py={6}
                      fontSize="lg"
                      fontWeight="600"
                      _hover={{
                        bgGradient: "linear(135deg, green.600, emerald.600)",
                        transform: "translateY(-2px)",
                        shadow: "lg"
                      }}
                      _active={{ transform: "translateY(0)" }}
                      transition="all 0.2s"
                      onClick={handleWhatsApp}
                    >
                      Send Order via WhatsApp
                    </Button>
                  </VStack>
                </VStack>
              </Box>
            </MotionBox>

            {/* Contact Information */}
            <MotionBox
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <VStack spacing={6} align="stretch">
                {/* Store Information */}
                <Box
                  bg={cardBg}
                  borderRadius="2xl"
                  border="1px"
                  borderColor={borderColor}
                  p={6}
                  shadow="lg"
                >
                  <VStack spacing={4} align="stretch">
                    <Heading size="md" color={headingColor}>
                      Store Information
                    </Heading>
                    
                    <VStack spacing={4} align="stretch">
                      {contactInfo.map((info) => (
                        <HStack key={info.title} spacing={4} align="start">
                          <Box
                            p={2}
                            borderRadius="lg"
                            bg={`${info.color}.100`}
                            color={info.color}
                          >
                            <Icon as={info.icon} boxSize={4} />
                          </Box>
                          <VStack align="start" spacing={1} flex={1}>
                            <Text fontWeight="600" color={headingColor} fontSize="sm">
                              {info.title}
                            </Text>
                            {info.link ? (
                              <ChakraLink
                                href={info.link}
                                color={textColor}
                                fontSize="sm"
                                _hover={{ color: info.color }}
                                transition="color 0.2s"
                              >
                                {info.content}
                              </ChakraLink>
                            ) : (
                              <Text color={textColor} fontSize="sm">
                                {info.content}
                              </Text>
                            )}
                            {info.title === "Address" && (
                              <Button
                                leftIcon={<FaMap />}
                                size="sm"
                                variant="ghost"
                                colorScheme="purple"
                                onClick={openMap}
                                fontWeight="600"
                              >
                                View on Google Maps
                              </Button>
                            )}
                          </VStack>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                </Box>

                {/* Store Hours */}
                <Box
                  bg={cardBg}
                  borderRadius="2xl"
                  border="1px"
                  borderColor={borderColor}
                  p={6}
                  shadow="lg"
                >
                  <VStack spacing={4} align="stretch">
                    <Heading size="md" color={headingColor}>
                      Opening Hours
                    </Heading>
                    <VStack align="stretch" spacing={2}>
                      <Text color={textColor} fontSize="sm" fontWeight="600">
                        Monday - Sunday: 6AM - 10PM
                      </Text>
                      <Text color="green.500" fontSize="sm" fontWeight="500">
                        Open all days (except national holidays)
                      </Text>
                    </VStack>
                  </VStack>
                </Box>

                {/* Delivery Policy */}
                <Box
                  bg={cardBg}
                  borderRadius="2xl"
                  border="1px"
                  borderColor={borderColor}
                  p={6}
                  shadow="lg"
                >
                  <VStack spacing={4} align="stretch">
                    <Heading size="md" color={headingColor}>
                      Delivery Policy
                    </Heading>
                    <SimpleGrid columns={1} spacing={3}>
                      {deliveryInfo.map((info) => (
                        <HStack key={info.title} spacing={3}>
                          <Icon as={info.icon} color="green.500" boxSize={4} />
                          <VStack align="start" spacing={0}>
                            <Text fontSize="sm" fontWeight="600" color={headingColor}>
                              {info.title}
                            </Text>
                            <Text fontSize="sm" color={mutedColor}>
                              {info.content}
                            </Text>
                          </VStack>
                        </HStack>
                      ))}
                      <Box pt={2}>
                        <Text fontSize="sm" color={mutedColor}>
                          ⏱️ Same day delivery for orders before 6PM
                        </Text>
                      </Box>
                    </SimpleGrid>
                  </VStack>
                </Box>
              </VStack>
            </MotionBox>
          </SimpleGrid>
        </VStack>
      </Container>
    </Box>
  );
};

export default ContactPage;
