import { Schema, model, type InferSchemaType } from "mongoose";

export const POST_STATUSES = ["draft", "published"] as const;

const postSchema = new Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 200 },
        slug: { type: String, required: true, unique: true },
        excerpt: { type: String, default: "", maxlength: 500 },
        content: { type: String, default: "" },
        // шлях до картинки на сервері, наприклад "/uploads/1732...-ab12.webp"
        coverImage: { type: String, default: null },
        tags: { type: [String], default: [] },
        status: { type: String, enum: POST_STATUSES, default: "draft" },
        publishedAt: { type: Date, default: null },
        // зв'язок з колекцією users: тут зберігається лише id автора
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true },
);

// індекс для головної сторінки: опубліковані, найновіші першими
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ tags: 1 });

export type PostData = InferSchemaType<typeof postSchema>;

export const Post = model("Post", postSchema);
