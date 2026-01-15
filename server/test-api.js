/**
 * Test API Endpoints
 * Script để test các endpoint của API
 */

const BASE_URL = 'http://localhost:5000/api';

// Test endpoints
const testEndpoints = [
  {
    name: '✅ Health Check',
    url: `${BASE_URL}/health`,
    description: 'Kiểm tra server có hoạt động không'
  },
  {
    name: '📦 Get All Products',
    url: `${BASE_URL}/products`,
    description: 'Lấy danh sách tất cả sản phẩm'
  },
  {
    name: '⭐ Get Featured Products',
    url: `${BASE_URL}/products/featured`,
    description: 'Lấy sản phẩm nổi bật'
  },
  {
    name: '🆕 Get New Arrivals',
    url: `${BASE_URL}/products/new-arrivals`,
    description: 'Lấy sản phẩm mới về'
  },
  {
    name: '🔥 Get Best Sellers',
    url: `${BASE_URL}/products/best-sellers`,
    description: 'Lấy sản phẩm bán chạy'
  },
  {
    name: '🔍 Search Products',
    url: `${BASE_URL}/products?search=bếp từ`,
    description: 'Tìm kiếm sản phẩm'
  },
  {
    name: '🏷️ Filter by Category',
    url: `${BASE_URL}/products?category=bep-tu`,
    description: 'Lọc theo danh mục'
  },
  {
    name: '🏢 Filter by Brand',
    url: `${BASE_URL}/products?brand=Bosch`,
    description: 'Lọc theo thương hiệu'
  },
  {
    name: '💰 Filter by Price Range',
    url: `${BASE_URL}/products?minPrice=1000000&maxPrice=5000000`,
    description: 'Lọc theo khoảng giá'
  }
];

// Function to test an endpoint
async function testEndpoint(endpoint) {
  try {
    const response = await fetch(endpoint.url);
    const data = await response.json();
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`${endpoint.name}`);
    console.log(`${'='.repeat(60)}`);
    console.log(`📍 URL: ${endpoint.url}`);
    console.log(`📝 Description: ${endpoint.description}`);
    console.log(`📊 Status: ${response.status} ${response.statusText}`);
    
    if (response.ok) {
      if (data.products) {
        console.log(`✅ Success: ${data.products.length} products found`);
        console.log(`📄 Page: ${data.page}/${data.totalPages}`);
        console.log(`📊 Total: ${data.totalProducts} products`);
        
        // Show first product
        if (data.products.length > 0) {
          const product = data.products[0];
          console.log(`\n📦 Sample Product:`);
          console.log(`   Name: ${product.name}`);
          console.log(`   Price: ${product.price.toLocaleString('vi-VN')}đ`);
          console.log(`   Category: ${product.category}`);
          console.log(`   Brand: ${product.brand}`);
          console.log(`   Stock: ${product.stock}`);
        }
      } else {
        console.log(`✅ Success:`, data);
      }
    } else {
      console.log(`❌ Error:`, data);
    }
  } catch (error) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`${endpoint.name}`);
    console.log(`${'='.repeat(60)}`);
    console.log(`❌ Error: ${error.message}`);
  }
}

// Test specific product by slug
async function testGetProductBySlug(slug) {
  try {
    const response = await fetch(`${BASE_URL}/products/${slug}`);
    const data = await response.json();
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🔎 Get Product by Slug: ${slug}`);
    console.log(`${'='.repeat(60)}`);
    console.log(`📊 Status: ${response.status} ${response.statusText}`);
    
    if (response.ok) {
      const product = data.data; // Fixed: data.data instead of data.product
      console.log(`✅ Success: Found product`);
      console.log(`\n📦 Product Details:`);
      console.log(`   ID: ${product._id}`);
      console.log(`   Name: ${product.name}`);
      console.log(`   Slug: ${product.slug}`);
      console.log(`   Price: ${product.price.toLocaleString('vi-VN')}đ`);
      console.log(`   Original Price: ${product.originalPrice.toLocaleString('vi-VN')}đ`);
      console.log(`   Discount: ${product.discount}%`);
      console.log(`   Category: ${product.category}`);
      console.log(`   Brand: ${product.brand}`);
      console.log(`   Stock: ${product.stock}`);
      console.log(`   Rating: ${product.ratings}⭐ (${product.numOfReviews} reviews)`);
      console.log(`   Sold: ${product.soldCount}`);
      console.log(`   Featured: ${product.isFeatured ? 'Yes' : 'No'}`);
      console.log(`   Best Seller: ${product.isBestSeller ? 'Yes' : 'No'}`);
    } else {
      console.log(`❌ Error:`, data);
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Main test function
async function runTests() {
  console.log('\n🧪 TESTING API ENDPOINTS');
  console.log('═'.repeat(60));
  
  // Test all endpoints
  for (const endpoint of testEndpoints) {
    await testEndpoint(endpoint);
    await new Promise(resolve => setTimeout(resolve, 500)); // Wait 500ms between requests
  }
  
  // Test get product by slug
  console.log('\n\n🔎 TESTING GET PRODUCT BY SLUG');
  console.log('═'.repeat(60));
  await testGetProductBySlug('bep-tu-doi-bosch-pid775dc1e');
  
  console.log('\n\n✅ ALL TESTS COMPLETED!');
  console.log('═'.repeat(60));
}

// Run tests
runTests();
