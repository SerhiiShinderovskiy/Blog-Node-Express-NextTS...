// Робить користувача адміністратором:
//   npm run make-admin -- email@example.com
// Спершу зареєструйся звичайно, потім запусти цю команду зі своїм email.
import mongoose from "mongoose";
import { config } from "../config.ts";
import { connectDB } from "../db.ts";
import { User } from "../models/user.ts";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
    console.error("Provide an email: npm run make-admin -- email@example.com");
    process.exit(1);
}

await connectDB(config.mongoUri, config.mongoDb);
const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { returnDocument: "after" });
console.log(user ? `✅ ${user.email} is now an admin` : `❌ User ${email} not found`);
await mongoose.disconnect();
