import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/Category.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Sample Categories Data
 */
const sampleCategories = [
  {
    name: 'Bếp Từ',
    nameVi: 'Bếp Từ',
    slug: 'bep-tu',
    description: 'Bếp từ cao cấp nhập khẩu, tiết kiệm điện, an toàn cho gia đình',
    icon: '🔥',
    image: {
      url: 'https://via.placeholder.com/300x300/FF6B6B/ffffff?text=Bep+Tu',
      alt: 'Bếp Từ'
    },
    order: 1,
    isActive: true,
    seo: {
      metaTitle: 'Bếp Từ Cao Cấp - Giá Tốt Nhất Thị Trường',
      metaDescription: 'Bếp từ nhập khẩu chính hãng Bosch, Electrolux, Malloca, Siemens. Tiết kiệm điện, an toàn, bảo hành chính hãng.',
      keywords: ['bếp từ', 'bếp từ đôi', 'bếp từ đơn', 'bếp từ cao cấp']
    }
  },
  {
    name: 'Bếp Gas',
    nameVi: 'Bếp Gas',
    slug: 'bep-gas',
    description: 'Bếp gas âm, bếp gas đôi, lửa xanh tiết kiệm',
    icon: '⛽',
    image: {
      url: 'https://via.placeholder.com/300x300/4ECDC4/ffffff?text=Bep+Gas',
      alt: 'Bếp Gas'
    },
    order: 2,
    isActive: true,
    seo: {
      metaTitle: 'Bếp Gas Âm - Bếp Gas Đôi Chính Hãng',
      metaDescription: 'Bếp gas Rinnai, Sunhouse, Hafele. Lửa xanh tiết kiệm, van an toàn Nhật Bản, bảo hành chính hãng.',
      keywords: ['bếp gas', 'bếp gas âm', 'bếp gas đôi', 'bếp gas rinnai']
    }
  },
  {
    name: 'Bếp Hồng Ngoại',
    nameVi: 'Bếp Hồng Ngoại',
    slug: 'bep-hong-ngoai',
    description: 'Bếp hồng ngoại Halogen, nấu nhanh, tiết kiệm điện',
    icon: '🌟',
    image: {
      url: 'https://via.placeholder.com/300x300/FFD93D/ffffff?text=Hong+Ngoai',
      alt: 'Bếp Hồng Ngoại'
    },
    order: 3,
    isActive: true,
    seo: {
      metaTitle: 'Bếp Hồng Ngoại Halogen - Giá Rẻ',
      metaDescription: 'Bếp hồng ngoại Kangaroo, Sunhouse. Công nghệ Halogen, nấu nhanh, tiết kiệm điện năng.',
      keywords: ['bếp hồng ngoại', 'bếp halogen', 'bếp điện']
    }
  },
  {
    name: 'Máy Hút Mùi',
    nameVi: 'Máy Hút Mùi',
    slug: 'may-hut-mui',
    description: 'Máy hút mùi âm tủ, máy hút mùi khối, công suất lớn',
    icon: '💨',
    image: {
      url: 'https://via.placeholder.com/300x300/6BCB77/ffffff?text=Hut+Mui',
      alt: 'Máy Hút Mùi'
    },
    order: 4,
    isActive: true,
    seo: {
      metaTitle: 'Máy Hút Mùi Âm Tủ - Bosch, Electrolux',
      metaDescription: 'Máy hút mùi cao cấp Bosch, Electrolux. Công suất hút mạnh, vận hành êm ái, thiết kế sang trọng.',
      keywords: ['máy hút mùi', 'máy hút mùi âm tủ', 'máy hút mùi bosch']
    }
  },
  {
    name: 'Bếp Điện',
    nameVi: 'Bếp Điện',
    slug: 'bep-dien',
    description: 'Bếp điện đơn, bếp điện đôi, giá rẻ',
    icon: '⚡',
    image: {
      url: 'https://via.placeholder.com/300x300/C44569/ffffff?text=Bep+Dien',
      alt: 'Bếp Điện'
    },
    order: 5,
    isActive: true,
    seo: {
      metaTitle: 'Bếp Điện Giá Rẻ - Chất Lượng Tốt',
      metaDescription: 'Bếp điện Bluestar, Sunhouse. Thiết kế nhỏ gọn, tiết kiệm điện, phù hợp sinh viên.',
      keywords: ['bếp điện', 'bếp điện đôi', 'bếp điện giá rẻ']
    }
  },
  {
    name: 'Bếp Đôi Kết Hợp',
    nameVi: 'Bếp Đôi Kết Hợp',
    slug: 'bep-doi',
    description: 'Bếp đôi từ + hồng ngoại, linh hoạt nấu nướng',
    icon: '🔀',
    image: {
      url: 'https://via.placeholder.com/300x300/A8DADC/ffffff?text=Bep+Doi',
      alt: 'Bếp Đôi Kết Hợp'
    },
    order: 6,
    isActive: true,
    seo: {
      metaTitle: 'Bếp Đôi Kết Hợp Từ + Hồng Ngoại',
      metaDescription: 'Bếp đôi Hafele kết hợp bếp từ và hồng ngoại. Linh hoạt, tiện lợi, công suất mạnh.',
      keywords: ['bếp đôi', 'bếp từ hồng ngoại', 'bếp kết hợp']
    }
  },
];

/**
 * Seed Categories
 */
const seedCategories = async () => {
  try {
    console.log('🌱 Starting categories seed...\n');

    // Connect to database
    await connectDB();

    // Clear existing categories
    console.log('🗑️  Clearing existing categories...');
    await Category.deleteMany();
    console.log('✅ Categories cleared\n');

    // Insert sample categories
    console.log('📂 Inserting sample categories...');
    const categories = await Category.insertMany(sampleCategories);
    console.log(`✅ Inserted ${categories.length} categories\n`);

    // Log summary
    console.log('═══════════════════════════════════════');
    console.log('✅ CATEGORIES SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log('📂 Categories List:');
    categories.forEach(cat => {
      console.log(`   ${cat.icon} ${cat.nameVi} (${cat.slug})`);
      console.log(`      ID: ${cat._id}`);
    });
    console.log('═══════════════════════════════════════\n');

    // Export category map for use in seedProducts
    const categoryMap = {};
    categories.forEach(cat => {
      categoryMap[cat.slug] = cat._id;
    });
    
    console.log('📝 Category ID Map (for seedProducts.js):');
    console.log(JSON.stringify(categoryMap, null, 2));
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

// Run seed
seedCategories();
