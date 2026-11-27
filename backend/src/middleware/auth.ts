import type { NextFunction, Request, Response } from "express";
import { config } from "../config.ts";
import { HttpError } from "../lib/http-error.ts";
import { createToken, hashToken } from "../lib/tokens.ts";
import { Session } from "../models/session.ts";
import { User, type UserDocument } from "../models/user.ts";

export const SESSION_COOKIE = "sid";
const SESSION_DAYS = 30;

// Створює сесію в базі й кладе токен у cookie.
// httpOnly — JavaScript на сторінці не може прочитати cookie (захист від XSS).
// sameSite "lax" — браузер не надсилає cookie із запитами з чужих сайтів (захист від CSRF).
export async function startSession(res: Response, userId: string): Promise<void> {
    const { token, hash } = createToken();
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

    await Session.create({ tokenHash: hash, user: userId, expiresAt });

    res.cookie(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: config.isProd, // у продакшені cookie лише через HTTPS
        expires: expiresAt,
        path: "/",
    });
}

export function clearSessionCookie(res: Response): void {
    res.clearCookie(SESSION_COOKIE, { path: "/" });
}

// Працює для КОЖНОГО запиту: якщо є дійсна сесія — кладе користувача в req.user.
// Нічого не забороняє, лише "впізнає" користувача.
export async function loadUser(req: Request, _res: Response, next: NextFunction) {
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (typeof token !== "string") return next();

    const session = await Session.findOne({
        tokenHash: hashToken(token),
        expiresAt: { $gt: new Date() },
    });
    if (!session) return next();

    const user = await User.findById(session.user);
    if (user) {
        req.user = user;
        req.sessionId = session.id;
    }
    next();
}

// Ставиться на маршрути, де потрібен вхід
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
    if (!req.user) throw new HttpError(401, "Потрібно увійти");
    next();
}

export function requireVerified(req: Request, _res: Response, next: NextFunction) {
    if (!req.user) throw new HttpError(401, "Потрібно увійти");
    if (!req.user.emailVerified) throw new HttpError(403, "Спершу підтвердіть email");
    next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
    if (!req.user) throw new HttpError(401, "Потрібно увійти");
    if (req.user.role !== "admin") throw new HttpError(403, "Лише для адміністратора");
    next();
}

// У обробниках після requireAuth: TS не знає, що req.user точно є, — ця функція це гарантує
export function currentUser(req: Request): UserDocument {
    if (!req.user) throw new HttpError(401, "Потрібно увійти");
    return req.user;
}
