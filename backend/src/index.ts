import express from "express";
import { connectDB } from "./db.ts";

const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

const app = express();

// middleware: перетворює JSON з тіла запиту на об'єкт req.body
app.use(express.json());

// перший ендпоінт: перевірка, що сервер живий
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

async function start() {
    if (!MONGODB_URI) {
        console.error("Немає MONGODB_URI у файлі .env");
        process.exit(1);
    }

    await connectDB(MONGODB_URI);

    app.listen(PORT, () => {
        console.log(`Сервер працює: http://localhost:${PORT}`);
    });
}

start();
