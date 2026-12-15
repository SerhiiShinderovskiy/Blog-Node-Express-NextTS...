import { Router } from "express";
import type { Types } from "mongoose";
import { z } from "zod";
import { HttpError } from "../lib/http-error.ts";
import { slugify } from "../lib/slug.ts";
import { assertObjectId, pageResult, parse, parsePagination } from "../lib/validate.ts";
import { currentUser, requireAdmin } from "../middleware/auth.ts";
import { deleteImageFromCloud, uploadImageToCloud } from "../lib/cloudinary.ts";
import { uploadImage } from "../middleware/upload.ts";
import { Comment, COMMENT_STATUSES } from "../models/comment.ts";
import { Post, POST_STATUSES } from "../models/post.ts";
import { Session } from "../models/session.ts";
import { OneTimeToken } from "../models/one-time-token.ts";
import { ROLES, User, toPublicUser } from "../models/user.ts";
import { escapeRegex } from "./posts.ts";
import { toComment, toPostFull, toPostSummary } from "./serializers.ts";

// Адмінка: КОЖЕН маршрут нижче доступний лише адміністратору
export const adminRouter = Router();
adminRouter.use(requireAdmin);

type Author = { _id: Types.ObjectId; name: string } | null;

// ================= Статистика =================

adminRouter.get("/stats", async (_req, res) => {
    const [users, published, drafts, comments, hiddenComments, latestUsers] = await Promise.all([
        User.countDocuments(),
        Post.countDocuments({ status: "published" }),
        Post.countDocuments({ status: "draft" }),
        Comment.countDocuments(),
        Comment.countDocuments({ status: "hidden" }),
        User.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
        users,
        posts: { published, drafts },
        comments: { total: comments, hidden: hiddenComments },
        latestUsers: latestUsers.map(toPublicUser),
    });
});

// ================= Статті =================

const postBodySchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(200),
    slug: z.string().trim().max(80).optional(),
    excerpt: z.string().trim().max(500).default(""),
    content: z.string().default(""),
    tags: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(10).default([]),
    status: z.enum(POST_STATUSES).default("draft"),
});

// при редагуванні всі поля необов'язкові (оновлюється лише передане)
const postUpdateSchema = z.object({
    title: z.string().trim().min(1).max(200).optional(),
    slug: z.string().trim().max(80).optional(),
    excerpt: z.string().trim().max(500).optional(),
    content: z.string().optional(),
    tags: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(10).optional(),
    status: z.enum(POST_STATUSES).optional(),
});

const adminPostsQuery = z.object({
    status: z.enum(POST_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
});

// slug має бути унікальним: якщо "my-post" зайнятий — "my-post-2", "my-post-3"...
async function uniqueSlug(source: string, exceptId?: string): Promise<string> {
    const base = slugify(source);
    let slug = base;
    for (let n = 2; await Post.exists({ slug, _id: { $ne: exceptId } }); n++) {
        slug = `${base}-${n}`;
    }
    return slug;
}

async function findPostOr404(id: string) {
    assertObjectId(id, "Post");
    const post = await Post.findById(id);
    if (!post) throw new HttpError(404, "Post not found");
    return post;
}

async function populatedPost(id: Types.ObjectId) {
    const post = await Post.findById(id).populate<{ author: Author }>("author", "name").lean();
    if (!post) throw new HttpError(404, "Post not found");
    return toPostFull(post);
}

// GET /api/admin/posts?status=draft&search=...&page=1 — усі статті, включно з чернетками
adminRouter.get("/posts", async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const { status, search } = parse(adminPostsQuery, req.query);

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

    const [posts, total] = await Promise.all([
        Post.find(filter)
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit)
            .select("-content")
            .populate<{ author: Author }>("author", "name")
            .lean(),
        Post.countDocuments(filter),
    ]);

    res.json(pageResult(posts.map(toPostSummary), total, page, limit));
});

adminRouter.get("/posts/:id", async (req, res) => {
    const post = await findPostOr404(req.params.id);
    res.json({ post: await populatedPost(post._id) });
});

adminRouter.post("/posts", async (req, res) => {
    const data = parse(postBodySchema, req.body);

    const post = await Post.create({
        ...data,
        slug: await uniqueSlug(data.slug || data.title),
        author: currentUser(req)._id,
        publishedAt: data.status === "published" ? new Date() : null,
    });

    res.status(201).json({ post: await populatedPost(post._id) });
});

adminRouter.patch("/posts/:id", async (req, res) => {
    const post = await findPostOr404(req.params.id);
    const data = parse(postUpdateSchema, req.body);

    if (data.title !== undefined) post.title = data.title;
    if (data.excerpt !== undefined) post.excerpt = data.excerpt;
    if (data.content !== undefined) post.content = data.content;
    if (data.tags !== undefined) post.tags = data.tags;
    if (data.slug) post.slug = await uniqueSlug(data.slug, post.id);

    if (data.status !== undefined) {
        // дата публікації ставиться при ПЕРШІЙ публікації й не змінюється далі
        if (data.status === "published" && !post.publishedAt) post.publishedAt = new Date();
        post.status = data.status;
    }

    await post.save();
    res.json({ post: await populatedPost(post._id) });
});

