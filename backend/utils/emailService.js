import nodemailer from "nodemailer";

// Create reusable transporter
const createTransporter = () => {
	return nodemailer.createTransport({
		host: process.env.EMAIL_HOST,
		port: parseInt(process.env.EMAIL_PORT),
		secure: false, // true for 465, false for other ports
		auth: {
			user: process.env.EMAIL_USER,
			pass: process.env.EMAIL_PASSWORD,
		},
		tls: {
			rejectUnauthorized: false, // For development, remove in production
		},
	});
};

// Test email configuration
export const testEmailConnection = async () => {
	try {
		const transporter = createTransporter();
		await transporter.verify();
		console.log("✅ Email service is ready to send messages");
		return true;
	} catch (error) {
		console.error("❌ Email service error:", error.message);
		return false;
	}
};

// Send email function
export const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
	try {
		const transporter = createTransporter();

		const mailOptions = {
			from: process.env.EMAIL_FROM || "MSK MART <rishi20020107@gmail.com>",
			to,
			subject,
			html,
			text: text || "", // Plain text version
			attachments, // Array of attachments
		};

		const info = await transporter.sendMail(mailOptions);
		console.log("✅ Email sent successfully:", info.messageId);
		return { success: true, messageId: info.messageId };
	} catch (error) {
		console.error("❌ Error sending email:", error);
		return { success: false, error: error.message };
	}
};

