# Cloudinary Image Upload Setup Guide

## 🔧 Configuration Required

### 1. Set Cloudinary Environment Variables

Add these to `server/api-gateway/.env`:

```env
# Cloud Storage Provider (already set to cloudinary by default)
CLOUD_STORAGE_PROVIDER=cloudinary

# Cloudinary Configuration
CLOUDINARY_CLOUD=your-cloud-name
CLOUDINARY_KEY=your-api-key
CLOUDINARY_SECRET=your-api-secret
```

### 2. Get Cloudinary Credentials

1. Sign up at https://cloudinary.com (free tier available)
2. Go to Dashboard → Settings → Security
3. Copy your:
   - **Cloud Name**: Found in Dashboard URL
   - **API Key**: From Security settings
   - **API Secret**: From Security settings

### 3. Update Environment Variables

Edit `server/api-gateway/.env`:

```env
CLOUDINARY_CLOUD=your-actual-cloud-name
CLOUDINARY_KEY=your-actual-api-key
CLOUDINARY_SECRET=your-actual-api-secret
```

## 📤 How to Upload Images

### Option 1: When Creating/Updating Yachts (Recommended)

1. **Via Admin Panel**:

   - Go to Admin Dashboard → Yachts
   - Click "Add Yacht Instance" or edit existing yacht
   - Select image file from your computer
   - Image will automatically upload to Cloudinary

2. **Via API**:

   ```javascript
   const formData = new FormData();
   formData.append("name", "Yacht Name");
   formData.append("price", 150);
   formData.append("capacity", 6);
   formData.append("location", "monaco");
   formData.append("image", imageFile); // File from input

   await yachtService.createYacht(formData);
   ```

### Option 2: Upload Existing Images from Local Folder

If you have images in `client/assets/pictures/` that you want to migrate:

1. **Use Cloudinary Dashboard**:

   - Go to https://cloudinary.com/console
   - Navigate to Media Library
   - Click "Upload" → Select your local images
   - Images will be uploaded to your cloud
   - Copy the image URLs and update yachts via admin panel

2. **Use Cloudinary CLI** (Advanced):

   ```bash
   npm install -g @cloudinary/cli
   cloudinary config --api-key YOUR_KEY --api-secret YOUR_SECRET --cloud-name YOUR_CLOUD
   cloudinary upload client/assets/pictures/homePage/aqua_horizon.webp --folder yachts
   ```

3. **Via Admin Panel**:
   - For each yacht, edit it in Admin Dashboard
   - Upload the image file directly
   - The system will automatically upload to Cloudinary

## 🖼️ Image URL Format

Images will be stored as Cloudinary URLs like:

```
https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/yachts/image-name.jpg
```

These URLs are automatically stored in the yacht's `imageUrl` field in the database.

## 📝 Notes

- **Image Limits**: Max file size is 10MB
- **Allowed Formats**: JPEG, JPG, PNG, WebP
- **Storage Folder**: All yacht images are stored in the `yachts` folder in Cloudinary
- **Automatic Optimization**: Cloudinary automatically optimizes images for web delivery

## 🔄 Migrating Existing Yachts

If you have yachts already created without images:

1. Go to Admin Dashboard → Yachts
2. Click edit on a yacht
3. Upload image file
4. Save - image will be uploaded to Cloudinary and URL saved

## ✅ Testing

After setting up Cloudinary:

1. Restart API Gateway:

   ```bash
   cd server
   docker compose restart api-gateway
   ```

2. Create a test yacht with image via Admin Dashboard
3. Check the yacht's `imageUrl` field - it should contain a Cloudinary URL
4. Visit homepage - the yacht should display with its Cloudinary image

## 🐛 Troubleshooting

**Issue**: Images not uploading

- **Solution**: Check Cloudinary credentials in `.env` file
- **Solution**: Check API Gateway logs: `docker compose logs api-gateway`

**Issue**: Images not displaying

- **Solution**: Verify `imageUrl` field in database contains valid Cloudinary URL
- **Solution**: Check browser console for CORS or image loading errors

**Issue**: "Failed to initialize cloud storage provider"

- **Solution**: Verify all Cloudinary environment variables are set correctly
- **Solution**: Check that `shared/cloud-storage` folder exists in server directory
