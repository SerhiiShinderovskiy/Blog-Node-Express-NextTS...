import type { PostDetailResponse, PostResponse } from "@/types/post.types";
import { apiFetch } from "./api";

export async function getPosts(): Promise<PostResponse> {
    const response = await apiFetch("/api/posts");

    if (!response.ok) {
        throw new Error("Failed to fetch posts");
    }

    return response.json();
}

export async function getPost(slug: string): Promise<PostDetailResponse> {
    const post = await apiFetch(`/api/post/${slug}`);

    if (post.status === 404) {
        throw new Error('Post not found');
    }

    if (!post.ok) {
        throw new Error('Failed to fetch post');
    }

    return post.json();
}