import type { Types } from "mongoose";

// Перетворюють документи з бази на "чисті" об'єкти для фронтенду:
// _id → id, лише потрібні поля, без внутрішніх полів MongoDB.

type AuthorRef = { _id: Types.ObjectId; name: string } | null;

type PostLike = {
    _id: Types.ObjectId;
    title: string;
    slug: string;
    excerpt: string;
    content?: string;
    coverImage?: string | null;
    tags: string[];
    status: string;
    publishedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
    author: AuthorRef | Types.ObjectId;
};

function authorOf(author: PostLike["author"]) {
    if (!author || !("name" in author)) return null;
    return { id: author._id.toString(), name: author.name };
}

export function toPostSummary(post: PostLike) {
    return {
        id: post._id.toString(),
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage: post.coverImage ?? null,
        tags: post.tags,
        status: post.status,
        publishedAt: post.publishedAt ?? null,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
        author: authorOf(post.author),
    };
}

export function toPostFull(post: PostLike) {
    return { ...toPostSummary(post), content: post.content ?? "" };
}

type CommentLike = {
    _id: Types.ObjectId;
    text: string;
    status: string;
    createdAt?: Date;
    author: AuthorRef | Types.ObjectId;
    post: Types.ObjectId | { _id: Types.ObjectId; title: string; slug: string } | null;
};

export function toComment(comment: CommentLike) {
    const post = comment.post && "title" in comment.post
        ? { id: comment.post._id.toString(), title: comment.post.title, slug: comment.post.slug }
        : null;

    return {
        id: comment._id.toString(),
        text: comment.text,
        status: comment.status,
        createdAt: comment.createdAt,
        author: authorOf(comment.author),
        post,
    };
}