adminRouter.delete("/posts/:id", async (req, res) => {
    const post = await findPostOr404(req.params.id);
    await Comment.deleteMany({ post: post._id }); // разом зі статтею — її коментарі
    await post.deleteOne();
    await deleteImageFromCloud(post.coverPublicId);
    res.status(204).end();
});

// POST /api/admin/posts/:id/cover — form-data з полем "cover" (файл)
adminRouter.post("/posts/:id/cover", uploadImage.single("cover"), async (req, res) => {
    if (!req.file) throw new HttpError(400, "Add a file to the cover field");

    // спершу перевіряємо статтю: файл поки лише в пам'яті, у хмару ще нічого не пішло.
    // String(): з multer у ланцюжку TS вважає params.id "string | string[]"
    const post = await findPostOr404(String(req.params.id));
    const oldPublicId = post.coverPublicId;

    // 1) нова картинка → Cloudinary
    const uploaded = await uploadImageToCloud(req.file.buffer);

    // 2) зберігаємо її адресу в статті; якщо збереження впало — прибираємо нову картинку з хмари
    post.coverImage = uploaded.url;
    post.coverPublicId = uploaded.publicId;
    try {
        await post.save();
    } catch (error) {
        await deleteImageFromCloud(uploaded.publicId);
        throw error;
    }

    // 3) і лише тепер видаляємо стару: нова вже надійно збережена
    await deleteImageFromCloud(oldPublicId);
    res.json({ post: await populatedPost(post._id) });
});

adminRouter.delete("/posts/:id/cover", async (req, res) => {
    const post = await findPostOr404(req.params.id);
    const oldPublicId = post.coverPublicId;
    post.coverImage = null;
    post.coverPublicId = null;
    await post.save();
    await deleteImageFromCloud(oldPublicId);
    res.json({ post: await populatedPost(post._id) });
});

// ================= Користувачі =================

const usersQuery = z.object({ search: z.string().trim().max(100).optional() });
const roleSchema = z.object({ role: z.enum(ROLES) });

adminRouter.get("/users", async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const { search } = parse(usersQuery, req.query);

    const filter: Record<string, unknown> = {};
    if (search) {
        const pattern = { $regex: escapeRegex(search), $options: "i" };
        filter.$or = [{ name: pattern }, { email: pattern }];
    }

    const [users, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
        User.countDocuments(filter),
    ]);
    res.json(pageResult(users.map(toPublicUser), total, page, limit));
});

adminRouter.patch("/users/:id/role", async (req, res) => {
    assertObjectId(req.params.id, "User");
    const { role } = parse(roleSchema, req.body);

    // захист: адмін не може випадково забрати права сам у себе
    if (currentUser(req).id === req.params.id && role !== "admin") {
        throw new HttpError(400, "You cannot remove your own admin role");
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" });
    if (!user) throw new HttpError(404, "User not found");
    res.json({ user: toPublicUser(user) });
});

adminRouter.delete("/users/:id", async (req, res) => {
    assertObjectId(req.params.id, "User");
    if (currentUser(req).id === req.params.id) {
        throw new HttpError(400, "You cannot delete yourself");
    }

    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, "User not found");

    // прибрати все, що належить користувачу (статті лишаються — їх пишуть адміни)
    await Promise.all([
        Session.deleteMany({ user: user._id }),
        OneTimeToken.deleteMany({ user: user._id }),
        Comment.deleteMany({ author: user._id }),
    ]);
    await user.deleteOne();
    res.status(204).end();
});

// ================= Коментарі =================

const commentsQuery = z.object({ status: z.enum(COMMENT_STATUSES).optional() });
const commentStatusSchema = z.object({ status: z.enum(COMMENT_STATUSES) });

adminRouter.get("/comments", async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const { status } = parse(commentsQuery, req.query);
    const filter = status ? { status } : {};

    const [comments, total] = await Promise.all([
        Comment.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate<{ author: Author }>("author", "name")
            .populate<{ post: { _id: Types.ObjectId; title: string; slug: string } | null }>("post", "title slug")
            .lean(),
        Comment.countDocuments(filter),
    ]);
    res.json(pageResult(comments.map(toComment), total, page, limit));
});

adminRouter.patch("/comments/:id", async (req, res) => {
    assertObjectId(req.params.id, "Comment");
    const { status } = parse(commentStatusSchema, req.body);
    const comment = await Comment.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" })
        .populate<{ author: Author }>("author", "name")
        .lean();
    if (!comment) throw new HttpError(404, "Comment not found");
    res.json({ comment: toComment(comment) });
});

adminRouter.delete("/comments/:id", async (req, res) => {
    assertObjectId(req.params.id, "Comment");
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) throw new HttpError(404, "Comment not found");
    res.status(204).end();
});
