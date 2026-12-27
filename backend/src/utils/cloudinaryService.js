
import cloudinary from "../config/cloudinary.js";

// Upload image to Cloudinary
export const uploadImage = (fileBuffer, folder = "shopsphere/products") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          publicId: result.public_id,
          url: result.secure_url,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Delete image from Cloudinary
export const deleteImage = async (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};
