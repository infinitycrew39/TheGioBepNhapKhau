import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/Product.js';
import User from '../models/User.js';
import connectDB from '../config/database.js';

dotenv.config();

/**
 * Helper function to generate slug from Vietnamese text
 */
function generateSlug(text) {
  const from = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
  const to = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
  const fromUpper = 'ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ';
  const toUpper = 'AAAAAAAAAAAAAAAAAEEEEEEEEEEEIIIIIOOOOOOOOOOOOOOOOOUUUUUUUUUUUYYYYYD';
  
  let str = text.toLowerCase();
  
  // Replace Vietnamese characters
  for (let i = 0; i < from.length; i++) {
    str = str.replace(new RegExp(from[i], 'g'), to[i]);
  }
  
  for (let i = 0; i < fromUpper.length; i++) {
    str = str.replace(new RegExp(fromUpper[i], 'g'), toUpper[i].toLowerCase());
  }
  
  // Convert to slug
  return str
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Sample Products Data
 * Sản phẩm mẫu cho website bán bếp
 */
const sampleProducts = [
  // BẾP TỪ
  {
    name: 'Bếp Từ Đôi Bosch PID775DC1E',
    description: 'Bếp từ âm cao cấp Bosch với 3 vùng nấu linh hoạt, công suất 7400W. Mặt kính Schott Ceran chịu nhiệt tốt, dễ vệ sinh. Tính năng PowerBoost giúp đun sôi nước nhanh chóng. Thiết kế sang trọng, hiện đại phù hợp với mọi không gian bếp.',
    shortDescription: 'Bếp từ âm cao cấp Bosch 3 vùng nấu, công suất 7400W',
    price: 15990000,
    originalPrice: 18990000,
    discount: 16,
    stock: 15,
    category: 'bep-tu',
    brand: 'Bosch',
    images: [
      {
        public_id: 'sample_bosch_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp từ Bosch PID775DC1E'
      }
    ],
    specs: {
      power: '7400W',
      material: 'Kính Ceramic Schott Ceran',
      size: '75cm x 52cm x 5.5cm',
      weight: '12kg',
      origin: 'Đức',
      warranty: '2 năm',
      numberOfBurners: 3,
      features: ['PowerBoost', 'Timer', 'Khóa trẻ em', 'Cảm biến nhiệt', 'Tự động tắt'],
      safetyFeatures: ['Chống tràn', 'Cảm biến nồi', 'Tự động ngắt khi quá nhiệt']
    },
    isFeatured: true,
    isBestSeller: true,
    ratings: 4.8,
    numOfReviews: 45,
    soldCount: 128
  },
  {
    name: 'Bếp Từ Đơn Electrolux EHH3920BOK',
    description: 'Bếp từ đơn Electrolux thiết kế nhỏ gọn, phù hợp cho gia đình nhỏ hoặc sinh viên. Công suất 2000W, 9 cấp độ nhiệt. Bề mặt kính chịu lực tốt, dễ vệ sinh. Tiết kiệm điện năng hiệu quả.',
    shortDescription: 'Bếp từ đơn Electrolux 2000W, 9 cấp nhiệt',
    price: 2490000,
    originalPrice: 2990000,
    discount: 17,
    stock: 30,
    category: 'bep-tu',
    brand: 'Electrolux',
    images: [
      {
        public_id: 'sample_electrolux_1',
        url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800',
        alt: 'Bếp từ Electrolux EHH3920BOK'
      }
    ],
    specs: {
      power: '2000W',
      material: 'Kính Ceramic',
      size: '30cm x 36cm x 6cm',
      weight: '2.5kg',
      origin: 'Thụy Điển',
      warranty: '2 năm',
      numberOfBurners: 1,
      features: ['9 cấp nhiệt', 'Timer 180 phút', 'Tự động tắt'],
      safetyFeatures: ['Chống quá nhiệt', 'Cảm biến nồi']
    },
    isNewArrival: true,
    ratings: 4.5,
    numOfReviews: 23,
    soldCount: 89
  },
  {
    name: 'Bếp Từ Đôi Malloca MIR-02S',
    description: 'Bếp từ đôi Malloca với thiết kế hiện đại, 2 vùng nấu độc lập. Công suất 4000W, phù hợp cho gia đình 4-6 người. Mặt kính chịu nhiệt tốt, dễ dàng vệ sinh. Giá thành phải chăng, chất lượng tốt.',
    shortDescription: 'Bếp từ đôi Malloca 4000W, giá tốt',
    price: 4590000,
    originalPrice: 5490000,
    discount: 16,
    stock: 20,
    category: 'bep-tu',
    brand: 'Malloca',
    images: [
      {
        public_id: 'sample_malloca_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp từ Malloca MIR-02S'
      }
    ],
    specs: {
      power: '4000W',
      material: 'Kính Ceramic',
      size: '60cm x 50cm x 6cm',
      weight: '7kg',
      origin: 'Việt Nam',
      warranty: '2 năm',
      numberOfBurners: 2,
      features: ['8 cấp nhiệt', 'Timer', 'Khóa trẻ em'],
      safetyFeatures: ['Chống quá nhiệt', 'Tự động tắt']
    },
    isFeatured: true,
    ratings: 4.3,
    numOfReviews: 67,
    soldCount: 156
  },

  // BẾP GAS
  {
    name: 'Bếp Gas Âm Rinnai RVB-2Bii(G)',
    description: 'Bếp gas âm Rinnai cao cấp với 2 đầu đốt lửa xanh tiết kiệm gas. Mặt kính cường lực chịu nhiệt cao. Van an toàn Uchida Nhật Bản. Thiết kế hiện đại, sang trọng.',
    shortDescription: 'Bếp gas âm Rinnai 2 bếp, lửa xanh tiết kiệm',
    price: 5990000,
    originalPrice: 7490000,
    discount: 20,
    stock: 18,
    category: 'bep-gas',
    brand: 'Rinnai',
    images: [
      {
        public_id: 'sample_rinnai_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp gas Rinnai RVB-2Bii'
      }
    ],
    specs: {
      power: ''
,
      material: 'Kính cường lực + Inox 304',
      size: '70cm x 40cm',
      weight: '8kg',
      origin: 'Nhật Bản',
      warranty: '2 năm',
      numberOfBurners: 2,
      features: ['Lửa xanh', 'Đánh lửa IC', 'Van an toàn Uchida'],
      safetyFeatures: ['Ngắt gas tự động', 'Chống gió', 'Van an toàn']
    },
    isBestSeller: true,
    ratings: 4.7,
    numOfReviews: 89,
    soldCount: 234
  },
  {
    name: 'Bếp Gas Đơn Sunhouse SHB3358',
    description: 'Bếp gas đơn Sunhouse thiết kế nhỏ gọn, tiện lợi. Phù hợp cho sinh viên, người đi thuê trọ. Giá thành rẻ, chất lượng tốt. Đầu đốt bằng đồng thau bền bỉ.',
    shortDescription: 'Bếp gas đơn Sunhouse giá rẻ, tiện lợi',
    price: 390000,
    originalPrice: 490000,
    discount: 20,
    stock: 50,
    category: 'bep-gas',
    brand: 'Sunhouse',
    images: [
      {
        public_id: 'sample_sunhouse_1',
        url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800',
        alt: 'Bếp gas Sunhouse SHB3358'
      }
    ],
    specs: {
      power: '2.2kW',
      material: 'Thép phủ men',
      size: '35cm x 30cm',
      weight: '2kg',
      origin: 'Việt Nam',
      warranty: '1 năm',
      numberOfBurners: 1,
      features: ['Đánh lửa tự động', 'Tiết kiệm gas'],
      safetyFeatures: ['Van an toàn']
    },
    ratings: 4.2,
    numOfReviews: 156,
    soldCount: 567
  },

  // BẾP HỒNG NGOẠI
  {
    name: 'Bếp Hồng Ngoại Kangaroo KG499i',
    description: 'Bếp hồng ngoại Kangaroo với công nghệ Halogen hiện đại. Nhiệt độ cao, nấu nhanh. Mặt kính Ceramic dễ vệ sinh. Tiết kiệm điện năng. Thiết kế sang trọng.',
    shortDescription: 'Bếp hồng ngoại Kangaroo, công nghệ Halogen',
    price: 1890000,
    originalPrice: 2390000,
    discount: 21,
    stock: 25,
    category: 'bep-hong-ngoai',
    brand: 'Kangaroo',
    images: [
      {
        public_id: 'sample_kangaroo_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp hồng ngoại Kangaroo KG499i'
      }
    ],
    specs: {
      power: '2200W',
      material: 'Kính Ceramic',
      size: '36cm x 36cm x 8cm',
      weight: '3.5kg',
      origin: 'Trung Quốc',
      warranty: '2 năm',
      numberOfBurners: 1,
      features: ['Công nghệ Halogen', '7 cấp nhiệt', 'Timer', 'Tiết kiệm điện'],
      safetyFeatures: ['Chống quá nhiệt', 'Tự động ngắt']
    },
    isNewArrival: true,
    ratings: 4.4,
    numOfReviews: 34,
    soldCount: 98
  },

  // MÁY HÚT MÙI
  {
    name: 'Máy Hút Mùi Bosch DWB98PR50',
    description: 'Máy hút mùi âm tủ Bosch cao cấp với công suất hút mạnh mẽ 740m³/h. Thiết kế sang trọng, vận hành êm ái. Lọc mùi hiệu quả với 3 lớp lọc kim loại. Đèn LED chiếu sáng bếp.',
    shortDescription: 'Máy hút mùi Bosch 740m³/h, vận hành êm',
    price: 8990000,
    originalPrice: 10990000,
    discount: 18,
    stock: 12,
    category: 'may-hut-mui',
    brand: 'Bosch',
    images: [
      {
        public_id: 'sample_hood_bosch_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Máy hút mùi Bosch DWB98PR50'
      }
    ],
    specs: {
      power: '270W',
      material: 'Thép không gỉ Inox 304',
      size: '90cm x 60cm x 42cm',
      weight: '15kg',
      origin: 'Đức',
      warranty: '2 năm',
      features: ['Công suất hút 740m³/h', 'Đèn LED', '3 tốc độ', 'Lọc kim loại'],
      safetyFeatures: ['Vận hành êm 58dB', 'Dễ vệ sinh']
    },
    isFeatured: true,
    ratings: 4.6,
    numOfReviews: 28,
    soldCount: 76
  },
  {
    name: 'Máy Hút Mùi Electrolux EFT635X',
    description: 'Máy hút mùi Electrolux dạng khối, thiết kế hiện đại. Công suất hút 600m³/h, phù hợp cho bếp gia đình. Giá thành hợp lý, chất lượng tốt.',
    shortDescription: 'Máy hút mùi Electrolux 600m³/h, giá tốt',
    price: 3490000,
    originalPrice: 4290000,
    discount: 19,
    stock: 20,
    category: 'may-hut-mui',
    brand: 'Electrolux',
    images: [
      {
        public_id: 'sample_hood_electrolux_1',
        url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800',
        alt: 'Máy hút mùi Electrolux EFT635X'
      }
    ],
    specs: {
      power: '220W',
      material: 'Inox',
      size: '60cm x 50cm x 50cm',
      weight: '8kg',
      origin: 'Thụy Điển',
      warranty: '2 năm',
      features: ['Công suất hút 600m³/h', 'Đèn LED', '3 tốc độ'],
      safetyFeatures: ['Vận hành êm', 'Lọc kim loại']
    },
    ratings: 4.3,
    numOfReviews: 45,
    soldCount: 112
  },

  // BẾP ĐIỆN
  {
    name: 'Bếp Điện Đôi Bluestar BS-5656',
    description: 'Bếp điện đôi Bluestar với 2 mâm nhiệt độc lập. Công suất 2000W, tiết kiệm điện. Thiết kế nhỏ gọn, dễ sử dụng. Giá thành phải chăng.',
    shortDescription: 'Bếp điện đôi Bluestar 2000W',
    price: 890000,
    originalPrice: 1190000,
    discount: 25,
    stock: 35,
    category: 'bep-dien',
    brand: 'Bluestar',
    images: [
      {
        public_id: 'sample_bluestar_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp điện Bluestar BS-5656'
      }
    ],
    specs: {
      power: '2000W',
      material: 'Thép không gỉ',
      size: '50cm x 30cm',
      weight: '4kg',
      origin: 'Trung Quốc',
      warranty: '1 năm',
      numberOfBurners: 2,
      features: ['2 mâm nhiệt', '5 cấp nhiệt', 'Chống trượt'],
      safetyFeatures: ['Chống quá nhiệt']
    },
    ratings: 4.0,
    numOfReviews: 89,
    soldCount: 234
  },

  // BẾP ĐÔI (Kết hợp)
  {
    name: 'Bếp Đôi Hafele HC-I772A',
    description: 'Bếp đôi Hafele kết hợp 1 bếp từ + 1 bếp hồng ngoại. Linh hoạt trong nấu nướng. Thiết kế cao cấp, sang trọng. Công suất mạnh mẽ 4000W.',
    shortDescription: 'Bếp đôi Hafele từ + hồng ngoại 4000W',
    price: 6990000,
    originalPrice: 8490000,
    discount: 18,
    stock: 10,
    category: 'bep-doi',
    brand: 'Hafele',
    images: [
      {
        public_id: 'sample_hafele_1',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
        alt: 'Bếp đôi Hafele HC-I772A'
      }
    ],
    specs: {
      power: '4000W',
      material: 'Kính Ceramic',
      size: '70cm x 40cm',
      weight: '9kg',
      origin: 'Đức',
      warranty: '2 năm',
      numberOfBurners: 2,
      features: ['Bếp từ + Hồng ngoại', 'Cảm ứng', 'Timer', 'Khóa trẻ em'],
      safetyFeatures: ['Chống quá nhiệt', 'Tự động tắt']
    },
    isFeatured: true,
    isNewArrival: true,
    ratings: 4.7,
    numOfReviews: 12,
    soldCount: 34
  },
];

/**
 * Sample Admin User
 */
const adminUser = {
  name: 'Admin',
  email: 'admin@thegioibepnhapkhau.com',
  password: 'Admin@123456', // Sẽ tự động hash
  phone: '0123456789',
  role: 'admin',
  isActive: true,
  isVerified: true,
};

/**
 * Seed Database
 */
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...\n');

    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany();
    console.log('✅ Products cleared\n');

    // Check if admin exists
    console.log('👤 Checking admin user...');
    const existingAdmin = await User.findOne({ email: adminUser.email });
    
    if (!existingAdmin) {
      console.log('📝 Creating admin user...');
      await User.create(adminUser);
      console.log('✅ Admin user created');
      console.log(`   Email: ${adminUser.email}`);
      console.log(`   Password: ${adminUser.password}\n`);
    } else {
      console.log('✅ Admin user already exists\n');
    }

    // Insert sample products with generated slugs
    console.log('📦 Inserting sample products...');
    
    // Add slug to each product
    const productsWithSlugs = sampleProducts.map((product, index) => ({
      ...product,
      slug: generateSlug(product.name) + (index > 0 && sampleProducts.slice(0, index).some(p => generateSlug(p.name) === generateSlug(product.name)) ? `-${index}` : '')
    }));
    
    const products = await Product.insertMany(productsWithSlugs);
    console.log(`✅ Inserted ${products.length} products\n`);

    // Log summary
    console.log('═══════════════════════════════════════');
    console.log('✅ DATABASE SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log(`📊 Total Products: ${products.length}`);
    console.log(`   - Bếp Từ: ${products.filter(p => p.category === 'bep-tu').length}`);
    console.log(`   - Bếp Gas: ${products.filter(p => p.category === 'bep-gas').length}`);
    console.log(`   - Bếp Hồng Ngoại: ${products.filter(p => p.category === 'bep-hong-ngoai').length}`);
    console.log(`   - Máy Hút Mùi: ${products.filter(p => p.category === 'may-hut-mui').length}`);
    console.log(`   - Bếp Điện: ${products.filter(p => p.category === 'bep-dien').length}`);
    console.log(`   - Bếp Đôi: ${products.filter(p => p.category === 'bep-doi').length}`);
    console.log('\n👤 Admin Account:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Password: ${adminUser.password}`);
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
