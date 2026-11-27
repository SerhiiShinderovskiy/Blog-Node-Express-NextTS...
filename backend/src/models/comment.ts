import { Schema, model } from "mongoose";

export const COMMENT_STATUSES = ["visible", "hidden"] as const;

const commentSchema = new Schema(
    {
        post: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
        text: { type: String, required: true, trim: true, maxlength: 2000 },
        // адмін може приховати коментар, не видаляючи його
        status: { type: String, enum: COMMENT_STATUSES, default: "visible" },
    },
    { timestamps: true },
);

export const Comment = model("Comment", commentSchema);
