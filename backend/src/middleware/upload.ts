import multer from "multer";
import { HttpError } from "../lib/http-error.ts";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

// multer розбирає запити multipart/form-data (так браузер надсилає файли).
// memoryStorage: файл НЕ пишеться на диск, а лежить у пам'яті як req.file.buffer —
// звідти маршрут одразу передає його в Cloudinary.
export const uploadImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 МБ
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
        else cb(new HttpError(400, "Only images are allowed: jpg, png, webp, gif, avif"));
    },
});
