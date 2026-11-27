import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { HttpError } from "../lib/http-error.ts";

// Невідомий маршрут
export function notFound(_req: Request, _res: Response, next: NextFunction) {
    next(new HttpError(404, "Маршрут не знайдено"));
}

// Middleware помилок: Express викликає його, коли будь-який обробник кинув помилку.
// Його впізнають за ЧОТИРМА параметрами (err першим).
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ error: err.message });
    }
    if (err instanceof ZodError) {
        return res.status(400).json({
            error: "Неправильні дані",
            details: err.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })),
        });
    }
    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE" ? "Файл завеликий (макс. 5 МБ)" : err.message;
        return res.status(400).json({ error: message });
    }
    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ error: "Неправильний id" });
    }
    // express.json() не зміг розібрати тіло запиту
    if (typeof err === "object" && err !== null && "type" in err && err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Неправильний JSON у тілі запиту" });
    }
    // 11000 — MongoDB: порушено unique (наприклад, такий email уже є)
    if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) {
        return res.status(409).json({ error: "Такий запис уже існує" });
    }

    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
}
