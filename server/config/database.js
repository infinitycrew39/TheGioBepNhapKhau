import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Kết nối MongoDB Database
 * Sử dụng Mongoose với các options tối ưu
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📂 Database: ${conn.connection.name}`);

    // Log khi database disconnect
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });

    // Log lỗi sau khi đã kết nối
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1); // Exit với failure code
  }
};

export default connectDB;
