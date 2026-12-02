import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { config } from "../config.ts";
import { HttpError } from "../lib/http-error.ts";
import { sendMail } from "../lib/mailer.ts";
import { hashPassword, verifyPassword } from "../lib/password.ts";
import { createToken, hashToken } from "../lib/tokens.ts";
import { parse } from "../lib/validate.ts";
import {
    clearSessionCookie,
    currentUser,
    requireAuth,
    startSession,
} from "../middleware/auth.ts";
import { OneTimeToken, type TokenType } from "../models/one-time-token.ts";
import { Session } from "../models/session.ts";
import { User, toPublicUser, type UserDocument } from "../models/user.ts";

export const authRouter = Router();

// Не більше 20 спроб за 15 хвилин з однієї IP — захист від підбору пароля
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again later" },
});

// ---------- схеми даних (що має прийти в req.body) ----------
const email = z.string().trim().toLowerCase().pipe(z.email("Invalid email"));
const password = z.string().min(8, "Password must be at least 8 characters").max(128);
const name = z.string().trim().min(2, "Name must be at least 2 characters").max(60);

const registerSchema = z.object({ name, email, password });
const loginSchema = z.object({ email, password: z.string().min(1) });
const tokenSchema = z.object({ token: z.string().min(1) });
const forgotSchema = z.object({ email });
const resetSchema = z.object({ token: z.string().min(1), password });
const changePasswordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
const updateMeSchema = z.object({ name });

// ---------- допоміжні функції ----------
const HOUR = 60 * 60 * 1000;

async function issueToken(user: UserDocument, type: TokenType, ttlMs: number): Promise<string> {
    // старі токени цього типу більше не дійсні
    await OneTimeToken.deleteMany({ user: user._id, type });
    const { token, hash } = createToken();
    await OneTimeToken.create({ tokenHash: hash, user: user._id, type, expiresAt: new Date(Date.now() + ttlMs) });
    return token;
}

async function sendVerificationEmail(user: UserDocument): Promise<void> {
    const token = await issueToken(user, "verify-email", 24 * HOUR);
    await sendMail({
        to: user.email,
        subject: "Verify your email",
        text: `Hi ${user.name}! Verify your email using this link (valid for 24 hours):\n${config.clientUrl}/verify-email?token=${token}`,
    });
}

// знаходить дійсний токен і одразу видаляє його (одноразовий)
async function consumeToken(token: string, type: TokenType) {
    const found = await OneTimeToken.findOneAndDelete({
        tokenHash: hashToken(token),
        type,
        expiresAt: { $gt: new Date() },
    });
    if (!found) throw new HttpError(400, "The link is invalid or has expired");
    return found;
}

// ---------- маршрути ----------

// Реєстрація → одразу вхід + лист для підтвердження email
authRouter.post("/register", authLimiter, async (req, res) => {
    const data = parse(registerSchema, req.body);

    if (await User.exists({ email: data.email })) {
        throw new HttpError(409, "A user with this email already exists");
    }

    const user = await User.create({
        name: data.name,
        email: data.email,
        passwordHash: await hashPassword(data.password),
    });

    await sendVerificationEmail(user);
    await startSession(res, user.id);
    res.status(201).json({ user: toPublicUser(user) });
});

authRouter.post("/login", authLimiter, async (req, res) => {
    const data = parse(loginSchema, req.body);

    const user = await User.findOne({ email: data.email }).select("+passwordHash");
    // однакова відповідь для "немає такого email" і "неправильний пароль",
    // щоб не підказувати, які email зареєстровані
    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
        throw new HttpError(401, "Invalid email or password");
    }

    await startSession(res, user.id);
    res.json({ user: toPublicUser(user) });
});

authRouter.post("/logout", async (req, res) => {
    if (req.sessionId) await Session.findByIdAndDelete(req.sessionId);
    clearSessionCookie(res);
    res.status(204).end();
});

// Хто я? Фронтенд викликає це при завантаженні, щоб знати, чи користувач увійшов
authRouter.get("/me", requireAuth, (req, res) => {
    res.json({ user: toPublicUser(currentUser(req)) });
});

authRouter.patch("/me", requireAuth, async (req, res) => {
    const user = currentUser(req);
    const data = parse(updateMeSchema, req.body);
    user.name = data.name;
    await user.save();
    res.json({ user: toPublicUser(user) });
});

authRouter.post("/verify-email", async (req, res) => {
    const { token } = parse(tokenSchema, req.body);
    const found = await consumeToken(token, "verify-email");
    const user = await User.findByIdAndUpdate(found.user, { emailVerified: true }, { returnDocument: "after" });
    if (!user) throw new HttpError(400, "User not found");
    res.json({ user: toPublicUser(user) });
});

authRouter.post("/resend-verification", authLimiter, requireAuth, async (req, res) => {
    const user = currentUser(req);
    if (user.emailVerified) throw new HttpError(400, "Email is already verified");
    await sendVerificationEmail(user);
    res.json({ message: "Email sent" });
});

// Завжди однакова відповідь — щоб не можна було перевірити, чи є такий email
authRouter.post("/forgot-password", authLimiter, async (req, res) => {
    const data = parse(forgotSchema, req.body);
    const user = await User.findOne({ email: data.email });

    if (user) {
        const token = await issueToken(user, "reset-password", HOUR);
        await sendMail({
            to: user.email,
            subject: "Password reset",
            text: `To set a new password, follow this link (valid for 1 hour):\n${config.clientUrl}/reset-password?token=${token}\nIf you didn't request a reset, just ignore this email.`,
        });
    }

    res.json({ message: "If this email is registered, we have sent a message to it" });
});

authRouter.post("/reset-password", authLimiter, async (req, res) => {
    const data = parse(resetSchema, req.body);
    const found = await consumeToken(data.token, "reset-password");

    const user = await User.findById(found.user);
    if (!user) throw new HttpError(400, "User not found");

    user.passwordHash = await hashPassword(data.password);
    // перехід за посиланням з листа доводить володіння поштою
    user.emailVerified = true;
    await user.save();

    // вийти з усіх пристроїв: якщо пароль вкрали, старі сесії більше не працюють
    await Session.deleteMany({ user: user._id });
    clearSessionCookie(res);
    res.json({ message: "Password changed. Log in with your new password" });
});

authRouter.post("/change-password", requireAuth, async (req, res) => {
    const data = parse(changePasswordSchema, req.body);
    const user = await User.findById(currentUser(req)._id).select("+passwordHash");
    if (!user || !(await verifyPassword(data.currentPassword, user.passwordHash))) {
        throw new HttpError(400, "Current password is incorrect");
    }

    user.passwordHash = await hashPassword(data.newPassword);
    await user.save();

    // інші пристрої виходять, поточна сесія лишається
    await Session.deleteMany({ user: user._id, _id: { $ne: req.sessionId } });
    res.json({ message: "Password changed" });
});
