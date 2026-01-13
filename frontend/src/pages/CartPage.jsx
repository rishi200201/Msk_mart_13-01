import {
Box,
Container,
Heading,
Text,
VStack,
HStack,
Image,
Button,
IconButton,
Flex,
Divider,
useToast,
Card,
CardBody,
Alert,
AlertIcon,
AlertDescription,
SimpleGrid,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FiPlus, FiMinus, FiTrash2, FiShoppingBag, FiCreditCard } from "react-icons/fi";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import DeliveryTypeSelector from "../components/DeliveryTypeSelector";

const MotionBox = motion(Box);

const CartPage = () => {
const { cartItems, cartTotal, cartCount, updateQuantity, removeFromCart, clearCart } = useCart();
const { isAuthenticated } = useAuth();
const navigate = useNavigate();
const toast = useToast();

const [deliveryInfo, setDeliveryInfo] = useState({
deliveryType: "self",
pickupTimeSlot: null,
deliveryDistance: 0,
deliveryCharge: 0,
});

const bgColor = "gray.900";
const cardBg = "gray.800";
const borderColor = "gray.600";
const textColor = "gray.300";
const headingColor = "white";

useEffect(() => {
if (!isAuthenticated) {
navigate("/login");
}
}, [isAuthenticated, navigate]);

const handleQuantityChange = (productId, newQuantity) => {
if (newQuantity === 0) {
removeFromCart(productId);
toast({
title: "Item Removed",
description: "Item has been removed from your cart",
status: "info",
duration: 2000,
isClosable: true,
});
} else {
updateQuantity(productId, newQuantity);
}
};

const handleRemoveItem = (productId, productName) => {
removeFromCart(productId);
toast({
title: "Item Removed",
description: `${productName} has been removed from your cart`,
status: "info",
duration: 2000,
isClosable: true,
});
};

const handleClearCart = () => {
clearCart();
toast({
title: "Cart Cleared",
description: "All items have been removed from your cart",
status: "info",
duration: 2000,
isClosable: true,
});
};

const handleCheckout = () => {
if (cartItems.length === 0) {
toast({
title: "Cart is Empty",
description: "Please add items to your cart before checkout",
status: "warning",
duration: 3000,
isClosable: true,
});
return;
}

if (deliveryInfo.deliveryType === "self" && !deliveryInfo.pickupTimeSlot) {
toast({
title: "Pickup Time Required",
description: "Please select a pickup time slot",
status: "warning",
duration: 3000,
isClosable: true,
});
return;
}

if (deliveryInfo.deliveryType === "home" && deliveryInfo.deliveryDistance === 0) {
toast({
title: "Delivery Distance Required",
description: "Please enter your delivery distance",
status: "warning",
duration: 3000,
isClosable: true,
});
return;
}

navigate("/billing", { state: { deliveryInfo } });
};

if (!isAuthenticated) {
return null;
}

return (
<Box h="100vh" bg={bgColor} overflow="hidden" display="flex" flexDirection="column">
<Container maxW="container.xl" h="full" py={4}>
<MotionBox
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.6 }}
h="full"
display="flex"
flexDirection="column"
>
{/* Header */}
<Flex align="center" gap={3} mb={3}>
<FiShoppingBag size={28} color="purple.500" />
<Heading
fontSize="2xl"
color={headingColor}
fontWeight="800"
>
Shopping Cart
</Heading>
{cartCount > 0 && (
<Text
bgGradient="linear(135deg, purple.400, pink.400)"
bgClip="text"
fontSize="lg"
fontWeight="bold"
>
({cartCount} items)
</Text>
)}
</Flex>

