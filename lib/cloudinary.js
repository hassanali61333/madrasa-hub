import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "./api";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const MAX_IMAGE = 5 * 1024 * 1024; // 5MB

function upload(buffer, folder) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [{ width: 800, height: 800, crop: "limit", quality: "auto" }],
        },
        (err, result) => (err ? reject(err) : resolve(result))
      )
      .end(buffer);
  });
}

// Form ki file check karke upload karta hai. File na ho to null.
export async function saveImage(file, folder) {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (!file.type.startsWith("image/")) throw new ApiError("invalidImage");
  if (file.size > MAX_IMAGE) throw new ApiError("imageTooLarge");

  try {
    const result = await upload(Buffer.from(await file.arrayBuffer()), folder);
    return { image: result.secure_url, imageId: result.public_id };
  } catch (err) {
    console.error("CLOUDINARY ERROR:", err);
    throw new ApiError("uploadFailed", 502);
  }
}

export async function deleteImage(imageId) {
  if (!imageId) return;
  await cloudinary.uploader.destroy(imageId).catch(console.error);
}
