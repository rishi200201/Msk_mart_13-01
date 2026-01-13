import { 
  Box, 
  Container, 
  SimpleGrid, 
  Text, 
  VStack, 
  HStack,
  Link as ChakraLink,
  Divider,
  Icon
} from "@chakra-ui/react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaWhatsapp, FaHeart } from "react-icons/fa";

const Footer = () => {
  return (
    <Box bg="gray.900" color="gray.300" py={12}>
      <Container maxW="container.xl">
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={8}>
          {/* Store Information */}
          <VStack align="start" spacing={4}>
            <Text fontSize="lg" fontWeight="bold" color="white">
              MSK MART
            </Text>
            <Text fontSize="sm" lineHeight="tall">
              Your trusted neighborhood grocery store providing fresh produce, 
              quality essentials, and reliable home delivery services.
            </Text>
            <HStack spacing={3}>
              <ChakraLink href="https://wa.me/917358755490" isExternal>
                <Icon 
                  as={FaWhatsapp} 
                  boxSize={5} 
                  color="green.400" 
                  _hover={{ color: "green.300" }}
                  transition="color 0.2s"
                />
              </ChakraLink>
            </HStack>
          </VStack>

          {/* Quick Links */}
          <VStack align="start" spacing={4}>
            <Text fontSize="lg" fontWeight="bold" color="white" mb={4}>
              Quick Links
            </Text>
            <VStack align="start" spacing={2}>
              <ChakraLink 
                href="#home" 
                fontSize="sm" 
                _hover={{ color: "green.400" }}
                transition="color 0.2s"
              >
                Home
              </ChakraLink>
              <ChakraLink 
                href="#LuckyDraw" 
                fontSize="sm" 
                _hover={{ color: "green.400" }}
                transition="color 0.2s"
              >
                Lucky Draw
              </ChakraLink>
              <ChakraLink 
                href="#contact" 
                fontSize="sm" 
                _hover={{ color: "green.400" }}
                transition="color 0.2s"
              >
                Order Now
              </ChakraLink>
              <ChakraLink 
                href="/products" 
                fontSize="sm" 
                _hover={{ color: "green.400" }}
                transition="color 0.2s"
              >
                Products
              </ChakraLink>
            </VStack>
          </VStack>

          {/* Contact Information */}
          <VStack align="start" spacing={4}>
            <Text fontSize="lg" fontWeight="bold" color="white">
              Contact Info
            </Text>
            <VStack align="start" spacing={3}>
              <HStack spacing={3}>
                <Icon as={FaPhone} color="green.400" />
                <Text fontSize="sm">+91 93606 81036</Text>
              </HStack>
              <HStack spacing={3}>
                <Icon as={FaEnvelope} color="green.400" />
                <Text fontSize="sm">saravanastores.ch113@gmail.com</Text>
              </HStack>
              <HStack align="start" spacing={3}>
                <Icon as={FaMapMarkerAlt} color="green.400" mt={1} />
                <Text fontSize="sm" lineHeight="tall">
                  40, Thiruveethi Amman Kovil Street, Kazhikundram, 
                  Tharamani, Chennai, Tamil Nadu 600113
                </Text>
              </HStack>
            </VStack>
          </VStack>

          {/* Store Hours */}
          <VStack align="start" spacing={4}>
            <Text fontSize="lg" fontWeight="bold" color="white">
              Store Hours
            </Text>
            <VStack align="start" spacing={2}>
              <Text fontSize="sm">
                <Text as="span" fontWeight="semibold">Monday - Sunday:</Text>
                <br />6:00 AM - 10:00 PM
              </Text>
              <Text fontSize="sm" color="green.400">
                Open all days (except national holidays)
              </Text>
              <Box mt={3}>
                <Text fontSize="sm" fontWeight="semibold" mb={1}>
                  Delivery Hours:
                </Text>
                <Text fontSize="sm">8:00 AM - 9:00 PM</Text>
              </Box>
            </VStack>
          </VStack>
        </SimpleGrid>

        <Divider my={8} borderColor="gray.700" />

        {/* Bottom Section */}
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} alignItems="center">
          <Text fontSize="sm" textAlign={{ base: "center", md: "left" }}>
            © {new Date().getFullYear()} MSK MART. All rights reserved.
          </Text>
          <HStack 
            spacing={1} 
            justify={{ base: "center", md: "flex-end" }}
            align="center"
          >
            <Text fontSize="sm">Developed with</Text>
            <Icon as={FaHeart} color="red.400" boxSize={3} />
            <Text fontSize="sm">by</Text>
            <Text fontSize="sm" color="green.400" fontWeight="semibold">
              Rishi
            </Text>
          </HStack>
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default Footer;
