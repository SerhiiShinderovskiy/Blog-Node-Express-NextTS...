// Помилка з HTTP-статусом. Кидаємо її в будь-якому обробнику:
//   throw new HttpError(404, "Статтю не знайдено");
// а middleware помилок (middleware/error.ts) перетворить її на відповідь.
export class HttpError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}