{cartItems.length === 0 ? (
// Empty Cart State
<MotionBox
initial={{ opacity: 0, scale: 0.9 }}
animate={{ opacity: 1, scale: 1 }}
transition={{ duration: 0.5 }}
textAlign="center"
flex="1"
display="flex"
alignItems="center"
justifyContent="center"
>
<VStack spacing={6}>
<Box
p={6}
borderRadius="full"
bgGradient="linear(135deg, purple.100, pink.100)"
color="purple.500"
>
<FiShoppingBag size={48} />
</Box>

<VStack spacing={3}>
<Heading
fontSize="xl"
color={headingColor}
fontWeight="700"
>
Your Cart is Empty
</Heading>
<Text
fontSize="md"
color={textColor}
maxW="md"
>
Start shopping to fill it up!
</Text>
</VStack>

<Link to="/products">
<Button
leftIcon={<FiShoppingBag />}
bgGradient="linear(135deg, purple.400, pink.500)"
color="white"
size="md"
borderRadius="lg"
px={6}
fontWeight="600"
_hover={{
bgGradient: "linear(135deg, purple.500, pink.600)",
}}
>
Continue Shopping
</Button>
</Link>
</VStack>
</MotionBox>
) : (
// Cart Items Grid Layout
<SimpleGrid columns={2} spacing={4} flex="1" overflow="hidden">
{/* Left Column - Cart Items */}
<Card
bg={cardBg}
borderRadius="lg"
border="1px"
borderColor={borderColor}
overflow="hidden"
display="flex"
flexDirection="column"
>
<CardBody p={4} display="flex" flexDirection="column" overflow="hidden">
<Heading size="sm" color={headingColor} mb={3}>
Your Items
</Heading>
<VStack spacing={3} align="stretch" flex="1" overflowY="auto" pr={2} css={{
'&::-webkit-scrollbar': { width: '6px' },
'&::-webkit-scrollbar-track': { background: 'gray.700' },
'&::-webkit-scrollbar-thumb': { background: 'gray.600', borderRadius: '3px' }
}}>
{cartItems.map((item) => (
<Card
key={item._id}
bg="gray.700"
borderRadius="lg"
border="1px"
borderColor={borderColor}
>
<CardBody p={3}>
<Flex gap={3} align="center">
{/* Product Image */}
<Image
src={item.image}
alt={item.name}
boxSize="70px"
borderRadius="md"
objectFit="cover"
flexShrink={0}
/>

{/* Product Details */}
<Flex direction="column" flex="1" gap={2}>
<Heading size="xs" color={headingColor} noOfLines={1}>
{item.name}
</Heading>

<HStack justify="space-between" align="center">
{/* Price */}
<VStack align="start" spacing={0}>
<Text fontSize="md" fontWeight="bold" color="green.500">
₹{item.price}
</Text>
<Text fontSize="xs" color={textColor}>
Total: ₹{(item.price * item.quantity).toFixed(2)}
</Text>
</VStack>

{/* Quantity Controls */}
<HStack spacing={2}>
<HStack spacing={1}>
<IconButton
icon={<FiMinus />}
onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
size="xs"
borderRadius="md"
bgGradient="linear(135deg, orange.400, red.500)"
color="white"
_hover={{
bgGradient: "linear(135deg, orange.500, red.600)",
}}
aria-label="Decrease quantity"
/>
<Text
px={2}
py={1}
borderRadius="md"
bg="gray.600"
fontSize="xs"
fontWeight="600"
minW="30px"
textAlign="center"
>
{item.quantity}
</Text>
<IconButton
icon={<FiPlus />}
onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
size="xs"
borderRadius="md"
bgGradient="linear(135deg, green.400, teal.500)"
color="white"
_hover={{
bgGradient: "linear(135deg, green.500, teal.600)",
}}
aria-label="Increase quantity"
/>
</HStack>

{/* Remove Button */}
<IconButton
icon={<FiTrash2 />}
onClick={() => handleRemoveItem(item._id, item.name)}
size="xs"
borderRadius="md"
variant="ghost"
color="red.500"
_hover={{
bg: "red.900",
}}
aria-label="Remove item"
/>
</HStack>
</HStack>
</Flex>
</Flex>
</CardBody>
</Card>
))}
</VStack>
</CardBody>
</Card>

{/* Right Column - Delivery & Summary */}
<VStack spacing={3} overflow="hidden">
{/* Delivery Type Selector */}
<Card
bg={cardBg}
borderRadius="lg"
border="1px"
borderColor={borderColor}
w="full"
flexShrink={0}
>
<CardBody p={4}>
<DeliveryTypeSelector onChange={setDeliveryInfo} />
</CardBody>
</Card>

{/* Order Summary */}
<Card
bg={cardBg}
borderRadius="lg"
border="2px"
borderColor="purple.400"
shadow="lg"
w="full"
flex="1"
display="flex"
flexDirection="column"
>
<Box h="3px" bgGradient="linear(to-r, purple.400, pink.400)" />
<CardBody p={4} display="flex" flexDirection="column">
<VStack spacing={4} align="stretch" flex="1">
<Heading size="md" color={headingColor}>
Order Summary
</Heading>

<VStack spacing={2} align="stretch">
<HStack justify="space-between">
<Text color={textColor} fontSize="sm">Items ({cartCount})</Text>
<Text fontWeight="600" fontSize="sm">₹{cartTotal.toFixed(2)}</Text>
</HStack>
<HStack justify="space-between">
<Text color={textColor} fontSize="sm">Delivery Charge</Text>
<Text fontWeight="600" fontSize="sm" color={deliveryInfo.deliveryCharge > 0 ? "orange.500" : "green.500"}>
{deliveryInfo.deliveryCharge > 0 ? `₹${deliveryInfo.deliveryCharge.toFixed(2)}` : "FREE"}
</Text>
</HStack>
<HStack justify="space-between">
<Text color={textColor} fontSize="sm">Tax (8%)</Text>
<Text fontWeight="600" fontSize="sm">₹{(cartTotal * 0.08).toFixed(2)}</Text>
</HStack>
</VStack>

<Divider />

<HStack justify="space-between">
<Text fontWeight="bold" color={headingColor}>Total</Text>
<Text fontWeight="bold" color="green.500" fontSize="xl">
₹{((cartTotal * 1.08) + deliveryInfo.deliveryCharge).toFixed(2)}
</Text>
</HStack>

<VStack spacing={2} mt="auto">
<Button
onClick={handleCheckout}
bgGradient="linear(135deg, purple.400, pink.500)"
color="white"
size="md"
borderRadius="lg"
w="full"
leftIcon={<FiCreditCard />}
_hover={{
bgGradient: "linear(135deg, purple.500, pink.600)",
}}
fontWeight="600"
>
Proceed to Checkout
</Button>

<Button
onClick={handleClearCart}
variant="ghost"
color="red.500"
size="xs"
_hover={{
bg: "red.900",
}}
>
Clear Cart
</Button>
</VStack>

<Alert borderRadius="md" bg="blue.900" border="1px" borderColor="blue.400" p={2}>
<AlertIcon boxSize={3} />
<AlertDescription fontSize="xs" color="blue.200">
Your payment is encrypted and secure
</AlertDescription>
</Alert>
</VStack>
</CardBody>
</Card>
</VStack>
</SimpleGrid>
)}
</MotionBox>
</Container>
</Box>
);
};

export default CartPage;
