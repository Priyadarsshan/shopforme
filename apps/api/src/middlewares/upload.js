import multer from "multer";
import sharp from "sharp";
import path from "path";
import fs from "fs";
import { nanoid } from "nanoid";
import { ApiError } from "../utils/apiError.js";

// Fixed output sizes per image type -> shown to admin in UI as required size
export const IMAGE_SPECS = {
  banner: { width: 1920, height: 800, folder: "banners" },
  category: { width: 400, height: 400, folder: "categories" },
  product: { width: 800, height: 800, folder: "products" },
  blog: { width: 1200, height: 630, folder: "blogs" },
  brand: { width: 300, height: 150, folder: "brands" },
  avatar: { width: 200, height: 200, folder: "avatars" },
  content: { width: 1000, height: 700, folder: "content" },
};

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.mimetype)) {
    return cb(new ApiError(400, "Only JPG, PNG, WEBP images are allowed."));
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024 },
});

// Usage: uploadAndResize('product') as middleware after upload.single('image')
export const uploadAndResize = (type) => async (req, res, next) => {
  try {
    if (!req.file) return next();

    const spec = IMAGE_SPECS[type];
    if (!spec) throw new ApiError(400, `Unknown image type: ${type}`);

    const uploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads", spec.folder);
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const filename = `${type}-${nanoid(10)}.webp`;
    const filepath = path.join(uploadDir, filename);

    await sharp(req.file.buffer)
      .resize(spec.width, spec.height, { fit: "cover" })
      .webp({ quality: 82 })
      .toFile(filepath);

    req.uploadedFile = {
      url: `/uploads/${spec.folder}/${filename}`,
      width: spec.width,
      height: spec.height,
    };
    next();
  } catch (err) {
    next(err);
  }
};
