import { Schema, model, type HydratedDocument, type InferSchemaType } from "mongoose";

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

const userSchema = new Schema(
    {
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, required: true, trim: true, maxlength: 60 },
        // select: false — хеш пароля не повертається з бази, якщо його явно не попросити
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: ROLES, default: "user" },
        emailVerified: { type: Boolean, default: false },
    },
    { timestamps: true }, // автоматично додає createdAt і updatedAt
);

export type UserData = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserData>;

export const User = model("User", userSchema);

// Те, що можна віддавати фронтенду (без хеша пароля)
export function toPublicUser(user: UserDocument) {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
    };
}
