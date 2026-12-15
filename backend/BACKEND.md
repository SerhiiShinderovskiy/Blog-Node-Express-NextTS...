# Бекенд блогу — як він влаштований

## Запуск

```
npm run dev                          # сервер з автоперезапуском при змінах
npm run check                        # перевірка типів
npm run make-admin -- твій@email.com # зробити користувача адміном
```

Сервер: http://localhost:4000 · перевірка: http://localhost:4000/api/health

## Шлях запиту

Кожен запит проходить middleware **згори вниз** у порядку з `src/app.ts`:

```
запит → helmet → cors → express.json → cookieParser → loadUser → маршрут → відповідь
                                                                    ↓ (помилка)
                                                               errorHandler
```

- **helmet** — захисні заголовки.
- **cors** — дозволяє фронтенду (localhost:3000) звертатися до API і надсилати cookie.
- **express.json** — JSON з тіла запиту → `req.body`.
- **cookieParser** — cookie → `req.cookies`.
- **loadUser** — якщо в cookie є дійсна сесія, кладе користувача в `req.user`. Нічого не забороняє.
- **маршрут** — твій обробник. Якщо він кидає помилку (`throw new HttpError(404, ...)`), Express передає її в **errorHandler**, який відповідає JSON `{ "error": "..." }`.

## Папки

| Папка         | Що там                                                               |
| ------------- | -------------------------------------------------------------------- |
| `models/`     | Схеми MongoDB (Mongoose): User, Session, OneTimeToken, Post, Comment |
| `routes/`     | Маршрути: `auth`, `posts` (публічні), `admin`                        |
| `middleware/` | Перевірка входу і ролей, завантаження файлів, обробка помилок        |
| `lib/`        | Допоміжне: хешування паролів, токени, slug, пошта, валідація         |

## Як працює авторизація

1. **Реєстрація / вхід** → сервер створює випадковий токен, кладе його **хеш** у колекцію `sessions`, а сам токен — у cookie `sid`.
2. Cookie **httpOnly**: JavaScript на сторінці її не бачить (захист від XSS). Браузер сам надсилає її з кожним запитом.
3. Наступні запити: `loadUser` бере токен із cookie, хешує, шукає сесію → `req.user`.
4. **Вихід** — сесія видаляється з бази, тож навіть скопійована cookie більше не працює.
5. Паролі зберігаються як `сіль:хеш` (scrypt), ніколи у відкритому вигляді.
6. Ролі: `requireAuth` (увійшов), `requireVerified` (підтвердив email), `requireAdmin` (адмін).

**Підтвердження email і скидання пароля** — одноразові токени з терміном дії (24 год / 1 год). Поки SMTP не налаштовано, лист з посиланням **виводиться в консоль сервера**.

## API

### Авторизація `/api/auth`

| Метод | Шлях                   | Хто     | Тіло                               | Що робить                                |
| ----- | ---------------------- | ------- | ---------------------------------- | ---------------------------------------- |
| POST  | `/register`            | усі     | `{ name, email, password }`        | реєстрація + вхід + лист підтвердження   |
| POST  | `/login`               | усі     | `{ email, password }`              | вхід                                     |
| POST  | `/logout`              | усі     | —                                  | вихід                                    |
| GET   | `/me`                  | увійшов | —                                  | поточний користувач                      |
| PATCH | `/me`                  | увійшов | `{ name }`                         | змінити ім'я                             |
| POST  | `/verify-email`        | усі     | `{ token }`                        | підтвердити email                        |
| POST  | `/resend-verification` | увійшов | —                                  | надіслати лист ще раз                    |
| POST  | `/forgot-password`     | усі     | `{ email }`                        | лист для скидання пароля                 |
| POST  | `/reset-password`      | усі     | `{ token, password }`              | новий пароль (виходить з усіх пристроїв) |
| POST  | `/change-password`     | увійшов | `{ currentPassword, newPassword }` | змінити пароль                           |

### Блог (публічне) `/api/posts`

