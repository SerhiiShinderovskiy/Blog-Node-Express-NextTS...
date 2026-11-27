import { Router } from "express";
import type { Types } from "mongoose";
import { z } from "zod";
import { HttpError } from "../lib/http-error.ts";
import { assertObjectId, pageResult, parse, parsePagination } from "../lib/validate.ts";
import { currentUser, requireAuth, requireVerified } from "../middleware/auth.ts";
import { Comment } from "../models/comment.ts";
import { Post } from "../models/post.ts";
import { toComment, toPostFull, toPostSummary } from "./serializers.ts";

// Публічна частина блогу: читати статті й коментарі може будь-хто
export const postsRouter = Router();
export const commentsRouter = Router();

type Author = { _id: Types.ObjectId; name: string } | null;

const listQuerySchema = z.object({
    tag: z.string().trim().optional(),
    search: z.string().trim().max(100).optional(),
});

export function escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/posts?page=1&limit=10&tag=js&search=next
postsRouter.get("/", async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const { tag, search } = parse(listQuerySchema, req.query);

    const filter: Record<string, unknown> = { status: "published" };
    if (tag) filter.tags = tag;
    if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

    const [posts, total] = await Promise.all([
        Post.find(filter)
            .sort({ publishedAt: -1 })
            .skip(skip)
            .limit(limit)
            .select("-content") // у списку повний текст не потрібен
            .populate<{ author: Author }>("author", "name")
            .lean(),
        Post.countDocuments(filter),
    ]);

    res.json(pageResult(posts.map(toPostSummary), total, page, limit));
});

// GET /api/posts/tags — усі теги опублікованих статей
postsRouter.get("/tags", async (_req, res) => {
    const tags = await Post.distinct("tags", { status: "published" });
    res.json({ tags: tags.sort() });
});

// GET /api/posts/:slug — одна стаття (чернетки бачить лише адмін)
postsRouter.get("/:slug", async (req, res) => {
    const post = await Post.findOne({ slug: req.params.slug })
        .populate<{ author: Author }>("author", "name")
        .lean();

    const canSeeDrafts = req.user?.role === "admin";
    if (!post || (post.status !== "published" && !canSeeDrafts)) {
        throw new HttpError(404, "Статтю не знайдено");
    }
    res.json({ post: toPostFull(post) });
});

async function findPublishedPostId(slug: string) {
    const post = await Post.findOne({ slug, status: "published" }).select("_id").lean();
    if (!post) throw new HttpError(404, "Статтю не знайдено");
    return post._id;
}

// GET /api/posts/:slug/comments
postsRouter.get("/:slug/comments", async (req, res) => {
    const postId = await findPublishedPostId(req.params.slug);
    const comments = await Comment.find({ post: postId, status: "visible" })
        .sort({ createdAt: 1 })
        .populate<{ author: Author }>("author", "name")
        .lean();
    res.json({ items: comments.map(toComment) });
});

const commentSchema = z.object({
    text: z.string().trim().min(1, "Коментар порожній").max(2000),
});

// POST /api/posts/:slug/comments — лише для користувачів з підтвердженим email
// (коли перед обробником стоїть middleware, Express не виводить тип params — тому String(...))
postsRouter.post("/:slug/comments", requireVerified, async (req, res) => {
    const postId = await findPublishedPostId(String(req.params.slug));
    const { text } = parse(commentSchema, req.body);
    const user = currentUser(req);

    const comment = await Comment.create({ post: postId, author: user._id, text });
    res.status(201).json({
        comment: toComment({ ...comment.toObject(), author: { _id: user._id, name: user.name } }),
    });
});

// DELETE /api/comments/:id — автор коментаря або адмін
commentsRouter.delete("/:id", requireAuth, async (req, res) => {
    const id = String(req.params.id);
    assertObjectId(id, "Коментар");
    const comment = await Comment.findById(id);
    if (!comment) throw new HttpError(404, "Коментар не знайдено");

    const user = currentUser(req);
    const isOwner = comment.author.equals(user._id);
    if (!isOwner && user.role !== "admin") {
        throw new HttpError(403, "Можна видаляти лише свої коментарі");
    }

    await comment.deleteOne();
    res.status(204).end();
});
