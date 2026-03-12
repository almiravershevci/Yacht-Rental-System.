/**
 * Cloud Storage Abstraction Layer
 * Supports: AWS S3, Azure Blob, Google Cloud Storage, Cloudinary
 */

let storageProvider = null;

/**
 * Initialize storage provider based on environment variable
 */
export const initStorageProvider = async () => {
  const provider = process.env.CLOUD_STORAGE_PROVIDER || "cloudinary";

  switch (provider.toLowerCase()) {
    case "aws-s3":
      const { AWSS3Provider } = await import("./aws-s3.js");
      storageProvider = new AWSS3Provider();
      break;
    case "azure":
      const { AzureBlobProvider } = await import("./azure-blob.js");
      storageProvider = new AzureBlobProvider();
      break;
    case "google-cloud":
      const { GoogleCloudProvider } = await import("./google-cloud.js");
      storageProvider = new GoogleCloudProvider();
      break;
    case "cloudinary":
    default:
      const { CloudinaryProvider } = await import("./cloudinary.js");
      storageProvider = new CloudinaryProvider();
      break;
  }

  console.log(`✅ Cloud storage provider initialized: ${provider}`);
  return storageProvider;
};

/**
 * Get current storage provider instance
 */
export const getStorageProvider = async () => {
  if (!storageProvider) {
    return await initStorageProvider();
  }
  return storageProvider;
};

/**
 * Upload file to cloud storage
 * @param {Buffer|Stream} file - File data
 * @param {string} fileName - File name
 * @param {object} options - Additional options (folder, format, etc.)
 * @returns {Promise<object>} Upload result with URL
 */
export const uploadFile = async (file, fileName, options = {}) => {
  const provider = await getStorageProvider();
  return provider.upload(file, fileName, options);
};

/**
 * Delete file from cloud storage
 * @param {string} fileUrl - File URL or ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteFile = async (fileUrl) => {
  const provider = await getStorageProvider();
  return provider.delete(fileUrl);
};

/**
 * Get file URL (for Cloudinary transformations, etc.)
 * @param {string} fileUrl - File URL or ID
 * @param {object} options - Transformation options
 * @returns {Promise<string>} Transformed URL
 */
export const getFileUrl = async (fileUrl, options = {}) => {
  const provider = await getStorageProvider();
  return provider.getUrl(fileUrl, options);
};

export default {
  initStorageProvider,
  getStorageProvider,
  uploadFile,
  deleteFile,
  getFileUrl,
};