| Метод  | Шлях                                  | Хто                | Що робить                                            |
| ------ | ------------------------------------- | ------------------ | ---------------------------------------------------- |
| GET    | `/?page=1&limit=10&tag=js&search=...` | усі                | список опублікованих статей (без `content`)          |
| GET    | `/tags`                               | усі                | усі теги                                             |
| GET    | `/:slug`                              | усі                | одна стаття з `content` (чернетку бачить лише адмін) |
| GET    | `/:slug/comments`                     | усі                | коментарі                                            |
| POST   | `/:slug/comments`                     | email підтверджено | `{ text }` — додати коментар                         |
| DELETE | `/api/comments/:id`                   | автор або адмін    | видалити коментар                                    |

### Адмінка `/api/admin` (лише роль admin)

| Метод  | Шлях                             | Що робить                                                         |
| ------ | -------------------------------- | ----------------------------------------------------------------- |
| GET    | `/stats`                         | кількість користувачів, статей, коментарів                        |
| GET    | `/posts?status=draft&search=...` | усі статті, включно з чернетками                                  |
| GET    | `/posts/:id`                     | одна стаття                                                       |
| POST   | `/posts`                         | `{ title, excerpt?, content?, tags?, status?, slug? }` — створити |
| PATCH  | `/posts/:id`                     | змінити передані поля                                             |
| DELETE | `/posts/:id`                     | видалити разом з коментарями й картинкою                          |
| POST   | `/posts/:id/cover`               | **form-data**, поле `cover` — завантажити картинку (до 5 МБ)      |
| DELETE | `/posts/:id/cover`               | прибрати картинку                                                 |
| GET    | `/users?search=...`              | користувачі                                                       |
| PATCH  | `/users/:id/role`                | `{ role: "user" \| "admin" }`                                     |
| DELETE | `/users/:id`                     | видалити користувача                                              |
| GET    | `/comments?status=hidden`        | усі коментарі                                                     |
| PATCH  | `/comments/:id`                  | `{ status: "visible" \| "hidden" }`                               |
| DELETE | `/comments/:id`                  | видалити                                                          |

Списки повертають `{ items, total, page, totalPages }`.
Картинка статті — поле `coverImage`: **повна адреса** в Cloudinary, наприклад `https://res.cloudinary.com/<cloud>/image/upload/v123/blog/covers/abc.png`. Фронтенд використовує її як є.

### Як зберігаються картинки (Cloudinary)

```
Postman/фронт → multer (файл у пам'яті, до 5 МБ, лише картинки) → Cloudinary (папка blog/covers) → у MongoDB: coverImage + coverPublicId
```

- Ключі — у `.env` бекенду: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Без них сервер не стартує. На фронтенд їх не передаємо.
- `coverPublicId` — «ім'я» картинки в Cloudinary, потрібне для видалення. У відповідях API його немає.
- Заміна обкладинки: спершу нова → у хмару, потім збереження статті, і лише потім видалення старої. Так стаття ніколи не лишається без картинки через збій.
- Код: `src/lib/cloudinary.ts` (завантаження/видалення), `src/middleware/upload.ts` (multer).

### Адмінка додаткове `/api/admin` (лише роль admin)

GET {{baseUrl}}/api/admin/users?search=...
PATCH {{baseUrl}}/api/admin/users/ID/role { "role": "user" } або "admin"
DELETE {{baseUrl}}/api/admin/users/ID
GET {{baseUrl}}/api/admin/comments?status=hidden
PATCH {{baseUrl}}/api/admin/comments/ID { "status": "hidden" } або "visible"
DELETE {{baseUrl}}/api/admin/comments/ID

### Помилки

Завжди `{ "error": "текст" }`, для неправильних даних ще `details: [{ field, message }]`.
`400` неправильні дані · `401` не увійшов · `403` немає прав · `404` не знайдено · `409` уже існує · `429` забагато спроб.

## Що з фронтенду

Кожен `fetch` до API — з `credentials: "include"`, інакше браузер не надішле cookie сесії:

```ts
fetch("http://localhost:4000/api/auth/me", { credentials: "include" });
```
