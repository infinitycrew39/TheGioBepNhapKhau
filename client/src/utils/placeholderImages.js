/**
 * Placeholder Images Generator
 * Generate beautiful placeholder images for products
 */

const gradients = [
  'from-blue-400 to-blue-600',
  'from-purple-400 to-purple-600',
  'from-pink-400 to-pink-600',
  'from-red-400 to-red-600',
  'from-orange-400 to-orange-600',
  'from-yellow-400 to-yellow-600',
  'from-green-400 to-green-600',
  'from-teal-400 to-teal-600',
  'from-cyan-400 to-cyan-600',
  'from-indigo-400 to-indigo-600',
];

const categoryIcons = {
  'bep-tu': '🔥',
  'bep-gas': '⚡',
  'bep-hong-ngoai': '🌡️',
  'bep-dien': '⚡',
  'may-hut-mui': '💨',
  'bep-doi': '🔥🔥',
  'default': '🍳',
};

/**
 * Get placeholder image data URL
 * @param {string} productName - Product name
 * @param {string} category - Product category
 * @returns {string} Data URL for placeholder image
 */
export const getPlaceholderImage = (productName = 'Product', category = 'default') => {
  // Generate consistent color based on product name
  const hash = productName.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  const colorIndex = Math.abs(hash) % gradients.length;
  const gradient = gradients[colorIndex];
  
  // Get category icon
  const icon = categoryIcons[category] || categoryIcons.default;
  
  // Create SVG placeholder
  const svg = `
    <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad${hash}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgb(59,130,246);stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgb(37,99,235);stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#grad${hash})" />
      <text x="50%" y="45%" text-anchor="middle" font-size="120" dy=".3em">
        ${icon}
      </text>
      <text x="50%" y="70%" text-anchor="middle" fill="white" font-size="16" font-family="Arial, sans-serif" font-weight="600">
        ${productName.substring(0, 30)}
      </text>
    </svg>
  `;
  
  // Convert SVG to data URL
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

/**
 * Check if image URL is valid and reachable
 * @param {string} url - Image URL to check
 * @returns {Promise<boolean>} True if image is valid
 */
export const isValidImageUrl = (url) => {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }
    
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
    
    // Timeout after 5 seconds
    setTimeout(() => resolve(false), 5000);
  });
};

/**
 * Get product image with fallback
 * @param {Object} product - Product object
 * @returns {string} Image URL or placeholder
 */
export const getProductImage = (product) => {
  if (product.images && product.images.length > 0 && product.images[0].url) {
    return product.images[0].url;
  }
  
  return getPlaceholderImage(product.name, product.category);
};

export default {
  getPlaceholderImage,
  isValidImageUrl,
  getProductImage,
};
