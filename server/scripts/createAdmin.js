import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import User from '../models/User.js';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env variables from parent directory
dotenv.config({ path: join(__dirname, '../.env') });

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@thegioibepnhapkhau.com' });
    
    if (adminExists) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email:', adminExists.email);
      console.log('Name:', adminExists.name);
      console.log('Role:', adminExists.role);
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin TheGioiBepNhapKhau',
      email: 'admin@thegioibepnhapkhau.com',
      password: 'Admin123!@#', // Đổi password này sau khi login
      phone: '0900000000',
      role: 'admin',
      isActive: true,
      isVerified: true,
    });

    console.log('🎉 Admin user created successfully!');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password: Admin123!@#');
    console.log('👤 Name:', admin.name);
    console.log('🔐 Role:', admin.role);
    console.log('═══════════════════════════════════════');
    console.log('⚠️  IMPORTANT: Change password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
