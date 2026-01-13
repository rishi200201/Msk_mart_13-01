import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate a professional invoice PDF for an order
 * @param {Object} orderData - The order data including items, customer info, etc.
 * @param {string} outputPath - Optional output path for saving the PDF
 * @returns {Promise<Buffer>} - The PDF buffer
 */
export const generateInvoicePDF = async (orderData) => {
	return new Promise((resolve, reject) => {
		try {
			const doc = new PDFDocument({ size: "A4", margin: 50 });
			const chunks = [];

			// Collect PDF data
			doc.on("data", (chunk) => chunks.push(chunk));
			doc.on("end", () => resolve(Buffer.concat(chunks)));
			doc.on("error", reject);

			// Company Information
			doc
				.fontSize(24)
				.font("Helvetica-Bold")
				.text("MSK MART", 50, 50)
				.fontSize(10)
				.font("Helvetica")
				.text("Premium E-Commerce Store", 50, 80)
				.text("Email: rishi20020107@gmail.com", 50, 95)
				.text("Phone: +91 98765 43210", 50, 110)
				.moveDown();

			// Invoice Title
			doc
				.fontSize(20)
				.font("Helvetica-Bold")
				.text("INVOICE", 400, 50, { align: "right" })
				.fontSize(10)
				.font("Helvetica")
				.text(`Invoice #: ${orderData.orderId}`, 400, 80, { align: "right" })
				.text(
					`Date: ${new Date(orderData.orderDate).toLocaleDateString("en-IN", {
						year: "numeric",
						month: "long",
						day: "numeric",
					})}`,
					400,
					95,
					{ align: "right" }
				)
				.text(`Status: ${orderData.status.toUpperCase()}`, 400, 110, {
					align: "right",
				});

			// Line separator
			doc
				.strokeColor("#000000")
				.lineWidth(2)
				.moveTo(50, 140)
				.lineTo(545, 140)
				.stroke();

			// Customer Information
			doc
				.fontSize(12)
				.font("Helvetica-Bold")
				.text("BILL TO:", 50, 160)
				.fontSize(10)
				.font("Helvetica")
				.text(orderData.userName, 50, 180)
				.text(orderData.email, 50, 195)
				.text(orderData.phone || "N/A", 50, 210);

			// Shipping Address
			doc
				.fontSize(12)
				.font("Helvetica-Bold")
				.text("SHIP TO:", 300, 160)
				.fontSize(10)
				.font("Helvetica")
				.text(orderData.shippingAddress.street, 300, 180)
				.text(
					`${orderData.shippingAddress.city}, ${orderData.shippingAddress.state}`,
					300,
					195
				)
				.text(
					`${orderData.shippingAddress.zipCode}, ${orderData.shippingAddress.country}`,
					300,
					210
				);

			// Delivery Information
			let yPos = 240;
			doc
				.fontSize(12)
				.font("Helvetica-Bold")
				.text("DELIVERY INFORMATION:", 50, yPos)
				.fontSize(10)
				.font("Helvetica");

			yPos += 20;
			if (orderData.deliveryType === "self") {
				doc
					.text(`Delivery Type: Self Pickup`, 50, yPos)
					.text(`Pickup Time: ${orderData.pickupTimeSlot || "To be confirmed"}`, 50, yPos + 15);
				yPos += 30;
			} else {
				doc
					.text(`Delivery Type: Home Delivery`, 50, yPos)
					.text(`Distance: ${orderData.deliveryDistance || 0} km`, 50, yPos + 15)
					.text(`Delivery Charge: ₹${(orderData.deliveryCharge || 0).toFixed(2)}`, 50, yPos + 30);
				yPos += 45;
			}

			// Line separator
			yPos += 10;
			doc
				.strokeColor("#cccccc")
				.lineWidth(1)
				.moveTo(50, yPos)
				.lineTo(545, yPos)
				.stroke();

			// Items Table Header
			yPos += 20;
			doc
				.fontSize(10)
				.font("Helvetica-Bold")
				.text("ITEM", 50, yPos)
				.text("QTY", 300, yPos, { width: 50, align: "center" })
				.text("PRICE", 370, yPos, { width: 80, align: "right" })
				.text("AMOUNT", 465, yPos, { width: 80, align: "right" });

			// Line under header
			yPos += 15;
			doc
				.strokeColor("#000000")
				.lineWidth(1)
				.moveTo(50, yPos)
				.lineTo(545, yPos)
				.stroke();

			// Items
			yPos += 10;
			doc.fontSize(10).font("Helvetica");

			orderData.items.forEach((item, index) => {
				if (yPos > 700) {
					// Add new page if needed
					doc.addPage();
					yPos = 50;
				}

				const itemTotal = item.quantity * item.price;
				doc
					.text(item.name, 50, yPos, { width: 230 })
					.text(item.quantity.toString(), 300, yPos, { width: 50, align: "center" })
					.text(`₹${item.price.toFixed(2)}`, 370, yPos, { width: 80, align: "right" })
					.text(`₹${itemTotal.toFixed(2)}`, 465, yPos, { width: 80, align: "right" });

				yPos += 25;
			});

			// Line before totals
			yPos += 10;
			doc
				.strokeColor("#cccccc")
				.lineWidth(1)
				.moveTo(350, yPos)
				.lineTo(545, yPos)
				.stroke();

			// Totals
			yPos += 20;
			doc
				.fontSize(10)
				.font("Helvetica")
				.text("Subtotal:", 370, yPos, { width: 80, align: "right" })
				.text(`₹${orderData.subtotal.toFixed(2)}`, 465, yPos, { width: 80, align: "right" });

			yPos += 20;
			doc
				.text("Tax (8%):", 370, yPos, { width: 80, align: "right" })
				.text(`₹${orderData.tax.toFixed(2)}`, 465, yPos, { width: 80, align: "right" });

			yPos += 20;
			doc
				.text("Delivery:", 370, yPos, { width: 80, align: "right" })
				.text(
					orderData.deliveryCharge > 0 ? `₹${orderData.deliveryCharge.toFixed(2)}` : "FREE",
					465,
					yPos,
					{ width: 80, align: "right" }
				);

			// Line before grand total
			yPos += 15;
			doc
				.strokeColor("#000000")
				.lineWidth(2)
				.moveTo(350, yPos)
				.lineTo(545, yPos)
				.stroke();

			// Grand Total
			yPos += 15;
			doc
				.fontSize(12)
				.font("Helvetica-Bold")
				.text("TOTAL:", 370, yPos, { width: 80, align: "right" })
				.text(`₹${orderData.totalAmount.toFixed(2)}`, 465, yPos, { width: 80, align: "right" });

			// Payment Information
			yPos += 40;
			doc
				.fontSize(10)
				.font("Helvetica-Bold")
				.text("PAYMENT INFORMATION:", 50, yPos)
				.fontSize(9)
				.font("Helvetica")
				.text(
					`Payment Method: ${orderData.paymentMethod.toUpperCase().replace("_", " ")}`,
					50,
					yPos + 20
				)
				.text(`Payment Status: ${orderData.paymentStatus.toUpperCase()}`, 50, yPos + 35);

			if (orderData.transactionId) {
				doc.text(`Transaction ID: ${orderData.transactionId}`, 50, yPos + 50);
			}

			// Footer
			const footerY = 750;
			doc
				.fontSize(8)
				.font("Helvetica")
				.fillColor("#666666")
				.text("Thank you for shopping with MSK MART!", 50, footerY, {
					align: "center",
					width: 495,
				})
				.text("For any queries, please contact us at rishi20020107@gmail.com", 50, footerY + 15, {
					align: "center",
					width: 495,
				})
				.text("© 2025 MSK MART. All rights reserved.", 50, footerY + 30, {
					align: "center",
					width: 495,
				});

			// Finalize the PDF
			doc.end();
		} catch (error) {
			reject(error);
		}
	});
};

/**
 * Save PDF buffer to file
 * @param {Buffer} pdfBuffer - The PDF buffer
 * @param {string} filename - The filename to save as
 * @returns {Promise<string>} - The saved file path
 */
export const savePDFToFile = async (pdfBuffer, filename) => {
	try {
		const invoicesDir = path.join(__dirname, "../uploads/invoices");

		// Create directory if it doesn't exist
		if (!fs.existsSync(invoicesDir)) {
			fs.mkdirSync(invoicesDir, { recursive: true });
		}

		const filePath = path.join(invoicesDir, filename);
		fs.writeFileSync(filePath, pdfBuffer);

		return filePath;
	} catch (error) {
		console.error("Error saving PDF:", error);
		throw error;
	}
};

/**
 * Generate invoice filename
 * @param {string} orderId - The order ID
 * @returns {string} - The filename
 */
export const generateInvoiceFilename = (orderId) => {
	const timestamp = new Date().getTime();
	return `invoice_${orderId}_${timestamp}.pdf`;
};
