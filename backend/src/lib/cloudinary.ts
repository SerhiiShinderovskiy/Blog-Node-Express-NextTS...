import { v2 as cloudinary } from "cloudinary";
import { config } from "../config.ts";
import { HttpError } from "./http-error.ts";

// Підключення до Cloudinary. secure: true — посилання на картинки будуть https://
cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
});

// Усі обкладинки лежать у Cloudinary в одній папці
const FOLDER = "blog/covers";

export type UploadedImage = {
    url: string;      // повна адреса картинки: її бачить фронтенд
    publicId: string; // "ім'я" картинки в Cloudinary: потрібне, щоб її видалити
};

// Файл з пам'яті (Buffer від multer) → Cloudinary.
// upload_stream працює з колбеком, тому обгортаємо його в Promise, щоб можна було писати await.
export function uploadImageToCloud(buffer: Buffer): Promise<UploadedImage> {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: FOLDER,
                resource_type: "image",
                // зберігаємо не більше 1600px по ширині: менші картинки не збільшуються
                transformation: [{ width: 1600, crop: "limit" }],
            },
            (error, result) => {
                if (error || !result) {
                    console.error("Cloudinary upload failed:", error);
                    // 502 — "сервер, до якого ми звернулися (Cloudinary), відповів помилкою"
                    return reject(new HttpError(502, "Image upload failed"));
                }
                resolve({ url: result.secure_url, publicId: result.public_id });
            },
        );
        stream.end(buffer);
    });
}

// Видалити картинку з Cloudinary. Помилку лише записуємо в лог:
// якщо не вдалося прибрати СТАРУ картинку, запит користувача від цього не повинен впасти.
export async function deleteImageFromCloud(publicId: string | null | undefined): Promise<void> {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (error) {
        console.error(`Cloudinary delete failed (${publicId}):`, error);
    }
}
