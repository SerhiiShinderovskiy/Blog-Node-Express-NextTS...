import type { UserDocument } from "../models/user.ts";

// Розширюємо тип Request з Express: після middleware loadUser
// у req з'являються поточний користувач і id його сесії.
declare global {
    namespace Express {
        interface Request {
            user?: UserDocument;
            sessionId?: string;
        }
    }
}

export {};
