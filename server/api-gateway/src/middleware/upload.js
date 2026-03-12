import multer from "multer";
// Import from shared folder (should be at /app/shared when mounted)
import { uploadFile } from "/app/shared/cloud-storage/index.js";

/**
 * Multer memory storage - files are stored in memory as Buffer
 * We'll upload to Cloudinary after receiving the file
 */
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedFormats = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];
    if (allowedFormats.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only JPEG, PNG, and WebP images are allowed."
        ),
        false
      );
    }
  },
});

/**
 * Middleware to upload image to Cloudinary and attach URL to req.body
 * Should be used after multer upload middleware
 */
export const uploadImageToCloud = async (req, res, next) => {
  try {
    // If there's a file in the request, upload it to Cloudinary
    if (req.file) {
      const fileBuffer = req.file.buffer;
      const fileName = req.file.originalname;

      // Upload to Cloudinary
      const result = await uploadFile(fileBuffer, fileName, {
        folder: "yachts",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        resource_type: "image",
      });

      // Attach Cloudinary URL to request body
      req.body.imageUrl = result.url;

      console.log(`✅ Image uploaded to Cloudinary: ${result.url}`);
    }

    // If imageUrl is already provided in body (direct URL), use it
    // Otherwise, if no file and no imageUrl, leave it as is (null)

    next();
  } catch (error) {
    console.error("Error uploading image to Cloudinary:", error);
    return res.status(500).json({
      error: "Failed to upload image",
      message: error.message,
    });
  }
};
