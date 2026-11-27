import { Schema, model } from "mongoose";

// Одноразові токени з листів: підтвердження email і скидання пароля
export const TOKEN_TYPES = ["verify-email", "reset-password"] as const;
export type TokenType = (typeof TOKEN_TYPES)[number];

const oneTimeTokenSchema = new Schema({
    tokenHash: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: TOKEN_TYPES, required: true },
    expiresAt: { type: Date, required: true },
});

oneTimeTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OneTimeToken = model("OneTimeToken", oneTimeTokenSchema);
