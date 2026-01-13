import FormData from 'form-data';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Send receipt to WhatsApp using WhatsApp Business API
export const sendReceiptToWhatsApp = async (req, res) => {
	try {
		const { orderId, customerName, totalPrice, itemCount, whatsappNumber } = req.body;
		const receiptFile = req.file;

		if (!receiptFile) {
			return res.status(400).json({
				success: false,
				message: "Receipt file is required"
			});
		}

		// Save the image temporarily
		const uploadsDir = path.join(__dirname, '../uploads');
		if (!fs.existsSync(uploadsDir)) {
			fs.mkdirSync(uploadsDir, { recursive: true });
		}

		const fileName = `receipt_${orderId}_${Date.now()}.${receiptFile.mimetype.split('/')[1]}`;
		const filePath = path.join(uploadsDir, fileName);
		
		// Write the file
		fs.writeFileSync(filePath, receiptFile.buffer);

		// Get the full URL for the image
		const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${fileName}`;

		// Create the message
		const message = `🧾 *New Order Payment Receipt*

📦 Order ID: #${orderId}
👤 Customer: ${customerName}
💰 Total Amount: ₹${totalPrice}
📋 Items: ${itemCount}

✅ Payment receipt received.
📸 View receipt: ${imageUrl}`;

		// Option 1: Use WhatsApp Business Cloud API (requires Meta Business setup)
		// Uncomment and configure when you have credentials
		/*
		const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
		const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
		
		if (WHATSAPP_API_TOKEN && WHATSAPP_PHONE_ID) {
			const response = await axios.post(
				`https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`,
				{
					messaging_product: "whatsapp",
					recipient_type: "individual",
					to: whatsappNumber,
					type: "image",
					image: {
						link: imageUrl,
						caption: message
					}
				},
				{
					headers: {
						'Authorization': `Bearer ${WHATSAPP_API_TOKEN}`,
						'Content-Type': 'application/json'
					}
				}
			);
		}
		*/

		// For now, return success with message and image data
		res.json({
			success: true,
			message: "Receipt processed successfully",
			data: {
				orderId,
				whatsappNumber,
				messageText: message,
				imageUrl: imageUrl,
				fileName: fileName
			}
		});

		// Clean up old files (keep only last 100 receipts)
		setTimeout(() => {
			const files = fs.readdirSync(uploadsDir);
			if (files.length > 100) {
				const oldFiles = files
					.map(f => ({ name: f, time: fs.statSync(path.join(uploadsDir, f)).mtime.getTime() }))
					.sort((a, b) => a.time - b.time)
					.slice(0, files.length - 100);
				
				oldFiles.forEach(f => {
					try {
						fs.unlinkSync(path.join(uploadsDir, f.name));
					} catch (err) {
						console.error('Error deleting old file:', err);
					}
				});
			}
		}, 1000);

	} catch (error) {
		console.error("Error sending receipt to WhatsApp:", error);
		res.status(500).json({
			success: false,
			message: "Failed to send receipt to WhatsApp",
			error: error.message
		});
	}
};

// Alternative: Using Twilio to send WhatsApp message with media
export const sendWhatsAppWithTwilio = async (imageUrl, phoneNumber, message) => {
	try {
		// Uncomment and configure when you have Twilio credentials
		/*
		const accountSid = process.env.TWILIO_ACCOUNT_SID;
		const authToken = process.env.TWILIO_AUTH_TOKEN;
		const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER;
		
		const client = require('twilio')(accountSid, authToken);
		
		const messageResponse = await client.messages.create({
			body: message,
			from: `whatsapp:${twilioWhatsAppNumber}`,
			to: `whatsapp:+${phoneNumber}`,
			mediaUrl: [imageUrl]
		});
		
		return messageResponse;
		*/
		
		return { success: true, message: "Twilio integration pending" };
	} catch (error) {
		console.error("Twilio error:", error);
		throw error;
	}
};
