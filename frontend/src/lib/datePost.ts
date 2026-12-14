export function formatDate(date: string | null) {
    if (!date) return "";
    return new Intl.DateTimeFormat("en-UA", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(date));
}