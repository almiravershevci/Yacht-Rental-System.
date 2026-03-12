import { v2 as cloudinary } from "cloudinary";

/**
 * Cloudinary Storage Provider (Existing implementation)
 */
export class CloudinaryProvider {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD,
      api_key: process.env.CLOUDINARY_KEY,
      api_secret: process.env.CLOUDINARY_SECRET,
    });
  }

  /**
   * Upload file to Cloudinary
   */
  async upload(file, fileName, options = {}) {
    return new Promise((resolve, reject) => {
      const uploadOptions = {
        folder: options.folder || "yachts",
        allowed_formats: options.allowed_formats || ["jpg", "jpeg", "png", "webp"],
        resource_type: options.resource_type || "image",
        public_id: fileName.replace(/\.[^/.]+$/, ""), // Remove extension
      };

      if (options.width && options.height) {
        uploadOptions.width = options.width;
        uploadOptions.height = options.height;
        uploadOptions.crop = "limit";
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              format: result.format,
              resourceType: result.resource_type,
              width: result.width,
              height: result.height,
              bytes: result.bytes,
            });
          }
        }
      );

      if (Buffer.isBuffer(file)) {
        uploadStream.end(file);
      } else {
        file.pipe(uploadStream);
      }
    });
  }

  /**
   * Delete file from Cloudinary
   */
  async delete(fileUrl) {
    try {
      // Extract public_id from URL
      const publicId = this.extractPublicIdFromUrl(fileUrl);
      const result = await cloudinary.uploader.destroy(publicId);
      return result.result === "ok";
    } catch (error) {
      console.error("[Cloudinary] Error deleting file:", error);
      return false;
    }
  }

  /**
   * Get file URL with transformations
   */
  getUrl(fileUrl, options = {}) {
    const publicId = this.extractPublicIdFromUrl(fileUrl);
    
    if (Object.keys(options).length === 0) {
      return fileUrl; // Return original if no transformations
    }

    const transformation = [];
    if (options.width) transformation.push(`w_${options.width}`);
    if (options.height) transformation.push(`h_${options.height}`);
    if (options.crop) transformation.push(`c_${options.crop}`);
    if (options.quality) transformation.push(`q_${options.quality}`);
    if (options.format) transformation.push(`f_${options.format}`);

    return cloudinary.url(publicId, {
      secure: true,
      transformation: transformation.join(","),
    });
  }

  /**
   * Extract public_id from Cloudinary URL
   */
  extractPublicIdFromUrl(url) {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split("/");
      const versionIndex = pathParts.findIndex((part) => /^v\d+$/.test(part));
      
      if (versionIndex !== -1) {
        // Format: /v1234567890/folder/public_id.ext
        return pathParts
          .slice(versionIndex + 1)
          .join("/")
          .replace(/\.[^/.]+$/, ""); // Remove extension
      }
      
      // Fallback: try to extract from path
      const parts = pathParts.slice(-1)[0].replace(/\.[^/.]+$/, "");
      return parts;
    } catch {
      // If URL parsing fails, assume it's already a public_id
      return url.replace(/\.[^/.]+$/, "");
    }
  }
}
