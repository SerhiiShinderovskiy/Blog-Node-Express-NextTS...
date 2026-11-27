import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.ts";
import { loadUser } from "./middleware/auth.ts";
import { errorHandler, notFound } from "./middleware/error.ts";
import { UPLOADS_DIR } from "./middleware/upload.ts";
import { adminRouter } from "./routes/admin.ts";
import { authRouter } from "./routes/auth.ts";
import { commentsRouter, postsRouter } from "./routes/posts.ts";

// Запит проходить middleware ЗГОРИ ВНИЗ, у тому порядку, як вони підключені.
export function createApp() {
    const app = express();

    // захисні HTTP-заголовки; картинки дозволено показувати на іншому сайті (фронтенді)
    app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
    // фронтенд на іншому порту може звертатися до API і надсилати cookie
    app.use(cors({ origin: config.clientUrl, credentials: true }));
    app.use(express.json({ limit: "1mb" })); // JSON з тіла запиту → req.body
    app.use(cookieParser());                  // cookie → req.cookies
    app.use(loadUser);                        // сесія з cookie → req.user

    // завантажені картинки: GET /uploads/abc.webp
    app.use("/uploads", express.static(UPLOADS_DIR, { maxAge: "7d" }));

    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok" });
    });

    app.use("/api/auth", authRouter);
    app.use("/api/posts", postsRouter);
    app.use("/api/comments", commentsRouter);
    app.use("/api/admin", adminRouter);

    // ці два — ОСТАННІМИ: спрацьовують, якщо жоден маршрут вище не відповів
    app.use(notFound);
    app.use(errorHandler);

    return app;
}
