import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { connectDB } from "./db.ts";

async function start() {
    await connectDB(config.mongoUri, config.mongoDb);

    const app = createApp();
    app.listen(config.port, () => {
        console.log(`Server running: http://localhost:${config.port}`);
    });
}

start().catch(error => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
