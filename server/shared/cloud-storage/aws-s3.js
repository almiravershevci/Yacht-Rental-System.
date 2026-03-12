import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * AWS S3 Storage Provider
 */
export class AWSS3Provider {
  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    this.bucketName = process.env.AWS_BUCKET_NAME;
    this.region = process.env.AWS_REGION || "us-east-1";
  }

  /**
   * Upload file to S3
   */
  async upload(file, fileName, options = {}) {
    const folder = options.folder || "";
    const key = folder ? `${folder}/${fileName}` : fileName;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: file,
      ContentType: options.contentType || "application/octet-stream",
      ACL: options.public ? "public-read" : "private",
    });

    await this.s3Client.send(command);

    const url = options.public
      ? `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`
      : await this.getSignedUrl(key);

    return {
      url,
      publicId: key,
      format: options.format || "unknown",
      resourceType: "image",
      width: options.width,
      height: options.height,
      bytes: file.length || 0,
    };
  }

  /**
   * Delete file from S3
   */
  async delete(fileUrl) {
    try {
      // Extract key from URL or use as-is
      const key = this.extractKeyFromUrl(fileUrl);

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error) {
      console.error("[AWS S3] Error deleting file:", error);
      return false;
    }
  }

  /**
   * Get file URL (with optional transformations)
   */
  getUrl(fileUrl, options = {}) {
    // S3 doesn't support transformations like Cloudinary
    // Use CloudFront or Lambda@Edge for image transformations
    return fileUrl;
  }

  /**
   * Get signed URL for private files
   */
  async getSignedUrl(key, expiresIn = 3600) {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn });
  }

  /**
   * Extract S3 key from URL
   */
  extractKeyFromUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.pathname.substring(1); // Remove leading /
    } catch {
      return url; // Assume it's already a key
    }
  }
}
