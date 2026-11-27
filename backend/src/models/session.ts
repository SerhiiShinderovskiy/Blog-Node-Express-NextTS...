import { Schema, model } from "mongoose";

// Сесія = "цей браузер увійшов як цей користувач".
// Браузер тримає токен у httpOnly-cookie, у базі — лише хеш токена.
const sessionSchema = new Schema({
    tokenHash: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    expiresAt: { type: Date, required: true },
});

// TTL-індекс: MongoDB сама видаляє сесії, коли настає expiresAt
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session = model("Session", sessionSchema);
