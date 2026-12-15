// Усі налаштування з .env в одному місці.
// Решта коду бере значення звідси, а не з process.env напряму.

function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        console.error(`Missing ${name} in .env`);
        process.exit(1);
    }
    return value;
}

const port = Number(process.env.PORT) || 4000;

export const config = {
    port,
    isProd: process.env.NODE_ENV === "production",
    mongoUri: required("MONGODB_URI"),
    mongoDb: process.env.MONGODB_DB || "blog",
    // адреса фронтенду: для CORS і посилань у листах
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
    // хмарне сховище картинок (ключі — лише тут, на бекенді, ніколи на фронтенді)
    cloudinary: {
        cloudName: required("CLOUDINARY_CLOUD_NAME"),
        apiKey: required("CLOUDINARY_API_KEY"),
        apiSecret: required("CLOUDINARY_API_SECRET"),
    },
    // SMTP необов'язковий: без нього листи виводяться в консоль
    smtp: process.env.SMTP_HOST
        ? {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            user: process.env.SMTP_USER || "",
            pass: process.env.SMTP_PASS || "",
        }
        : null,
    mailFrom: process.env.MAIL_FROM || "Blog <no-reply@blog.local>",
};
