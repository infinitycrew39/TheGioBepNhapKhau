import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Cấu hình Cloudinary cho upload hình ảnh
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload hình ảnh lên Cloudinary
 * @param {string} file - File path hoặc base64 string
 * @param {string} folder - Folder name trong Cloudinary
 * @returns {Promise} - Promise với thông tin hình ảnh đã upload
 */
export const uploadImage = async (file, folder = 'thegioibepnhapkhau') => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: folder,
      resource_type: 'auto',
      transformation: [
        { width: 1000, height: 1000, crop: 'limit' }, // Resize nếu quá lớn
        { quality: 'auto' }, // Tự động optimize quality
      ],
    });

    return {
      public_id: result.public_id,
      url: result.secure_url,
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image');
  }
};

/**
 * Xóa hình ảnh từ Cloudinary
 * @param {string} publicId - Public ID của hình ảnh
 */
export const deleteImage = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete image');
  }
};

/**
 * Xóa nhiều hình ảnh cùng lúc
 * @param {Array} publicIds - Mảng các public IDs
 */
export const deleteMultipleImages = async (publicIds) => {
  try {
    await cloudinary.api.delete_resources(publicIds);
  } catch (error) {
    console.error('Cloudinary bulk delete error:', error);
    throw new Error('Failed to delete images');
  }
};

export default cloudinary;
