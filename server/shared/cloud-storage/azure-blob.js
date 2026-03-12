import { BlobServiceClient, StorageSharedKeyCredential } from "@azure/storage-blob";

/**
 * Azure Blob Storage Provider
 */
export class AzureBlobProvider {
  constructor() {
    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
    const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
    const containerName = process.env.AZURE_CONTAINER_NAME || "uploads";

    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    this.blobServiceClient = new BlobServiceClient(
      `https://${accountName}.blob.core.windows.net`,
      sharedKeyCredential
    );
    this.containerClient = this.blobServiceClient.getContainerClient(containerName);
    this.containerName = containerName;
  }

  /**
   * Upload file to Azure Blob
   */
  async upload(file, fileName, options = {}) {
    const folder = options.folder || "";
    const blobName = folder ? `${folder}/${fileName}` : fileName;

    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    const uploadOptions = {
      blobHTTPHeaders: {
        blobContentType: options.contentType || "application/octet-stream",
      },
    };

    await blockBlobClient.upload(file, file.length || Buffer.byteLength(file), uploadOptions);

    const url = blockBlobClient.url;

    return {
      url,
      publicId: blobName,
      format: options.format || "unknown",
      resourceType: "image",
      width: options.width,
      height: options.height,
      bytes: file.length || Buffer.byteLength(file),
    };
  }

  /**
   * Delete file from Azure Blob
   */
  async delete(fileUrl) {
    try {
      const blobName = this.extractBlobNameFromUrl(fileUrl);
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();
      return true;
    } catch (error) {
      console.error("[Azure Blob] Error deleting file:", error);
      return false;
    }
  }

  /**
   * Get file URL (with optional transformations)
   */
  getUrl(fileUrl, options = {}) {
    // Azure Blob doesn't support transformations like Cloudinary
    // Use Azure Functions or Azure CDN for image transformations
    return fileUrl;
  }

  /**
   * Extract blob name from URL
   */
  extractBlobNameFromUrl(url) {
    try {
      const urlObj = new URL(url);
      // Remove container name and leading /
      const pathParts = urlObj.pathname.split("/");
      const containerIndex = pathParts.indexOf(this.containerName);
      if (containerIndex !== -1) {
        return pathParts.slice(containerIndex + 1).join("/");
      }
      return urlObj.pathname.substring(1);
    } catch {
      return url; // Assume it's already a blob name
    }
  }
}