// Email Templates
export const emailTemplates = {
	// Welcome email on signup
	welcome: (userName) => ({
		subject: "Welcome to MSK MART",
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
						margin: 0;
						padding: 0;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 12px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content {
						padding: 40px 30px;
						background: #ffffff;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 20px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 15px;
						margin-bottom: 30px;
						line-height: 1.7;
					}
					.cta-button {
						display: inline-block;
						background: #000000;
						color: #ffffff;
						text-decoration: none;
						padding: 14px 40px;
						font-weight: 600;
						font-size: 14px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin: 20px 0;
						border: 2px solid #000000;
						transition: all 0.3s ease;
					}
					.cta-button:hover {
						background: #ffffff;
						color: #000000;
					}
					.divider {
						height: 1px;
						background: #e0e0e0;
						margin: 30px 0;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
						line-height: 1.8;
					}
					@media only screen and (max-width: 600px) {
						.email-wrapper { margin: 15px; }
						.content { padding: 30px 20px; }
						.logo { font-size: 24px; }
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Premium E-Commerce</div>
					</div>
					
					<div class="content">
						<div class="greeting">Hello ${userName},</div>
						<div class="message">
							Welcome to MSK MART. Your account has been successfully created and is ready to use.
						</div>

						<center>
							<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/products" class="cta-button">
								Start Shopping
							</a>
						</center>

						<div class="divider"></div>

						<div class="message" style="margin-top: 30px; text-align: center; font-size: 13px; color: #999999;">
							Questions? Contact our support team anytime.
						</div>
					</div>

					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">
							© 2025 MSK MART. All rights reserved.
						</div>
					</div>
				</div>
			</body>
			</html>
		`,
	}),

	// Order confirmation email
	orderConfirmation: (orderDetails) => ({
		subject: `Order Confirmation #${orderDetails.orderId}`,
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content { 
						background: #ffffff; 
						padding: 40px 30px; 
					}
					.order-id {
						background: #000000;
						color: #ffffff;
						padding: 15px;
						text-align: center;
						margin-bottom: 30px;
						font-size: 18px;
						font-weight: 700;
						letter-spacing: 2px;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 15px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 14px;
						margin-bottom: 25px;
					}
					.order-info { 
						background: #f9f9f9; 
						padding: 20px; 
						margin: 20px 0;
						border-left: 3px solid #000000;
					}
					.info-row {
						display: flex;
						justify-content: space-between;
						padding: 8px 0;
						border-bottom: 1px solid #e0e0e0;
					}
					.info-row:last-child {
						border-bottom: none;
					}
					.info-label {
						color: #666666;
						font-size: 13px;
						text-transform: uppercase;
						letter-spacing: 0.5px;
						font-weight: 600;
					}
					.info-value {
						color: #000000;
						font-size: 14px;
						font-weight: 500;
					}
					.section-title {
						font-size: 16px;
						font-weight: 700;
						color: #000000;
						margin: 25px 0 15px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.item { 
						border-bottom: 1px solid #e0e0e0; 
						padding: 15px 0;
					}
					.item:last-child { border-bottom: none; }
					.item-name {
						font-weight: 600;
						color: #000000;
						font-size: 14px;
						margin-bottom: 5px;
					}
					.item-details {
						color: #666666;
						font-size: 13px;
					}
					.total-section { 
						background: #f9f9f9;
						padding: 20px;
						margin: 25px 0;
						border: 2px solid #000000;
					}
					.total-row {
						display: flex;
						justify-content: space-between;
						padding: 8px 0;
						font-size: 14px;
					}
					.total-label {
						color: #666666;
					}
					.total-value {
						color: #000000;
						font-weight: 600;
					}
					.grand-total {
						border-top: 2px solid #000000;
						margin-top: 10px;
						padding-top: 10px;
						font-size: 18px;
						font-weight: 700;
					}
					.cta-button {
						display: inline-block;
						background: #000000;
						color: #ffffff;
						text-decoration: none;
						padding: 14px 40px;
						font-weight: 600;
						font-size: 14px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin: 20px 0;
						border: 2px solid #000000;
					}
					.warning-box {
						background: #fff9e6;
						border-left: 3px solid #000000;
						padding: 15px;
						margin: 20px 0;
					}
					.warning-title {
						font-weight: 700;
						color: #000000;
						font-size: 13px;
						margin-bottom: 8px;
						text-transform: uppercase;
					}
					.warning-text {
						color: #666666;
						font-size: 13px;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
					}
					@media only screen and (max-width: 600px) {
						.email-wrapper { margin: 15px; }
						.content { padding: 30px 20px; }
						.info-row { flex-direction: column; }
						.info-value { margin-top: 5px; }
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Order Confirmation</div>
					</div>
					
					<div class="content">
						<div class="order-id">ORDER #${orderDetails.orderId}</div>
						
						<div class="greeting">Hello ${orderDetails.userName},</div>
						<div class="message">
							Thank you for your order. We've received your purchase and are processing it now.
						</div>
						
						<div class="order-info">
							<div class="info-row">
								<span class="info-label">Order Date</span>
								<span class="info-value">${new Date(orderDetails.orderDate).toLocaleDateString('en-US', { 
									year: 'numeric', 
									month: 'short', 
									day: 'numeric',
									hour: '2-digit',
									minute: '2-digit'
								})}</span>
							</div>
							<div class="info-row">
								<span class="info-label">Payment Method</span>
								<span class="info-value">${orderDetails.paymentMethod.toUpperCase().replace('_', ' ')}</span>
							</div>
							<div class="info-row">
								<span class="info-label">Payment Status</span>
								<span class="info-value">${orderDetails.paymentStatus === 'completed' ? 'COMPLETED' : 'PENDING'}</span>
							</div>
						</div>

						${orderDetails.paymentStatus === 'pending' ? `
							<div class="warning-box">
								<div class="warning-title">Payment Verification Required</div>
								<div class="warning-text">Please complete your payment verification to proceed with order processing.</div>
							</div>
						` : ''}

						<div class="section-title">Order Items</div>
						${orderDetails.items.map(item => `
							<div class="item">
								<div class="item-name">${item.name}</div>
								<div class="item-details">Quantity: ${item.quantity} × ₹${item.price.toFixed(2)} = ₹${(item.quantity * item.price).toFixed(2)}</div>
							</div>
						`).join('')}

						<div class="total-section">
							<div class="total-row">
								<span class="total-label">Subtotal</span>
								<span class="total-value">₹${orderDetails.subtotal.toFixed(2)}</span>
							</div>
							<div class="total-row">
								<span class="total-label">Tax</span>
								<span class="total-value">₹${orderDetails.tax.toFixed(2)}</span>
							</div>
							<div class="total-row">
								<span class="total-label">Shipping</span>
								<span class="total-value">₹${orderDetails.shipping.toFixed(2)}</span>
							</div>
							<div class="total-row grand-total">
								<span class="total-label">Total</span>
								<span class="total-value">₹${orderDetails.totalAmount.toFixed(2)}</span>
							</div>
						</div>

						<div class="section-title">Shipping Address</div>
						<div class="order-info">
							<div>${orderDetails.shippingAddress.street}</div>
							<div>${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.state} ${orderDetails.shippingAddress.zipCode}</div>
							<div>${orderDetails.shippingAddress.country}</div>
						</div>

						<center>
							<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/order-confirmation?orderId=${orderDetails.orderId}" class="cta-button">View Order</a>
						</center>

						<div class="message" style="margin-top: 30px; text-align: center; font-size: 13px; color: #999999;">
							We'll notify you once your order ships.
						</div>
					</div>

					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">© 2025 MSK MART. All rights reserved.</div>
					</div>
				</div>
			</body>
			</html>
		`,
	}),

	// Payment verification success
	paymentVerified: (orderDetails) => ({
		subject: `Payment Verified - Order #${orderDetails.orderId}`,
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content { 
						padding: 40px 30px; 
						background: #ffffff;
					}
					.success-badge {
						background: #000000;
						color: #ffffff;
						padding: 20px;
						text-align: center;
						margin-bottom: 30px;
						border: 2px solid #000000;
					}
					.success-title {
						font-size: 20px;
						font-weight: 700;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 15px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 14px;
						margin-bottom: 25px;
					}
					.transaction-box {
						background: #f9f9f9;
						padding: 20px;
						margin: 20px 0;
						border-left: 3px solid #000000;
					}
					.transaction-row {
						display: flex;
						justify-content: space-between;
						padding: 8px 0;
						border-bottom: 1px solid #e0e0e0;
					}
					.transaction-row:last-child {
						border-bottom: none;
					}
					.transaction-label {
						color: #666666;
						font-size: 13px;
						text-transform: uppercase;
						font-weight: 600;
					}
					.transaction-value {
						color: #000000;
						font-size: 14px;
						font-weight: 600;
					}
					.cta-button {
						display: inline-block;
						background: #000000;
						color: #ffffff;
						text-decoration: none;
						padding: 14px 40px;
						font-weight: 600;
						font-size: 14px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin: 20px 0;
						border: 2px solid #000000;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Payment Confirmed</div>
					</div>
					<div class="content">
						<div class="success-badge">
							<div class="success-title">Payment Verified</div>
						</div>
						<div class="greeting">Hello ${orderDetails.userName},</div>
						<div class="message">
							Your payment for Order #${orderDetails.orderId} has been successfully verified and confirmed.
						</div>
						<div class="transaction-box">
							<div class="transaction-row">
								<span class="transaction-label">Amount Paid</span>
								<span class="transaction-value">₹${orderDetails.totalAmount.toFixed(2)}</span>
							</div>
							<div class="transaction-row">
								<span class="transaction-label">Transaction ID</span>
								<span class="transaction-value">${orderDetails.transactionId}</span>
							</div>
							<div class="transaction-row">
								<span class="transaction-label">Payment Method</span>
								<span class="transaction-value">${orderDetails.paymentMethod.toUpperCase().replace('_', ' ')}</span>
							</div>
						</div>
						<div class="message">
							Your order is now being processed and will be shipped soon. We'll notify you with tracking details.
						</div>
						<center>
							<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/order-confirmation?orderId=${orderDetails.orderId}" class="cta-button">Track Order</a>
						</center>
					</div>
					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">© 2025 MSK MART. All rights reserved.</div>
					</div>
				</div>
			</body>
			</html>
		`,
	}),

	// Order status update
	orderStatusUpdate: (orderDetails) => ({
		subject: `Order #${orderDetails.orderId} - ${orderDetails.status.toUpperCase()}`,
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content { 
						padding: 40px 30px;
						background: #ffffff;
					}
					.status-badge { 
						padding: 20px; 
						text-align: center; 
						font-size: 18px; 
						font-weight: 700;
						margin-bottom: 30px;
						text-transform: uppercase;
						letter-spacing: 2px;
						background: #000000;
						color: #ffffff;
						border: 2px solid #000000;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 15px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 14px;
						margin-bottom: 25px;
						line-height: 1.7;
					}
					.order-id {
						background: #f9f9f9;
						padding: 15px;
						text-align: center;
						margin: 20px 0;
						border-left: 3px solid #000000;
						font-weight: 600;
						font-size: 16px;
					}
					.cta-button {
						display: inline-block;
						background: #000000;
						color: #ffffff;
						text-decoration: none;
						padding: 14px 40px;
						font-weight: 600;
						font-size: 14px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin: 20px 0;
						border: 2px solid #000000;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Order Update</div>
					</div>
					<div class="content">
						<div class="status-badge">${orderDetails.status.toUpperCase()}</div>
						
						<div class="greeting">Hello ${orderDetails.userName},</div>
						<div class="message">
							Your order status has been updated:
						</div>

						<div class="order-id">ORDER #${orderDetails.orderId}</div>

						${orderDetails.status === 'delivered' ? `
							<div class="message">
								Your order has been delivered successfully. We hope you enjoy your purchase!
							</div>
						` : orderDetails.status === 'shipped' ? `
							<div class="message">
								Your order is on its way! You should receive it within 3-5 business days.
							</div>
						` : orderDetails.status === 'processing' ? `
							<div class="message">
								Your order is being prepared for shipment. We'll notify you once it ships.
							</div>
						` : orderDetails.status === 'cancelled' ? `
							<div class="message">
								Your order has been cancelled. If you didn't request this, please contact support.
							</div>
						` : `
							<div class="message">
								Your order status is: ${orderDetails.status}
							</div>
						`}

						<center>
							<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/order-confirmation?orderId=${orderDetails.orderId}" class="cta-button">View Order</a>
						</center>

						<div class="message" style="margin-top: 30px; text-align: center; font-size: 13px; color: #999999;">
							Need help? Contact us at ${process.env.EMAIL_USER}
						</div>
					</div>
					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">© 2025 MSK MART. All rights reserved.</div>
					</div>
				</div>
			</body>
			</html>
		`,
	}),

	// Password reset email
	passwordReset: (userName, resetToken) => ({
		subject: "Password Reset Request - MSK MART 🔐",
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<style>
					body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
					.container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
					.header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
					.content { background: white; padding: 30px; border-radius: 0 0 10px 10px; }
					.button { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
					.warning { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin: 20px 0; }
					.footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
				</style>
			</head>
			<body>
				<div class="container">
					<div class="header">
						<h1>Password Reset 🔐</h1>
					</div>
					<div class="content">
						<p>Hi ${userName},</p>
						<p>We received a request to reset your password for your MSK MART account.</p>
						<p>Click the button below to reset your password:</p>
						<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}" class="button">Reset Password</a>
						
						<div class="warning">
							<p><strong>⚠️ Security Notice:</strong></p>
							<p>This link will expire in 1 hour for security reasons.</p>
							<p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
						</div>

						<p>For security, never share this link with anyone.</p>
					</div>
					<div class="footer">
						<p>&copy; 2025 MSK MART. All rights reserved.</p>
					</div>
				</div>
			</body>
			</html>
		`,
	}),

	// Forgot password OTP email
	forgotPasswordOTP: (userName, otp, expiryMinutes = 3) => ({
		subject: "Password Reset Code - MSK MART",
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
						margin: 0;
						padding: 0;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content {
						padding: 40px 30px;
						background: #ffffff;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 20px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 15px;
						margin-bottom: 30px;
						line-height: 1.7;
					}
					.otp-container {
						background: #000000;
						padding: 30px;
						text-align: center;
						margin: 30px 0;
						border: 2px solid #000000;
					}
					.otp-label {
						color: #ffffff;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 2px;
						font-weight: 600;
						margin-bottom: 15px;
					}
					.otp-code {
						font-size: 48px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 10px;
						font-family: 'Courier New', Courier, monospace;
						margin: 15px 0;
					}
					.otp-expire {
						color: #cccccc;
						font-size: 12px;
						margin-top: 15px;
						font-weight: 400;
						letter-spacing: 0.5px;
					}
					.security-notice {
						background: #f9f9f9;
						border-left: 3px solid #000000;
						padding: 20px;
						margin: 25px 0;
					}
					.security-notice-title {
						color: #000000;
						font-size: 13px;
						font-weight: 700;
						margin-bottom: 10px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.security-notice-text {
						color: #666666;
						font-size: 13px;
						line-height: 1.7;
					}
					.divider {
						height: 1px;
						background: #e0e0e0;
						margin: 30px 0;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
						line-height: 1.8;
					}
					@media only screen and (max-width: 600px) {
						.email-wrapper { margin: 15px; }
						.content { padding: 30px 20px; }
						.otp-code { font-size: 40px; letter-spacing: 8px; }
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Password Reset</div>
					</div>
					
					<div class="content">
						<div class="greeting">Hello ${userName},</div>
						<div class="message">
							We received a request to reset your password. Enter this verification code to continue:
						</div>

						<div class="otp-container">
							<div class="otp-label">Verification Code</div>
							<div class="otp-code">${otp}</div>
							<div class="otp-expire">Valid for ${expiryMinutes} minutes</div>
						</div>

						<div class="security-notice">
							<div class="security-notice-title">Security Notice</div>
							<div class="security-notice-text">
								Never share this code with anyone. If you didn't request this reset, please ignore this email or contact support.
							</div>
						</div>
					</div>

					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">
							© 2025 MSK MART. All rights reserved.
						</div>
					</div>
				</div>
			</body>
			</html>
		`,
		text: `
Password Reset Code - MSK MART

Hi ${userName},

Your password reset code is: ${otp}

This code will expire in ${expiryMinutes} minutes.

If you didn't request this, please ignore this email.

MSK MART
		`,
	}),

	// Password reset success email
	passwordResetSuccess: (userName) => ({
		subject: "Password Reset Successful - MSK MART",
		html: `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="UTF-8">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<style>
					* { margin: 0; padding: 0; box-sizing: border-box; }
					body { 
						font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
						line-height: 1.6; 
						color: #333333;
						background: #f5f5f5;
						margin: 0;
						padding: 0;
					}
					.email-wrapper {
						max-width: 600px;
						margin: 30px auto;
						background: #ffffff;
						border: 1px solid #e0e0e0;
					}
					.header {
						background: #000000;
						padding: 40px 30px;
						text-align: center;
						border-bottom: 3px solid #ffffff;
					}
					.logo {
						font-size: 28px;
						font-weight: 700;
						color: #ffffff;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.tagline {
						color: #cccccc;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.content {
						padding: 40px 30px;
						background: #ffffff;
					}
					.success-badge {
						background: #000000;
						padding: 25px;
						text-align: center;
						margin-bottom: 30px;
						border: 2px solid #000000;
					}
					.success-icon {
						width: 60px;
						height: 60px;
						background: #ffffff;
						border-radius: 50%;
						display: flex;
						align-items: center;
						justify-content: center;
						margin: 0 auto 15px;
					}
					.success-title {
						color: #ffffff;
						font-size: 20px;
						font-weight: 700;
						margin-bottom: 8px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.success-text {
						color: #cccccc;
						font-size: 13px;
					}
					.greeting {
						font-size: 18px;
						color: #000000;
						margin-bottom: 20px;
						font-weight: 600;
					}
					.message {
						color: #666666;
						font-size: 15px;
						margin-bottom: 25px;
						line-height: 1.7;
					}
					.timestamp-box {
						background: #f9f9f9;
						padding: 15px 20px;
						margin: 25px 0;
						border-left: 3px solid #000000;
					}
					.timestamp-label {
						color: #000000;
						font-size: 11px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin-bottom: 5px;
						font-weight: 600;
					}
					.timestamp-value {
						color: #666666;
						font-size: 14px;
						font-weight: 500;
					}
					.cta-button {
						display: inline-block;
						background: #000000;
						color: #ffffff;
						text-decoration: none;
						padding: 14px 40px;
						font-weight: 600;
						font-size: 14px;
						text-transform: uppercase;
						letter-spacing: 1px;
						margin: 20px 0;
						border: 2px solid #000000;
						transition: all 0.3s ease;
					}
					.cta-button:hover {
						background: #ffffff;
						color: #000000;
					}
					.alert-box {
						background: #f9f9f9;
						border-left: 3px solid #000000;
						padding: 20px;
						margin: 25px 0;
					}
					.alert-title {
						color: #000000;
						font-size: 13px;
						font-weight: 700;
						margin-bottom: 10px;
						text-transform: uppercase;
						letter-spacing: 1px;
					}
					.alert-text {
						color: #666666;
						font-size: 13px;
						line-height: 1.7;
					}
					.divider {
						height: 1px;
						background: #e0e0e0;
						margin: 30px 0;
					}
					.footer {
						background: #f9f9f9;
						padding: 30px;
						text-align: center;
						border-top: 1px solid #e0e0e0;
					}
					.footer-brand {
						color: #000000;
						font-weight: 700;
						font-size: 14px;
						letter-spacing: 2px;
						margin-bottom: 10px;
					}
					.footer-text {
						color: #999999;
						font-size: 12px;
						line-height: 1.8;
					}
					@media only screen and (max-width: 600px) {
						.email-wrapper { margin: 15px; }
						.content { padding: 30px 20px; }
						.success-title { font-size: 18px; }
					}
				</style>
			</head>
			<body>
				<div class="email-wrapper">
					<div class="header">
						<div class="logo">MSK MART</div>
						<div class="tagline">Password Updated</div>
					</div>
					
					<div class="content">
						<div class="success-badge">
							<div class="success-icon">
								<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
									<polyline points="20 6 9 17 4 12"></polyline>
								</svg>
							</div>
							<div class="success-title">Password Reset Complete</div>
							<div class="success-text">Your account is now secure</div>
						</div>

						<div class="greeting">Hello ${userName},</div>
						<div class="message">
							Your password has been successfully reset. You can now log in using your new password.
						</div>

						<div class="timestamp-box">
							<div class="timestamp-label">Reset Completed</div>
							<div class="timestamp-value">${new Date().toLocaleString('en-US', { 
								dateStyle: 'long',
								timeStyle: 'short'
							})}</div>
						</div>

						<center>
							<a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/login" class="cta-button">
								Login to Account
							</a>
						</center>

						<div class="alert-box">
							<div class="alert-title">Security Alert</div>
							<div class="alert-text">
								If you didn't make this change, please contact our support team immediately at ${process.env.EMAIL_USER}
							</div>
						</div>
					</div>

					<div class="footer">
						<div class="footer-brand">MSK MART</div>
						<div class="footer-text">
							© 2025 MSK MART. All rights reserved.
						</div>
					</div>
				</div>
			</body>
			</html>
		`,
	}),
};

// Helper function to send welcome email
export const sendWelcomeEmail = async (userEmail, userName) => {
	const template = emailTemplates.welcome(userName);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send order confirmation email
export const sendOrderConfirmationEmail = async (userEmail, orderDetails) => {
	const template = emailTemplates.orderConfirmation(orderDetails);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send payment verification email
export const sendPaymentVerifiedEmail = async (userEmail, orderDetails) => {
	const template = emailTemplates.paymentVerified(orderDetails);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send order status update email
export const sendOrderStatusUpdateEmail = async (userEmail, orderDetails) => {
	const template = emailTemplates.orderStatusUpdate(orderDetails);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send password reset email
export const sendPasswordResetEmail = async (userEmail, userName, resetToken) => {
	const template = emailTemplates.passwordReset(userName, resetToken);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send forgot password OTP email
export const sendForgotPasswordOTPEmail = async (userEmail, userName, otp, expiryMinutes = 3) => {
	const template = emailTemplates.forgotPasswordOTP(userName, otp, expiryMinutes);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
		text: template.text,
	});
};

// Helper function to send password reset success email
export const sendPasswordResetSuccessEmail = async (userEmail, userName) => {
	const template = emailTemplates.passwordResetSuccess(userName);
	return await sendEmail({
		to: userEmail,
		subject: template.subject,
		html: template.html,
	});
};

// Helper function to send invoice email with PDF attachment
export const sendInvoiceEmail = async (userEmail, orderDetails, pdfBuffer) => {
	const template = emailTemplates.orderConfirmation(orderDetails);
	
	return await sendEmail({
		to: userEmail,
		subject: `Invoice for Order #${orderDetails.orderId}`,
		html: template.html,
		attachments: [
			{
				filename: `invoice_${orderDetails.orderId}.pdf`,
				content: pdfBuffer,
				contentType: "application/pdf",
			},
		],
	});
};
