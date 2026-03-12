import { createWorker, JOB_TYPES } from "../../shared/queue/index.js";
import { getStorageProvider, uploadFile } from "../../shared/cloud-storage/index.js";
import axios from "axios";

/**
 * File Processing Worker - Processes file manipulation jobs
 */

/**
 * Process file job (resize, convert format, etc.)
 */
const processFileJob = async (job) => {
  const { fileUrl, operations, outputFormat, destination } = job.data;

  try {
    console.log(`[File Worker] Processing file: ${fileUrl}`);

    // Download file
    const response = await axios.get(fileUrl, { responseType: "arraybuffer" });
    let processedFile = Buffer.from(response.data);

    // Load sharp dynamically if needed and available
    let sharpLib = null;
    if (operations) {
      try {
        const sharpModule = await import("sharp");
        sharpLib = sharpModule.default || sharpModule;
      } catch (error) {
        console.warn("[File Worker] Cannot load sharp, skipping image processing:", error.message);
      }
    }

    // Apply operations (only if sharp is available)
    if (operations && sharpLib) {
      let image = sharpLib(processedFile);

      if (operations.resize) {
        image = image.resize(operations.resize.width, operations.resize.height, {
          fit: operations.resize.fit || "inside",
        });
      }

      if (operations.quality) {
        image = image.jpeg({ quality: operations.quality });
      }

      if (outputFormat) {
        switch (outputFormat.toLowerCase()) {
          case "jpeg":
          case "jpg":
            processedFile = await image.jpeg().toBuffer();
            break;
          case "png":
            processedFile = await image.png().toBuffer();
            break;
          case "webp":
            processedFile = await image.webp().toBuffer();
            break;
          default:
            processedFile = await image.toBuffer();
        }
      } else {
        processedFile = await image.toBuffer();
      }
    } else if (operations && !sharpLib) {
      console.warn("[File Worker] Sharp not available, skipping image processing. File will be uploaded as-is.");
      // Return original file if sharp is not available
    }

    // Upload processed file
    const storageProvider = await getStorageProvider();
    const fileName = `processed_${Date.now()}_${operations?.resize?.width || "original"}x${operations?.resize?.height || "original"}.${outputFormat || "jpg"}`;
    const result = await storageProvider.upload(processedFile, fileName, {
      folder: destination || "processed",
      format: outputFormat || "jpg",
    });

    return {
      success: true,
      originalUrl: fileUrl,
      processedUrl: result.url,
      fileName: result.publicId,
    };
  } catch (error) {
    console.error(`[File Worker] Error processing file:`, error.message);
    throw error; // Will trigger retry
  }
};

/**
 * Create file processing worker
 */
export const createFileProcessingWorker = () => {
  return createWorker(JOB_TYPES.FILE_PROCESSING, processFileJob);
};

export default createFileProcessingWorker;
