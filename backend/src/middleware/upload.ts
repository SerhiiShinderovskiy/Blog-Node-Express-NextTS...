import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { HttpError } from "../lib/http-error.ts";

export const UPLOADS_DIR = path.resolve("uploads");
mkdirSync(UPLOADS_DIR, { recursive: true });

const EXTENSIONS: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
};

// multer розбирає запити multipart/form-data (так браузер надсилає файли)
// і зберігає файл у папку uploads/ під випадковим ім'ям.
export const uploadImage = multer({
    storage: multer.diskStorage({
        destination: UPLOADS_DIR,
        filename: (_req, file, cb) => {
            const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${EXTENSIONS[file.mimetype]}`;
            cb(null, name);
        },
    }),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 МБ
    fileFilter: (_req, file, cb) => {
        if (file.mimetype in EXTENSIONS) cb(null, true);
        else cb(new HttpError(400, "Дозволені лише зображення: jpg, png, webp, gif, avif"));
    },
});

// "/uploads/abc.webp" → видалити файл з диска (якщо його вже немає — не страшно)
export async function removeUpload(publicPath: string | null | undefined): Promise<void> {
    if (!publicPath?.startsWith("/uploads/")) return;
    const file = path.join(UPLOADS_DIR, path.basename(publicPath));
    await unlink(file).catch(() => {});
}
