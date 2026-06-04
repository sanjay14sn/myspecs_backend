const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configure Cloudinary if keys are present
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log("☁️  Cloudinary initialized successfully!");
} else {
  console.log("⚠️  Cloudinary credentials missing in .env. Falling back to local filesystem storage for uploads.");
}

/**
 * Uploads a file to Cloudinary or falls back to local storage
 * @param {string} localFilePath - Path to the temp file
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<string>} Secure URL of the uploaded image
 */
const uploadImage = async (localFilePath, folder = 'myspecs') => {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(localFilePath, {
        folder: folder,
        resource_type: 'auto'
      });
      // Delete local temporary file
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath);
      }
      return result.secure_url;
    } catch (err) {
      console.error("Cloudinary upload failed, trying local fallback:", err);
      // Fall through to local fallback
    }
  }

  // Local storage fallback
  const uploadsDir = path.join(__dirname, '../../public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filename = `${Date.now()}-${path.basename(localFilePath)}`;
  const destinationPath = path.join(uploadsDir, filename);

  fs.copyFileSync(localFilePath, destinationPath);
  if (fs.existsSync(localFilePath)) {
    fs.unlinkSync(localFilePath);
  }

  // Return a relative path that can be served by express.static
  // Since server is on port 5050, it will resolve to http://localhost:5050/uploads/filename
  return `/uploads/${filename}`;
};

module.exports = {
  uploadImage,
  isCloudinaryConfigured
};
