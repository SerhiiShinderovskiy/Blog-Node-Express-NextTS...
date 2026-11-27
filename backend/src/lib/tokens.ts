import { createHash, randomBytes } from "node:crypto";

// Випадковий токен для сесії, підтвердження email чи скидання пароля.
// Користувач отримує сам token, а в базі лежить лише його хеш:
// якщо базу вкрадуть, токенами з неї скористатися не вийде.
export function createToken(): { token: string; hash: string } {
    const token = randomBytes(32).toString("base64url");
    return { token, hash: hashToken(token) };
}

export function hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}
