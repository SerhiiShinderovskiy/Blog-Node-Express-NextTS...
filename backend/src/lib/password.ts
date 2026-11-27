import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

// Паролі НІКОЛИ не зберігаються як є. Зберігаємо "сіль:хеш".
// scrypt — повільна (навмисно) функція хешування, вбудована в Node.
// Сіль — випадкові байти, щоб однакові паролі мали різні хеші.
const scryptAsync = promisify(scrypt) as (
    password: string,
    salt: Buffer,
    keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const hash = await scryptAsync(password, salt, KEY_LENGTH);
    return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
    const [saltHex, hashHex] = stored.split(":");
    if (!saltHex || !hashHex) return false;

    const expected = Buffer.from(hashHex, "hex");
    const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
    // timingSafeEqual порівнює за однаковий час — щоб не можна було
    // вгадувати хеш, вимірюючи, як швидко сервер відповідає
    return timingSafeEqual(expected, actual);
}
