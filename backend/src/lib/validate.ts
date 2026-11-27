import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { HttpError } from "./http-error.ts";

// Перевіряє дані з запиту за zod-схемою.
// Якщо дані неправильні — zod кидає ZodError, і middleware помилок
// поверне 400 з переліком проблем. Якщо правильні — отримуємо їх уже з типами.
export function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
    return schema.parse(data);
}

// id з адреси (/posts/:id) має бути схожий на ObjectId, інакше одразу 404
export function assertObjectId(id: string, what = "Запис"): void {
    if (!isValidObjectId(id)) {
        throw new HttpError(404, `${what} не знайдено`);
    }
}

// ?page=2&limit=10 → { page: 2, limit: 10, skip: 10 }
const paginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
});

export function parsePagination(query: unknown) {
    const { page, limit } = parse(paginationSchema, query);
    return { page, limit, skip: (page - 1) * limit };
}

export function pageResult<T>(items: T[], total: number, page: number, limit: number) {
    return { items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) };
}
