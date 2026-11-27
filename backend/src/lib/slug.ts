// slug — частина адреси статті: "Мій перший пост" → "miy-pershyy-post"
const translit: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh",
    з: "z", и: "y", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n",
    о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia", "'": "", "’": "",
};

export function slugify(text: string): string {
    const latin = text
        .toLowerCase()
        .split("")
        .map(char => translit[char] ?? char)
        .join("");

    return latin
        .replace(/[^a-z0-9]+/g, "-") // усе, що не літера/цифра → дефіс
        .replace(/^-+|-+$/g, "")     // прибрати дефіси на початку й у кінці
        .slice(0, 80) || "post";
}
