import multer from "multer";
import { getStorageProvider } from "../../../shared/cloud-storage/index.js";

/**
 * Cloud Storage Upload Middleware
 * Supports AWS S3, Azure Blob, Google Cloud Storage, Cloudinary
 */

// Memory storage for multer (we'll upload to cloud after receiving)
const memoryStorage = multer.memoryStorage();

export const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedFormats = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowedFormats.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and WebP images are allowed."), false);
    }
  },
});

/**
 * Upload file to cloud storage
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} originalName - Original file name
 * @param {object} options - Upload options
 * @returns {Promise<object>} Upload result with URL
 */
export const uploadToCloud = async (fileBuffer, originalName, options = {}) => {
  const storageProvider = await getStorageProvider();
  
  // Generate unique filename
  const timestamp = Date.now();
  const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, "_");
  const fileName = `${timestamp}_${sanitizedName}`;

  // Upload to cloud storage
  const result = await storageProvider.upload(fileBuffer, fileName, {
    folder: options.folder || "yachts",
    contentType: options.contentType,
    format: options.format,
    public: options.public !== false, // Default to public
    ...options,
  });

  return result;
};

/**
 * Delete file from cloud storage
 * @param {string} fileUrl - File URL
 * @returns {Promise<boolean>} Success status
 */
export const deleteFromCloud = async (fileUrl) => {
  const storageProvider = await getStorageProvider();
  return storageProvider.delete(fileUrl);
};
