// cloudinary.ts
// Get environment variables
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME as string;
const CLOUDINARY_UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET as string;

// Upload image to Cloudinary using React Native FormData
export const uploadToCloudinary = async (
  imageUri: string,
  folder: string = 'profile-pictures',
  onProgress?: (progress: number) => void
): Promise<string> => {
  try {
    console.log('📤 Starting Cloudinary upload...');

    // Get file name from URI
    const filename = imageUri.split('/').pop() || 'photo.jpg';

    // Create FormData
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: filename,
      type: 'image/jpeg',
    } as any);

    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', folder);

    if (onProgress) onProgress(30);

    // Upload to Cloudinary
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (onProgress) onProgress(80);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Cloudinary upload failed:', errorText);
      throw new Error(`Upload failed: ${response.status}`);
    }

    const data = await response.json();

    if (onProgress) onProgress(100);

    console.log('✅ Image uploaded successfully to:', data.secure_url);
    return data.secure_url;
  } catch (error) {
    console.error('❌ Cloudinary upload error:', error);
    throw error;
  }
};

// Generate optimized image URL with transformations (simplified version)
export const getOptimizedImageUrl = (
  publicId: string,
  options: {
    width?: number;
    height?: number;
    crop?: string;
    gravity?: string;
    quality?: string;
    format?: string;
  } = {}
): string => {
  const defaultOptions = {
    width: 400,
    height: 400,
    crop: 'fill',
    gravity: 'face',
    quality: 'auto',
    format: 'auto',
  };

  const mergedOptions = { ...defaultOptions, ...options };

  const transformations = [
    `c_${mergedOptions.crop}`,
    `g_${mergedOptions.gravity}`,
    `w_${mergedOptions.width}`,
    `h_${mergedOptions.height}`,
    `q_${mergedOptions.quality}`,
    `f_${mergedOptions.format}`,
  ].join(',');

  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${transformations}/${publicId}`;
};

// Extract public ID from Cloudinary URL
export const extractPublicId = (url: string): string | null => {
  if (!url || !url.includes('cloudinary.com')) return null;

  try {
    const urlParts = url.split('/');
    const uploadIndex = urlParts.indexOf('upload');

    if (uploadIndex === -1) return null;

    // Get everything after 'upload' and before any query parameters
    const pathAfterUpload = urlParts.slice(uploadIndex + 1).join('/');
    const publicIdWithVersion = pathAfterUpload.split('?')[0];

    // Remove version if present (v1234567890/)
    const publicId = publicIdWithVersion.replace(/^v\d+\//, '');

    // Remove file extension
    return publicId.replace(/\.[^/.]+$/, '');
  } catch (error) {
    console.error('Error extracting public ID:', error);
    return null;
  }
};

// Check if URL is from Cloudinary
export const isCloudinaryUrl = (url: string): boolean => {
  return url?.includes('res.cloudinary.com') || false;
};