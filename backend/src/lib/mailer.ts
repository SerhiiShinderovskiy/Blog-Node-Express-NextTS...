import nodemailer from "nodemailer";
import { config } from "../config.ts";

type Mail = {
    to: string;
    subject: string;
    text: string;
};

const transport = config.smtp
    ? nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        auth: { user: config.smtp.user, pass: config.smtp.pass },
    })
    : null;

// Поки SMTP не налаштовано, лист просто виводиться в консоль сервера —
// посилання для підтвердження/скидання можна скопіювати звідти.
export async function sendMail(mail: Mail): Promise<void> {
    if (!transport) {
        console.log(`\n📧 Email to ${mail.to}\nSubject: ${mail.subject}\n${mail.text}\n`);
        return;
    }
    await transport.sendMail({ from: config.mailFrom, ...mail });
}
