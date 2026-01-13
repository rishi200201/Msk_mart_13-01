import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectDB = async () => {
    let retries = 5;
    
    while (retries > 0) {
        try {
            const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/product-store', {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });
            
            console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
            console.log(`📦 Database: ${conn.connection.name}`);
            
            // Handle connection events
            mongoose.connection.on('error', (err) => {
                console.error('❌ MongoDB connection error:', err);
            });
            
            mongoose.connection.on('disconnected', () => {
                console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
            });
            
            mongoose.connection.on('reconnected', () => {
                console.log('✅ MongoDB reconnected');
            });
            
            return conn;
        } catch (error) {
            retries--;
            console.error(`❌ MongoDB connection failed. Retries left: ${retries}`);
            console.error('Error:', error.message);
            
            if (retries === 0) {
                console.error('💥 Could not connect to MongoDB after multiple attempts');
                console.error('Please check:');
                console.error('1. MongoDB is running');
                console.error('2. MONGO_URI in .env file is correct');
                console.error('3. Network connectivity');
                process.exit(1);
            }
            
            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, 5000 * (6 - retries)));
        }
    }
};