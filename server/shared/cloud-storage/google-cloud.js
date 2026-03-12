import { Storage } from "@google-cloud/storage";

/**
 * Google Cloud Storage Provider
 */
export class GoogleCloudProvider {
  constructor() {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    const keyFilename = process.env.GOOGLE_CLOUD_KEYFILE;

    this.storage = new Storage({
      projectId,
      keyFilename,
    });

    this.bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME;
    this.bucket = this.storage.bucket(this.bucketName);
  }

  /**
   * Upload file to Google Cloud Storage
   */
  async upload(file, fileName, options = {}) {
    const folder = options.folder || "";
    const filePath = folder ? `${folder}/${fileName}` : fileName;

    const fileObj = this.bucket.file(filePath);

    const stream = fileObj.createWriteStream({
      metadata: {
        contentType: options.contentType || "application/octet-stream",
      },
      public: options.public || false,
    });

    return new Promise((resolve, reject) => {
      stream.on("error", reject);
      stream.on("finish", async () => {
        const url = options.public
          ? `https://storage.googleapis.com/${this.bucketName}/${filePath}`
          : await fileObj.getSignedUrl({
              action: "read",
              expires: Date.now() + 3600 * 1000, // 1 hour
            });

        resolve({
          url: Array.isArray(url) ? url[0] : url,
          publicId: filePath,
          format: options.format || "unknown",
          resourceType: "image",
          width: options.width,
          height: options.height,
          bytes: file.length || Buffer.byteLength(file),
        });
      });

      if (Buffer.isBuffer(file)) {
        stream.end(file);
      } else {
        file.pipe(stream);
      }
    });
  }

  /**
   * Delete file from Google Cloud Storage
   */
  async delete(fileUrl) {
    try {
      const filePath = this.extractFilePathFromUrl(fileUrl);
      const file = this.bucket.file(filePath);
      await file.delete();
      return true;
    } catch (error) {
      console.error("[Google Cloud] Error deleting file:", error);
      return false;
    }
  }

  /**
   * Get file URL (with optional transformations)
   */
  getUrl(fileUrl, options = {}) {
    // Google Cloud Storage doesn't support transformations like Cloudinary
    // Use Cloud Functions or Cloud CDN for image transformations
    return fileUrl;
  }

  /**
   * Extract file path from URL
   */
  extractFilePathFromUrl(url) {
    try {
      const urlObj = new URL(url);
      // Remove bucket name and leading /
      const pathParts = urlObj.pathname.split("/");
      const bucketIndex = pathParts.indexOf(this.bucketName);
      if (bucketIndex !== -1) {
        return pathParts.slice(bucketIndex + 1).join("/");
      }
      return urlObj.pathname.substring(1);
    } catch {
      return url; // Assume it's already a file path
    }
  }
}
