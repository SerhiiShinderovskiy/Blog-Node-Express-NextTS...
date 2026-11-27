import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { connectDB } from "./db.ts";

async function start() {
    await connectDB(config.mongoUri, config.mongoDb);

    const app = createApp();
    app.listen(config.port, () => {
        console.log(`Сервер працює: http://localhost:${config.port}`);
    });
}

start().catch(error => {
    console.error("Не вдалося запустити сервер:", error);
    process.exit(1);
});
